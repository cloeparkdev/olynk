import "server-only";
import { requireOwner } from "./auth";
import { selectProfile } from "./data";
import { createAdminClient } from "./supabase/admin";
import type { Profile } from "./types";

export type PanelLink = {
  id: string;
  title: string;
  url: string;
  position: number;
  active: boolean;
};

/** Datos del panel, incluidos los links ocultos. Solo para el dueño. */
export async function getPanelData(): Promise<{
  profile: Profile;
  links: PanelLink[];
}> {
  await requireOwner();
  const db = createAdminClient();

  const [profile, links] = await Promise.all([
    selectProfile((columns) => db.from("profile").select(columns).eq("id", 1).single()),
    db
      .from("links")
      .select("id, title, url, position, active")
      .order("position")
      .order("created_at"),
  ]);

  if (profile.error) throw new Error(profile.error.message);
  if (links.error) throw new Error(links.error.message);

  return { profile: profile.data as unknown as Profile, links: links.data ?? [] };
}

export type PanelProduct = {
  id: string;
  slug: string;
  title: string;
  description: string;
  price_cents: number;
  currency: string;
  cover_url: string | null;
  file_path: string | null;
  position: number;
  active: boolean;
};

const productColumns =
  "id, slug, title, description, price_cents, currency, cover_url, file_path, position, active";

/** Todos los productos, incluidos borradores. Solo para el dueño. */
export async function getPanelProducts(): Promise<PanelProduct[]> {
  await requireOwner();
  const { data, error } = await createAdminClient()
    .from("products")
    .select(productColumns)
    .order("position")
    .order("created_at");
  if (error) throw new Error(error.message);
  return data ?? [];
}

/** Un producto por id, o null si no existe. Solo para el dueño. */
export async function getPanelProduct(id: string): Promise<PanelProduct | null> {
  await requireOwner();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data, error } = await createAdminClient()
    .from("products")
    .select(productColumns)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

/** Nombre legible del archivo guardado: products/<id>/<uuid>-<nombre> → <nombre>. */
export function fileDisplayName(path: string | null): string | null {
  if (!path) return null;
  const base = path.split("/").pop() ?? path;
  return base.replace(/^[0-9a-f-]{36}-/i, "");
}

export type PanelOrder = {
  id: string;
  email: string;
  amount_cents: number;
  currency: string;
  status: "pending" | "paid" | "refunded";
  created_at: string;
  paid_at: string | null;
  refunded_at: string | null;
  product_title: string;
};

/** Últimos pedidos con el título del producto. Solo para el dueño. */
export async function getPanelOrders(): Promise<PanelOrder[]> {
  await requireOwner();
  const { data, error } = await createAdminClient()
    .from("orders")
    .select("id, email, amount_cents, currency, status, created_at, paid_at, refunded_at, products(title)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw new Error(error.message);
  return (data ?? []).map(({ products, ...order }) => ({
    ...order,
    product_title: (products as unknown as { title: string } | null)?.title ?? "Producto eliminado",
  })) as PanelOrder[];
}
