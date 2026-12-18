import { type EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/utils";

/** Solo códigos simples (letras, números, guion bajo) viajan a la página de error. */
function errorPage(reason: string | null | undefined): never {
  const safe = reason && /^[a-z0-9_]{1,60}$/i.test(reason) ? reason : "desconocido";
  redirect(`/auth/error?motivo=${safe}`);
}

/**
 * Llega desde el link del correo. Acepta los dos formatos de Supabase:
 * ?code=… (flujo PKCE) y ?token_hash=…&type=… (plantilla de correo propia).
 * Si Supabase ya rechazó el link, llega con ?error_code=….
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const next = safeNextPath(searchParams.get("next"));
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  const supabaseError = searchParams.get("error_code") ?? searchParams.get("error");
  if (supabaseError) {
    console.error("[auth/confirm] Supabase rechazó el link:", supabaseError, searchParams.get("error_description"));
    errorPage(supabaseError);
  }

  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) redirect(next);
    console.error("[auth/confirm] exchangeCodeForSession:", error.status, error.code, error.message);
    errorPage(error.code);
  }

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) redirect(next);
    console.error("[auth/confirm] verifyOtp:", error.status, error.code, error.message);
    errorPage(error.code);
  }

  errorPage("sin_codigo");
}
