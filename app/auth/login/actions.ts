"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { hasSupabase, ownerEmail, siteUrl } from "@/lib/env";
import { allowRequest } from "@/lib/rate-limit";
import { createClient } from "@/lib/supabase/server";

export type LoginState = {
  status: "idle" | "sent" | "error";
  message: string;
};

const schema = z.object({ email: z.string().trim().toLowerCase().email() });

/**
 * Envía un link de acceso solo si el correo es el del dueño. Al resto le
 * responde lo mismo, para no revelar cuál es el correo del dueño.
 */
export async function sendMagicLink(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  if (!hasSupabase) {
    return {
      status: "error",
      message: "Falta conectar Supabase. Revisa las variables de entorno.",
    };
  }

  const owner = ownerEmail();
  if (!owner) {
    return {
      status: "error",
      message: "Falta OWNER_EMAIL en las variables de entorno.",
    };
  }

  const parsed = schema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { status: "error", message: "Escribe un correo válido." };
  }

  // Cuenta todos los intentos, sean del dueño o no.
  if (!(await allowRequest("login", await headers()))) {
    return {
      status: "error",
      message: "Demasiados intentos. Espera unos minutos y vuelve a intentar.",
    };
  }

  const sent: LoginState = {
    status: "sent",
    message: "Si ese correo es el del dueño, te llegó un link para entrar.",
  };

  if (parsed.data.email !== owner) return sent;

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: {
      // Sin parámetros: Supabase compara la URL exacta con su lista permitida.
      // /auth/confirm ya manda a /panel por defecto.
      emailRedirectTo: `${siteUrl()}/auth/confirm`,
      shouldCreateUser: true,
    },
  });

  if (error) {
    // Se registra en los logs del servidor (Vercel) para poder diagnosticar.
    console.error("[login] signInWithOtp:", error.status, error.code, error.message);
    const limited = error.status === 429 || error.code?.includes("rate_limit");
    return {
      status: "error",
      message: limited
        ? "Se alcanzó el límite de correos por hora. Espera un rato o conecta un SMTP propio (Resend) en Supabase."
        : "No se pudo enviar el link. Revisa la configuración de correo en Supabase e intenta de nuevo.",
    };
  }

  return sent;
}
