"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireOwner } from "@/lib/auth";
import { isTestMode } from "@/lib/env";
import { emailBlockedReason, markRefunded, sendNewDownloadLink } from "@/lib/fulfillment";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatPrice } from "@/lib/utils";
import type { ActionState } from "./actions";

const ok = (message: string): ActionState => ({ status: "ok", message, at: Date.now() });
const fail = (message: string): ActionState => ({ status: "error", message, at: Date.now() });
const idSchema = z.string().uuid();

async function paidOrder(id: string) {
  const { data } = await createAdminClient()
    .from("orders")
    .select("id, email, amount_cents, currency, status, stripe_payment_intent_id, products(title, cover_url)")
    .eq("id", id)
    .maybeSingle();
  return data?.status === "paid" ? data : null;
}

/**
 * Devuelve el dinero completo en Stripe y desactiva los links de descarga.
 * El webhook charge.refunded hace lo mismo; si llega después, no cambia nada.
 */
export async function refundOrder(id: string): Promise<ActionState> {
  await requireOwner();
  if (!idSchema.safeParse(id).success) return fail("Pedido no encontrado.");
  const order = await paidOrder(id);
  if (!order) return fail("Solo se pueden reembolsar pedidos pagados.");
  if (!order.stripe_payment_intent_id) return fail("Este pedido no tiene pago de Stripe asociado.");

  try {
    await getStripe().refunds.create(
      { payment_intent: order.stripe_payment_intent_id, reason: "requested_by_customer" },
      // Si se hace doble clic, Stripe no reembolsa dos veces.
      { idempotencyKey: `refund-${order.id}` },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    console.error("[reembolso]", message);
    if (/already been refunded/i.test(message)) {
      await markRefunded(order.stripe_payment_intent_id);
      refresh();
      return ok("Ya estaba reembolsado en Stripe");
    }
    return fail("Stripe no pudo hacer el reembolso. Revisa tu panel de Stripe.");
  }

  await markRefunded(order.stripe_payment_intent_id);
  refresh();
  return ok("Reembolso hecho");
}

/** Manda un link de descarga nuevo al correo del comprador. */
export async function resendDownload(id: string): Promise<ActionState> {
  await requireOwner();
  if (!idSchema.safeParse(id).success) return fail("Pedido no encontrado.");
  const order = await paidOrder(id);
  if (!order) return fail("Solo se puede reenviar a pedidos pagados.");
  if (emailBlockedReason(order.email)) {
    if (isTestMode) return fail("En modo prueba solo se envían correos al dueño.");
    return fail("No se puede enviar: verifica un dominio en Resend y cambia EMAIL_FROM (ver pestaña Stripe).");
  }

  try {
    await sendNewDownloadLink({
      orderId: order.id,
      email: order.email,
      title: (order.products as unknown as { title: string } | null)?.title ?? "Tu compra",
      coverUrl: (order.products as unknown as { cover_url: string | null } | null)?.cover_url ?? null,
      amount: formatPrice(order.amount_cents, order.currency),
    });
  } catch (error) {
    console.error("[reenviar]", error instanceof Error ? error.message : error);
    return fail("No se pudo enviar el correo. Revisa tu configuración de Resend.");
  }
  return ok("Link reenviado");
}
