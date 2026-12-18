"use server";

import { z } from "zod";
import { hasSupabase, ownerEmail, siteUrl } from "@/lib/env";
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

  const sent: LoginState = {
    status: "sent",
    message: "Si ese correo es el del dueño, te llegó un link para entrar.",
  };

  if (parsed.data.email !== owner) return sent;

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: {
      emailRedirectTo: `${siteUrl()}/auth/confirm?next=/panel`,
      shouldCreateUser: true,
    },
  });

  if (error) {
    return {
      status: "error",
      message: "No se pudo enviar el link. Intenta de nuevo en un minuto.",
    };
  }

  return sent;
}
