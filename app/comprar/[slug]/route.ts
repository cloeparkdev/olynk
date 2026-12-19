import { type NextRequest, NextResponse } from "next/server";
import { hasStripe, siteUrl } from "@/lib/env";
import { allowRequest } from "@/lib/rate-limit";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * El botón Comprar envía un formulario aquí. El precio, la moneda y el nombre
 * se leen de la base en este momento: el navegador solo manda la dirección
 * del producto, así que nadie puede pagar menos editando la página.
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const back = (reason: string) =>
    NextResponse.redirect(`${siteUrl()}/p/${encodeURIComponent(slug)}?error=${reason}`, 303);

  if (!hasStripe) return back("pagos_inactivos");
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return back("no_encontrado");
  // Evita que un bot cree miles de sesiones de pago.
  if (!(await allowRequest("checkout", request.headers))) return back("demasiados");

  const { data: product } = await createAdminClient()
    .from("products")
    .select("id, slug, title, price_cents, currency, cover_url, file_path")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();
  if (!product?.file_path) return back("no_encontrado");

  try {
    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: product.currency,
            unit_amount: product.price_cents,
            product_data: {
              name: product.title,
              ...(product.cover_url ? { images: [product.cover_url] } : {}),
            },
          },
        },
      ],
      // El webhook usa este id para saber qué se compró.
      metadata: { product_id: product.id },
      payment_intent_data: { metadata: { product_id: product.id } },
      success_url: `${siteUrl()}/gracias?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl()}/p/${product.slug}`,
    });
    if (!session.url) return back("stripe");
    return NextResponse.redirect(session.url, 303);
  } catch (error) {
    console.error("[comprar] Stripe:", error instanceof Error ? error.message : error);
    return back("stripe");
  }
}
