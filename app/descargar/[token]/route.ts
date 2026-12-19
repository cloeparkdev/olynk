import { NextResponse } from "next/server";
import { siteUrl } from "@/lib/env";
import { hashToken } from "@/lib/fulfillment";
import { allowRequest } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Link del correo de compra. Gasta un uso del link en la base (de forma
 * atómica) y redirige a una URL firmada del archivo privado que vence en
 * 60 segundos. El archivo nunca queda público.
 */
export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const invalid = () => NextResponse.redirect(`${siteUrl()}/descarga-no-valida`, 303);
  if (!(await allowRequest("download", request.headers))) {
    return new NextResponse("Demasiadas descargas seguidas. Espera un minuto.", { status: 429 });
  }
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return invalid();

  const db = createAdminClient();
  const { data, error } = await db.rpc("claim_download", { p_token_hash: hashToken(token) });
  const claimed = Array.isArray(data) ? data[0] : null;
  if (error) console.error("[descargar] claim_download:", error.message);
  if (error || !claimed?.file_path) return invalid();

  const fileName = String(claimed.file_path).split("/").pop()?.replace(/^[0-9a-f-]{36}-/i, "") ?? "archivo";
  const signed = await db.storage.from("files").createSignedUrl(claimed.file_path, 60, { download: fileName });
  if (signed.error || !signed.data) return invalid();

  const response = NextResponse.redirect(signed.data.signedUrl, 302);
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
