/** Variables de entorno en un solo lugar. */

/** true solo si las dos variables existen y la URL tiene forma de URL. */
export const hasSupabase = Boolean(
  /^https?:\/\/\S+$/.test(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "") &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);

/** URL pública del sitio, sin la diagonal final. */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

/** Correo del dueño: la única cuenta que puede entrar al panel. */
export function ownerEmail(): string | null {
  const value = process.env.OWNER_EMAIL?.trim().toLowerCase();
  return value ? value : null;
}

/** Correo que ven los compradores al responder. Sin él no se muestra ninguno. */
export function contactEmail(): string | null {
  const value = process.env.CONTACT_EMAIL?.trim();
  return value && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value) ? value : null;
}

/** true con llave de prueba (sk_test_): los pagos no son reales. */
export const isTestMode = /^sk_test_/.test(process.env.STRIPE_SECRET_KEY ?? "");

/** true si hay llave de Stripe: activa el botón Comprar. */
export const hasStripe = /^sk_(test|live)_/.test(process.env.STRIPE_SECRET_KEY ?? "");
