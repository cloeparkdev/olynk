import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

/** Cliente de Stripe del servidor. La llave secreta nunca llega al navegador. */
export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("Falta STRIPE_SECRET_KEY.");
  client ??= new Stripe(key, { appInfo: { name: "Olynk", url: "https://github.com/cloeparkdev/olynk" } });
  return client;
}
