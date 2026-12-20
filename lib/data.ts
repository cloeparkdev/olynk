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
      socials: [],
    },
    links: links.data ?? [],
    products: products.data ?? [],
  };
}

const PROFILE_COLUMNS = "display_name, bio, avatar_url, cover_url, socials";
const PROFILE_COLUMNS_V1 = "display_name, bio, avatar_url, socials";

/**
 * Lee el perfil con la portada. Si la instalación aún no corrió la migración
 * de la portada (columna inexistente, código 42703), lo lee sin ella.
 */
export async function selectProfile<T extends { data: unknown; error: { code?: string } | null }>(
  query: (columns: string) => PromiseLike<T>,
): Promise<T> {
  const result = await query(PROFILE_COLUMNS);
  if (result.error?.code !== "42703") return result;
  const fallback = await query(PROFILE_COLUMNS_V1);
  if (fallback.data && typeof fallback.data === "object") {
    (fallback.data as Record<string, unknown>).cover_url = null;
  }
  return fallback;
}

/** Un producto publicado por su dirección, desde la misma caché de la página. */
export async function getPublicProduct(slug: string) {
  const page = await getPublicPage();
  return page.products.find((product) => product.slug === slug) ?? null;
}
