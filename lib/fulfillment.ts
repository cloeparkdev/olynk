import "server-only";
import { createHash, randomBytes } from "node:crypto";
import type Stripe from "stripe";
import { ownerEmail, siteUrl } from "./env";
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
  if (session.payment_status !== "paid") return;

  const productId = session.metadata?.product_id;
  const email = session.customer_details?.email?.toLowerCase();
  if (!productId || !email || !session.amount_total || !session.currency) {
    console.error("[fulfill] sesión incompleta", session.id);
    return;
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
    .select("id, status, products(title)")
    .eq("stripe_session_id", session.id)
    .single();
  if (!order || order.status !== "paid") return;

  // Si ya se entregó (reintento de Stripe), no mandar otro correo.
  const existing = await db.from("downloads").select("id").eq("order_id", order.id).limit(1);
  if (existing.data?.length) return;

  const token = randomBytes(32).toString("base64url");
  const download = await db
    .from("downloads")
    .insert({
      order_id: order.id,
      token_hash: hashToken(token),
      expires_at: new Date(Date.now() + DOWNLOAD_DAYS * 86_400_000).toISOString(),
      max_uses: DOWNLOAD_MAX_USES,
    })
    .select("id")
    .single();
  if (download.error || !download.data) throw new Error("No se pudo crear el link de descarga.");

  const product = order.products as unknown as { title: string } | null;
  try {
    await sendDownloadEmail({
      to: email,
      title: product?.title ?? "Tu compra",
      amount: formatPrice(session.amount_total, session.currency),
      url: `${siteUrl()}/descargar/${token}`,
    });
  } catch (error) {
    await db.from("downloads").delete().eq("id", download.data.id);
    throw error;
  }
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

async function sendDownloadEmail(input: { to: string; title: string; amount: string; url: string }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("Falta RESEND_API_KEY.");
  const from = process.env.EMAIL_FROM || "Olynk <onboarding@resend.dev>";
  const title = escapeHtml(input.title);

  const html = `<!doctype html>
<html><body style="margin:0;background:#f6f6f6;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#111">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px"><tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#fff;border:1px solid #e5e5e5;border-radius:12px;padding:32px">
      <tr><td>
        <p style="margin:0 0 8px;font-size:13px;color:#666">Gracias por tu compra</p>
        <h1 style="margin:0 0 4px;font-size:20px;line-height:1.3">${title}</h1>
        <p style="margin:0 0 24px;font-size:14px;color:#666">Pagaste ${escapeHtml(input.amount)}</p>
        <a href="${input.url}" style="display:inline-block;background:#6b63ff;color:#fff;text-decoration:none;font-weight:600;font-size:14px;padding:12px 20px;border-radius:8px">Descargar</a>
        <p style="margin:24px 0 0;font-size:12px;line-height:1.5;color:#888">El link es personal, vence en ${DOWNLOAD_DAYS} días y sirve para ${DOWNLOAD_MAX_USES} descargas. Si tienes algún problema, responde a este correo.</p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;

  const text = `Gracias por tu compra: ${input.title} (${input.amount}).\n\nDescarga: ${input.url}\n\nEl link vence en ${DOWNLOAD_DAYS} días y sirve para ${DOWNLOAD_MAX_USES} descargas.`;

  const owner = ownerEmail();
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [input.to],
      subject: `Tu descarga: ${input.title}`,
      html,
      text,
      ...(owner ? { reply_to: owner } : {}),
    }),
  });
  if (!response.ok) {
    throw new Error(`Resend respondió ${response.status}: ${(await response.text()).slice(0, 200)}`);
  }
}
