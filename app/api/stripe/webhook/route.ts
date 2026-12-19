import type Stripe from "stripe";
import { fulfillCheckout, markRefunded } from "@/lib/fulfillment";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Stripe avisa aquí cuando algo pasa con un pago. Reglas:
 * 1. Se verifica la firma con el cuerpo crudo: sin firma válida, no se toca nada.
 * 2. Cada evento se procesa una vez (tabla stripe_events), aunque Stripe reintente.
 * 3. Si algo falla se responde 500 y Stripe vuelve a intentar más tarde.
 */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature) return new Response("Falta la firma.", { status: 400 });

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return new Response("Firma no válida.", { status: 400 });
  }

  const db = createAdminClient();
  const seen = await db.from("stripe_events").select("id").eq("id", event.id).maybeSingle();
  if (seen.data) return Response.json({ received: true, duplicate: true });

  try {
    switch (event.type) {
      case "checkout.session.completed":
      // Pagos que se confirman después (por ejemplo OXXO o transferencia).
      case "checkout.session.async_payment_succeeded":
        await fulfillCheckout(event.data.object as Stripe.Checkout.Session);
        break;
      case "charge.refunded": {
        const charge = event.data.object as Stripe.Charge;
        const intent = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
        if (intent && charge.refunded) await markRefunded(intent);
        break;
      }
      default:
        break;
    }
  } catch (error) {
    console.error(`[webhook] ${event.type} ${event.id}:`, error instanceof Error ? error.message : error);
    return new Response("Error al procesar.", { status: 500 });
  }

  // Se registra al final: si el proceso falló, Stripe puede reintentar.
  await db.from("stripe_events").upsert({ id: event.id, type: event.type }, { onConflict: "id", ignoreDuplicates: true });
  return Response.json({ received: true });
}
