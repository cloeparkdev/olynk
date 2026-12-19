import "server-only";
import type Stripe from "stripe";
import { siteUrl } from "./env";
import { open, seal } from "./secret-box";
import { getStripe } from "./stripe";
import { createAdminClient } from "./supabase/admin";

export const WEBHOOK_EVENTS: Stripe.WebhookEndpointCreateParams.EnabledEvent[] = [
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
  "charge.refunded",
];

export const webhookUrl = () => `${siteUrl()}/api/stripe/webhook`;

/** Secretos válidos para verificar firmas: el de la variable y el registrado desde el panel. */
export async function webhookSecrets(): Promise<string[]> {
  const secrets: string[] = [];
  if (process.env.STRIPE_WEBHOOK_SECRET) secrets.push(process.env.STRIPE_WEBHOOK_SECRET);
  const { data } = await createAdminClient().from("settings").select("stripe_webhook_secret_encrypted").eq("id", 1).maybeSingle();
  const stored = data?.stripe_webhook_secret_encrypted ? open(data.stripe_webhook_secret_encrypted) : null;
  if (stored && !secrets.includes(stored)) secrets.push(stored);
  return secrets;
}

export type WebhookStatus =
  | { state: "missing" }
  | { state: "env" }
  | { state: "ok"; url: string; enabled: boolean; matchesSite: boolean }
  | { state: "error"; message: string };

/** Estado del webhook registrado desde el panel, consultado en Stripe. */
export async function webhookStatus(): Promise<WebhookStatus> {
  const { data } = await createAdminClient()
    .from("settings")
    .select("stripe_webhook_endpoint_id, stripe_webhook_secret_encrypted")
    .eq("id", 1)
    .maybeSingle();

  if (!data?.stripe_webhook_endpoint_id) {
    return process.env.STRIPE_WEBHOOK_SECRET ? { state: "env" } : { state: "missing" };
  }
  if (!data.stripe_webhook_secret_encrypted || !open(data.stripe_webhook_secret_encrypted)) {
    return { state: "error", message: "No se puede leer el secreto guardado (¿cambiaste la llave de Stripe?). Vuelve a conectar." };
  }
  try {
    const endpoint = await getStripe().webhookEndpoints.retrieve(data.stripe_webhook_endpoint_id);
    return { state: "ok", url: endpoint.url, enabled: endpoint.status === "enabled", matchesSite: endpoint.url === webhookUrl() };
  } catch {
    return { state: "error", message: "El webhook ya no existe en Stripe. Vuelve a conectar." };
  }
}

/**
 * Registra el webhook en Stripe y guarda su secreto cifrado. Reemplaza los
 * webhooks que apunten a esta misma dirección (dos firmas distintas harían
 * fallar la mitad de los avisos).
 */
export async function registerWebhook(): Promise<{ url: string }> {
  const stripe = getStripe();
  const url = webhookUrl();
  const db = createAdminClient();

  for await (const endpoint of stripe.webhookEndpoints.list({ limit: 100 })) {
    if (endpoint.url === url) await stripe.webhookEndpoints.del(endpoint.id);
  }
  const { data: previous } = await db.from("settings").select("stripe_webhook_endpoint_id").eq("id", 1).maybeSingle();
  if (previous?.stripe_webhook_endpoint_id) {
    await stripe.webhookEndpoints.del(previous.stripe_webhook_endpoint_id).catch(() => undefined);
  }

  const created = await stripe.webhookEndpoints.create({
    url,
    enabled_events: WEBHOOK_EVENTS,
    description: "Olynk: pedidos, descargas y reembolsos",
  });
  if (!created.secret) throw new Error("Stripe no devolvió el secreto del webhook.");

  const { error } = await db
    .from("settings")
    .upsert({ id: 1, stripe_webhook_endpoint_id: created.id, stripe_webhook_secret_encrypted: seal(created.secret) });
  if (error) {
    await stripe.webhookEndpoints.del(created.id).catch(() => undefined);
    throw new Error(`No se pudo guardar el webhook: ${error.message}`);
  }
  return { url };
}
