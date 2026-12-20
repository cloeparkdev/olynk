import { cacheLife, cacheTag } from "next/cache";
import { hasSupabase } from "./env";
import { samplePage } from "./sample-data";
import { createPublicClient } from "./supabase/public";
import type { Profile, PublicPage } from "./types";

/** Etiqueta de caché. El panel la invalida al guardar cambios. */
export const PUBLIC_PAGE_TAG = "public-page";

/**
 * Datos de la página pública, servidos desde caché: miles de visitas leen la
 * misma copia y la base de datos casi no se toca. Usa la llave pública, así
 * que solo puede leer lo que RLS permite: perfil, links activos y las
 * columnas públicas de los productos activos.
 */
export async function getPublicPage(): Promise<PublicPage> {
  "use cache";
  cacheTag(PUBLIC_PAGE_TAG);
  cacheLife("hours");

  if (!hasSupabase) return samplePage;

  const supabase = createPublicClient();
  const [profile, links, products] = await Promise.all([
    selectProfile((columns) => supabase.from("profile").select(columns).eq("id", 1).maybeSingle()),
    supabase
      .from("links")
      .select("id, title, url")
      .eq("active", true)
      .order("position"),
    supabase
      .from("products")
      .select("id, slug, title, description, price_cents, currency, cover_url")
      .eq("active", true)
      .order("position"),
  ]);

  const error = profile.error ?? links.error ?? products.error;
  if (error) throw new Error(`No se pudo leer la página: ${error.message}`);

  return {
    demo: false,
    profile: (profile.data as Profile | null) ?? {
      display_name: "Mi página",
      bio: "",
      avatar_url: null,
      cover_url: null,
      accent: null,
      default_theme: "system",
      socials: [],
    },
    links: links.data ?? [],
    products: products.data ?? [],
  };
}

// De la más nueva a la más vieja: así funciona aunque falten migraciones.
const PROFILE_COLUMN_SETS = [
  "display_name, bio, avatar_url, cover_url, accent, default_theme, socials",
  "display_name, bio, avatar_url, cover_url, socials",
  "display_name, bio, avatar_url, socials",
];
const PROFILE_DEFAULTS = { cover_url: null, accent: null, default_theme: "system" };

/**
 * Lee el perfil con todas sus columnas. Si a la instalación le faltan
 * migraciones (columna inexistente, código 42703), prueba con menos columnas
 * y rellena lo que falte con valores por defecto.
 */
export async function selectProfile<T extends { data: unknown; error: { code?: string } | null }>(
  query: (columns: string) => PromiseLike<T>,
): Promise<T> {
  let result = await query(PROFILE_COLUMN_SETS[0]);
  for (const columns of PROFILE_COLUMN_SETS.slice(1)) {
    if (result.error?.code !== "42703") break;
    result = await query(columns);
  }
  if (result.data && typeof result.data === "object") {
    result.data = { ...PROFILE_DEFAULTS, ...(result.data as object) } as T["data"];
  }
  return result;
}

/** Un producto publicado por su dirección, desde la misma caché de la página. */
export async function getPublicProduct(slug: string) {
  const page = await getPublicPage();
  return page.products.find((product) => product.slug === slug) ?? null;
}
