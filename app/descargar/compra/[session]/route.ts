import { NextResponse } from "next/server";
import { siteUrl } from "@/lib/env";
import { isCheckoutSessionId, paidOrderForSession, RECEIPT_HOURS } from "@/lib/fulfillment";
import { getStripe } from "@/lib/stripe";
import { allowRequest } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Botón "Descargar" de la página de gracias. El id de la sesión de Stripe es
 * largo, aleatorio y solo lo recibe quien pagó. Sirve las primeras 24 horas;
 * después queda el link del correo.
 */
export async function GET(request: Request, { params }: { params: Promise<{ session: string }> }) {
  const { session } = await params;
  const invalid = () => NextResponse.redirect(`${siteUrl()}/descarga-no-valida`, 303);
  if (!(await allowRequest("download", request.headers))) {
    return new NextResponse("Demasiadas descargas seguidas. Espera un minuto.", { status: 429 });
  }
  if (!isCheckoutSessionId(session)) return invalid();

  let order;
  try {
    order = await paidOrderForSession(session, getStripe);
  } catch (error) {
    console.error("[descargar/compra]", error instanceof Error ? error.message : error);
    return invalid();
  }
  const product = order?.products as unknown as { file_path: string | null } | null;
  const paidAt = order?.paid_at ? new Date(order.paid_at).getTime() : 0;
  if (!product?.file_path || Date.now() - paidAt > RECEIPT_HOURS * 3_600_000) return invalid();

  const fileName = product.file_path.split("/").pop()?.replace(/^[0-9a-f-]{36}-/i, "") ?? "archivo";
  const signed = await createAdminClient().storage.from("files").createSignedUrl(product.file_path, 60, { download: fileName });
  if (signed.error || !signed.data) return invalid();

  const response = NextResponse.redirect(signed.data.signedUrl, 302);
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
