import { createClient } from "@supabase/supabase-js";

/**
 * Cliente sin sesión ni cookies, solo con la llave pública. Sirve para leer
 * lo que RLS deja ver a cualquiera, y se puede usar dentro de "use cache"
 * porque su resultado no depende de quién visita la página.
 */
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
