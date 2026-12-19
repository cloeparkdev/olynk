"use server";

import { refresh } from "next/cache";
import { requireOwner } from "@/lib/auth";
import { hasStripe } from "@/lib/env";
import { registerWebhook, webhookUrl } from "@/lib/stripe-webhook";
import type { ActionState } from "./actions";

const ok = (message: string): ActionState => ({ status: "ok", message, at: Date.now() });
const fail = (message: string): ActionState => ({ status: "error", message, at: Date.now() });

/** Botón "Conectar webhook": Stripe empieza a avisar de pagos y reembolsos. */
export async function connectWebhook(): Promise<ActionState> {
  await requireOwner();
  if (!hasStripe) return fail("Primero agrega STRIPE_SECRET_KEY en las variables de entorno.");
  if (/localhost|127\.0\.0\.1/.test(webhookUrl())) {
    return fail("Stripe no puede llamar a localhost. Conecta el webhook desde tu sitio publicado.");
  }
  try {
    await registerWebhook();
  } catch (error) {
    console.error("[stripe] registrar webhook:", error instanceof Error ? error.message : error);
    return fail("Stripe rechazó el registro. Revisa que la llave tenga permiso de escritura en webhooks.");
  }
  refresh();
  return ok("Webhook conectado");
}
