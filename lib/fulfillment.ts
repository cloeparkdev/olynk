import "server-only";
import { createHash, randomBytes } from "node:crypto";
import type Stripe from "stripe";
import { contactEmail, isTestMode, ownerEmail, siteUrl } from "./env";
import { createAdminClient } from "./supabase/admin";
import { formatPrice } from "./utils";

const DOWNLOAD_DAYS = 7;
const DOWNLOAD_MAX_USES = 5;

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);

/**
 * Entrega una compra pagada: guarda el pedido (una sola vez aunque Stripe
 * reintente), crea un link de descarga y lo manda por correo. Si el correo
 * falla, borra el link y lanza error para que Stripe reintente.
 */
export async function fulfillCheckout(session: Stripe.Checkout.Session) {
  const order = await recordPaidOrder(session);
  if (!order) return;
  const db = createAdminClient();
  // recordPaidOrder ya validó que existan.
  const email = session.customer_details!.email!.toLowerCase();
  const amount = session.amount_total!;

  // Si ya se entregó (reintento de Stripe), no mandar otro correo.
  const existing = await db.from("downloads").select("id").eq("order_id", order.id).limit(1);
  if (existing.data?.length) return;

  // Modo prueba o sin dominio verificado: el comprador descarga desde la
  // página de gracias. Se omite sin fallar para que Stripe no reintente días.
  const blocked = emailBlockedReason(email);
  if (blocked) {
    console.warn(`[fulfill] correo omitido: ${blocked}`);
    return;
  }

  const product = order.products as unknown as { title: string; cover_url: string | null } | null;
  await sendNewDownloadLink({
    orderId: order.id,
    email,
    title: product?.title ?? "Tu compra",
    coverUrl: product?.cover_url ?? null,
    amount: formatPrice(amount, session.currency!),
  });
}

/**
 * Motivo por el que no se puede mandar correo a esa dirección, o null.
 * El remitente de prueba de Resend (resend.dev) solo entrega al dueño.
 * En modo prueba comprar es gratis: si se enviara a cualquiera, un extraño
 * podría usar tu dominio para mandar correos a quien quisiera.
 */
export function emailBlockedReason(to: string): string | null {
  if (!process.env.RESEND_API_KEY) return "falta RESEND_API_KEY";
  const from = process.env.EMAIL_FROM || "onboarding@resend.dev";
  if (to.toLowerCase() === ownerEmail()) return null;
  if (isTestMode) return "en modo prueba solo se envían correos al dueño";
  if (from.includes("resend.dev")) {
    return "el remitente de prueba de Resend solo envía al dueño; verifica un dominio y cambia EMAIL_FROM";
  }
  return null;
}

/**
 * Crea un link de descarga nuevo y lo manda por correo. Si el correo falla,
 * borra el link y lanza error. Lo usan el webhook y "Reenviar link" del panel.
 */
export async function sendNewDownloadLink(input: {
  orderId: string;
  email: string;
  title: string;
  amount: string;
  coverUrl?: string | null;
}) {
  const db = createAdminClient();
  const token = randomBytes(32).toString("base64url");
  const download = await db
    .from("downloads")
    .insert({
      order_id: input.orderId,
      token_hash: hashToken(token),
      expires_at: new Date(Date.now() + DOWNLOAD_DAYS * 86_400_000).toISOString(),
      max_uses: DOWNLOAD_MAX_USES,
    })
    .select("id")
    .single();
  if (download.error || !download.data) throw new Error("No se pudo crear el link de descarga.");

  try {
    await sendDownloadEmail({
      orderId: input.orderId,
      to: input.email,
      title: input.title,
      coverUrl: input.coverUrl ?? null,
      amount: input.amount,
      url: `${siteUrl()}/descargar/${token}`,
    });
  } catch (error) {
    await db.from("downloads").delete().eq("id", download.data.id);
    throw error;
  }
}

/**
 * Guarda el pedido pagado una sola vez (aunque lo llamen el webhook y la
 * página de gracias al mismo tiempo) y lo devuelve. null si no está pagado.
 */
export async function recordPaidOrder(session: Stripe.Checkout.Session) {
  if (session.payment_status !== "paid") return null;
  const productId = session.metadata?.product_id;
  const email = session.customer_details?.email?.toLowerCase();
  if (!productId || !email || !session.amount_total || !session.currency) {
    console.error("[fulfill] sesión incompleta", session.id);
    return null;
  }

  const db = createAdminClient();
  const paymentIntent = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;

  // on conflict: si Stripe reintenta, el pedido no se duplica.
  const upsert = await db
    .from("orders")
    .upsert(
      {
        product_id: productId,
        email,
        amount_cents: session.amount_total,
        currency: session.currency,
        status: "paid",
        stripe_session_id: session.id,
        stripe_payment_intent_id: paymentIntent ?? null,
        paid_at: new Date().toISOString(),
      },
      { onConflict: "stripe_session_id", ignoreDuplicates: true },
    );
  if (upsert.error) throw new Error(`No se pudo guardar el pedido: ${upsert.error.message}`);

  const { data: order } = await db
    .from("orders")
    .select("id, status, products(title, cover_url)")
    .eq("stripe_session_id", session.id)
    .single();
  if (!order || order.status !== "paid") return null;
  return order as { id: string; status: string; products: unknown };
}

/** Reembolso: marca el pedido y desactiva sus links de descarga. */
export async function markRefunded(paymentIntentId: string) {
  const db = createAdminClient();
  const { data: orders } = await db
    .from("orders")
    .update({ status: "refunded", refunded_at: new Date().toISOString() })
    .eq("stripe_payment_intent_id", paymentIntentId)
    .select("id");
  const ids = (orders ?? []).map((order) => order.id as string);
  if (ids.length) await db.from("downloads").update({ revoked: true }).in("order_id", ids);
}

async function sendDownloadEmail(input: {
  orderId: string;
  to: string;
  title: string;
  amount: string;
  url: string;
  coverUrl: string | null;
}) {
  // Referencia visible del pedido. También evita que Gmail oculte el correo
  // tras "•••" cuando el comprador recibe varios con el mismo asunto.
  const ref = input.orderId.replace(/-/g, "").slice(0, 8).toUpperCase();
  const sentAt = new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(new Date());

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("Falta RESEND_API_KEY.");
  const from = process.env.EMAIL_FROM || "Olynk <onboarding@resend.dev>";
  const title = escapeHtml(input.title);
  const contact = contactEmail();
  const help = contact ? " Si tienes algún problema, responde a este correo." : "";

  // Solo portadas https (las de tu bucket público "covers").
  const cover = input.coverUrl && /^https:\/\//.test(input.coverUrl)
    ? `<img src="${escapeHtml(input.coverUrl)}" alt="" width="416" style="display:block;width:100%;max-width:416px;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:8px;margin:0 0 24px;border:0">`
    : "";

  const html = `<!doctype html>
<html><body style="margin:0;background:#f6f6f6;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#111">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px"><tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#fff;border:1px solid #e5e5e5;border-radius:12px;padding:32px">
      <tr><td>
        ${cover}
        <p style="margin:0 0 8px;font-size:13px;color:#666">Gracias por tu compra</p>
        <h1 style="margin:0 0 4px;font-size:20px;line-height:1.3">${title}</h1>
        <p style="margin:0 0 24px;font-size:14px;color:#666">Pagaste ${escapeHtml(input.amount)}</p>
        <a href="${input.url}" style="display:inline-block;background:#6b63ff;color:#fff;text-decoration:none;font-weight:600;font-size:14px;padding:12px 20px;border-radius:8px">Descargar</a>
        <p style="margin:24px 0 0;font-size:12px;line-height:1.5;color:#888">El link es personal, vence en ${DOWNLOAD_DAYS} días y sirve para ${DOWNLOAD_MAX_USES} descargas.${help}</p>
        <p style="margin:12px 0 0;font-size:11px;color:#aaa">Pedido ${ref} · ${sentAt} UTC</p>
        <span style="display:none;font-size:0;line-height:0;max-height:0;overflow:hidden">${randomBytes(6).toString("hex")}</span>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;

  const text = `Gracias por tu compra: ${input.title} (${input.amount}).\n\nDescarga: ${input.url}\n\nEl link vence en ${DOWNLOAD_DAYS} días y sirve para ${DOWNLOAD_MAX_USES} descargas.${help}\n\nPedido ${ref}`;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [input.to],
      subject: `Tu descarga: ${input.title}`,
      html,
      text,
      // Nunca el correo del dueño: es su acceso al panel y suele ser personal.
      ...(contact ? { reply_to: contact } : {}),
    }),
  });
  if (!response.ok) {
    throw new Error(`Resend respondió ${response.status}: ${(await response.text()).slice(0, 200)}`);
  }
}

/** Ventana para descargar desde la página de gracias, sin depender del correo. */
export const RECEIPT_HOURS = 24;
export const isCheckoutSessionId = (value: string) => /^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(value);

/**
 * Pedido pagado de una sesión de Checkout. Si el webhook todavía no llegó,
 * se confirma el pago directo con Stripe y se guarda el pedido.
 */
export async function paidOrderForSession(sessionId: string, stripe: () => Stripe) {
  const db = createAdminClient();
  const select = "id, paid_at, email, products(title, slug, file_path)";
  const found = await db.from("orders").select(select).eq("stripe_session_id", sessionId).eq("status", "paid").maybeSingle();
  if (found.data) return found.data;

  const session = await stripe().checkout.sessions.retrieve(sessionId);
  if (!(await recordPaidOrder(session))) return null;
  const saved = await db.from("orders").select(select).eq("stripe_session_id", sessionId).eq("status", "paid").maybeSingle();
  return saved.data;
}
