import { redirect } from "next/navigation";
import { connection } from "next/server";
import { hasSupabase, ownerEmail } from "./env";
import { createClient } from "./supabase/server";

/**
 * Devuelve el correo de la sesión solo si es el dueño. Cualquier otra cuenta,
 * aunque exista en Supabase, no cuenta como dueño.
 */
export async function getOwner(): Promise<{ email: string } | null> {
  // La sesión depende de cada visita: nunca se prerenderiza.
  await connection();
  const owner = ownerEmail();
  if (!hasSupabase || !owner) return null;

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const email = (data?.claims?.email as string | undefined)?.toLowerCase();

  return email && email === owner ? { email } : null;
}

/** Para páginas y acciones del panel: si no es el dueño, va al login. */
export async function requireOwner(): Promise<{ email: string }> {
  const owner = await getOwner();
  if (!owner) redirect("/auth/login");
  return owner;
}
