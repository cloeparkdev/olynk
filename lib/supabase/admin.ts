import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Cliente con la llave secreta: se salta RLS. Solo se usa en el servidor y
 * siempre después de comprobar quién llama (requireOwner, firma del webhook).
 * "server-only" hace que el build falle si alguien lo importa en el navegador.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error("Falta SUPABASE_SECRET_KEY en las variables de entorno.");
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
