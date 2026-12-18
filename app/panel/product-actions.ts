"use server";

import { randomUUID } from "node:crypto";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireOwner } from "@/lib/auth";
import { PUBLIC_PAGE_TAG } from "@/lib/data";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ActionState } from "./actions";

const ok = (message: string): ActionState => ({ status: "ok", message, at: Date.now() });
const fail = (message: string): ActionState => ({ status: "error", message, at: Date.now() });

const idSchema = z.string().uuid();

/** Monedas con centavos que Stripe acepta, con su cobro mínimo (en centavos). */
const CURRENCIES = { mxn: 1000, usd: 50, eur: 50 } as const;
type Currency = keyof typeof CURRENCIES;

/** "Guía de Next.js 2027!" → "guia-de-next-js-2027" */
function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

/** "149", "149.5" o "1,299.00" → centavos. null si no es un precio válido. */
function toCents(value: string): number | null {
  const clean = value.trim().replace(/,/g, "");
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(clean)) return null;
  return Math.round(Number(clean) * 100);
}

const productSchema = z
  .object({
    title: z.string().trim().min(1, "Escribe un título.").max(120, "Máximo 120 caracteres."),
    slug: z
      .string()
      .trim()
      .max(60, "La dirección admite hasta 60 caracteres.")
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "La dirección solo admite minúsculas, números y guiones."),
    description: z.string().trim().max(2000, "La descripción admite hasta 2000 caracteres."),
    price: z.string(),
    currency: z.enum(Object.keys(CURRENCIES) as [Currency, ...Currency[]]),
  })
  .transform((data, ctx) => {
    const cents = toCents(data.price);
    if (cents === null) {
      ctx.addIssue({ code: "custom", message: "Escribe el precio como 149 o 149.50." });
      return z.NEVER;
    }
    const min = CURRENCIES[data.currency];
    if (cents < min) {
      ctx.addIssue({
        code: "custom",
        message: `Stripe cobra como mínimo ${min / 100} ${data.currency.toUpperCase()}.`,
      });
      return z.NEVER;
    }
    return {
      title: data.title,
      slug: data.slug,
      description: data.description,
      currency: data.currency,
      price_cents: cents,
    };
  });

function readProduct(formData: FormData) {
  const title = String(formData.get("title") ?? "");
  const slug = String(formData.get("slug") ?? "").trim() || slugify(title);
  return productSchema.safeParse({
    title,
    slug,
    description: formData.get("description") ?? "",
    price: String(formData.get("price") ?? ""),
    currency: formData.get("currency") ?? "mxn",
  });
}

function saveError(code: string | undefined): ActionState {
  if (code === "23505") return fail("Ya tienes un producto con esa dirección. Cambia la dirección.");
  return fail("No se pudo guardar el producto.");
}

// Crear y editar ---------------------------------------------------------------

/** Crea el producto como borrador y abre su página para subir portada y archivo. */
export async function createProduct(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireOwner();
  const parsed = readProduct(formData);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Revisa los datos.");
  if (!parsed.data.slug) return fail("El título necesita al menos una letra o número.");

  const db = createAdminClient();
  const last = await db.from("products").select("position").order("position", { ascending: false }).limit(1);
  const position = (last.data?.[0]?.position ?? -1) + 1;

  const { data, error } = await db
    .from("products")
    .insert({ ...parsed.data, position, active: false })
    .select("id")
    .single();
  if (error || !data) return saveError(error?.code);

  redirect(`/panel/productos/${data.id}`);
}

export async function updateProduct(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireOwner();
  const id = idSchema.safeParse(formData.get("id"));
  if (!id.success) return fail("Producto no encontrado.");
  const parsed = readProduct(formData);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Revisa los datos.");

  // Un solo botón guarda y además publica u oculta: "save" | "publish" | "unpublish".
  const intent = String(formData.get("intent") ?? "save");
  const db = createAdminClient();
  let active: boolean | undefined;
  if (intent === "publish") {
    const { data } = await db.from("products").select("file_path").eq("id", id.data).single();
    if (!data?.file_path) return fail("Sube el archivo antes de publicar.");
    active = true;
  } else if (intent === "unpublish") {
    active = false;
  }

  const { error } = await db
    .from("products")
    .update(active === undefined ? parsed.data : { ...parsed.data, active })
    .eq("id", id.data);
  if (error) return saveError(error.code);

  updateTag(PUBLIC_PAGE_TAG);
  if (active === true) return ok("Publicado");
  if (active === false) return ok("Ocultado");
  return ok("Cambios guardados");
}

/** Publicar exige archivo: nadie debe poder pagar por algo que no existe. */
export async function setProductActive(id: string, active: boolean): Promise<ActionState> {
  await requireOwner();
  if (!idSchema.safeParse(id).success) return fail("Producto no encontrado.");
  const db = createAdminClient();

  if (active) {
    const { data } = await db.from("products").select("file_path").eq("id", id).single();
    if (!data?.file_path) return fail("Sube el archivo antes de publicar el producto.");
  }

  const { error } = await db.from("products").update({ active }).eq("id", id);
  if (error) return fail("No se pudo cambiar el estado.");
  updateTag(PUBLIC_PAGE_TAG);
  return ok(active ? "Producto publicado" : "Producto oculto");
}

export async function deleteProduct(id: string): Promise<ActionState> {
  await requireOwner();
  if (!idSchema.safeParse(id).success) return fail("Producto no encontrado.");
  const db = createAdminClient();
  const { data: product } = await db.from("products").select("cover_url, file_path").eq("id", id).single();

  const { error } = await db.from("products").delete().eq("id", id);
  // 23503: tiene pedidos. Se conserva para no romper el historial ni las descargas.
  if (error?.code === "23503") return fail("Este producto ya tiene ventas. Ocúltalo en lugar de borrarlo.");
  if (error) return fail("No se pudo eliminar el producto.");

  await removeCover(product?.cover_url ?? null);
  if (product?.file_path) await db.storage.from("files").remove([product.file_path]);
  updateTag(PUBLIC_PAGE_TAG);
  redirect("/panel/productos");
}

/** Mueve un producto un lugar y renumera todos para evitar empates. */
export async function moveProduct(id: string, direction: "up" | "down"): Promise<ActionState> {
  await requireOwner();
  if (!idSchema.safeParse(id).success) return fail("Producto no encontrado.");
  const db = createAdminClient();
  const { data, error } = await db.from("products").select("id").order("position").order("created_at");
  if (error || !data) return fail("No se pudo ordenar.");

  const ids = data.map((row) => row.id as string);
  const from = ids.indexOf(id);
  const to = direction === "up" ? from - 1 : from + 1;
  if (from === -1 || to < 0 || to >= ids.length) return ok("");

  [ids[from], ids[to]] = [ids[to]!, ids[from]!];
  const results = await Promise.all(
    ids.map((productId, position) => db.from("products").update({ position }).eq("id", productId)),
  );
  if (results.some((result) => result.error)) return fail("No se pudo ordenar.");
  updateTag(PUBLIC_PAGE_TAG);
  return ok("Orden guardado");
}

// Portada ----------------------------------------------------------------------

const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const COVER_MAX_BYTES = 2 * 1024 * 1024;

export async function uploadCover(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireOwner();
  const id = idSchema.safeParse(formData.get("id"));
  if (!id.success) return fail("Producto no encontrado.");
  const file = formData.get("cover");
  if (!(file instanceof File) || file.size === 0) return fail("Elige una imagen.");
  const ext = IMAGE_TYPES[file.type];
  if (!ext) return fail("Usa una imagen JPG, PNG o WebP.");
  if (file.size > COVER_MAX_BYTES) return fail("La imagen pesa más de 2 MB.");

  const db = createAdminClient();
  const path = `products/${randomUUID()}.${ext}`;
  const upload = await db.storage.from("covers").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
  if (upload.error) return fail("No se pudo subir la imagen.");

  const { data } = db.storage.from("covers").getPublicUrl(path);
  const previous = await db.from("products").select("cover_url").eq("id", id.data).single();
  const { error } = await db.from("products").update({ cover_url: data.publicUrl }).eq("id", id.data);
  if (error) return fail("No se pudo guardar la portada.");

  await removeCover(previous.data?.cover_url ?? null);
  updateTag(PUBLIC_PAGE_TAG);
  return ok("Portada actualizada");
}

export async function removeProductCover(id: string): Promise<ActionState> {
  await requireOwner();
  if (!idSchema.safeParse(id).success) return fail("Producto no encontrado.");
  const db = createAdminClient();
  const previous = await db.from("products").select("cover_url").eq("id", id).single();
  const { error } = await db.from("products").update({ cover_url: null }).eq("id", id);
  if (error) return fail("No se pudo quitar la portada.");
  await removeCover(previous.data?.cover_url ?? null);
  updateTag(PUBLIC_PAGE_TAG);
  return ok("Portada eliminada");
}

async function removeCover(url: string | null) {
  if (!url) return;
  const marker = "/storage/v1/object/public/covers/";
  const index = url.indexOf(marker);
  if (index === -1) return;
  await createAdminClient().storage.from("covers").remove([url.slice(index + marker.length)]);
}

// Archivo privado ----------------------------------------------------------------

const FILE_MAX_BYTES = 500 * 1024 * 1024;

/** "Mi Guía (final).pdf" → "mi-guia-final.pdf" */
function safeFileName(name: string): string {
  const dot = name.lastIndexOf(".");
  const base = slugify(dot > 0 ? name.slice(0, dot) : name) || "archivo";
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 10) : "";
  return ext ? `${base}.${ext}` : base;
}

/**
 * Paso 1 de la subida: el servidor firma un permiso de un solo uso y el
 * navegador sube el archivo directo a Supabase (sin pasar por Vercel, que
 * limita el tamaño de cada petición).
 */
export async function createFileUpload(
  id: string,
  name: string,
  size: number,
): Promise<{ ok: true; path: string; token: string } | { ok: false; message: string }> {
  await requireOwner();
  if (!idSchema.safeParse(id).success) return { ok: false, message: "Producto no encontrado." };
  if (!Number.isFinite(size) || size <= 0) return { ok: false, message: "El archivo está vacío." };
  if (size > FILE_MAX_BYTES) return { ok: false, message: "El archivo pesa más de 500 MB." };

  const path = `products/${id}/${randomUUID()}-${safeFileName(name)}`;
  const { data, error } = await createAdminClient().storage.from("files").createSignedUploadUrl(path);
  if (error || !data) return { ok: false, message: "No se pudo preparar la subida." };
  return { ok: true, path: data.path, token: data.token };
}

/** Paso 2: confirma que el archivo existe y lo asigna al producto. */
export async function attachProductFile(id: string, path: string): Promise<ActionState> {
  await requireOwner();
  if (!idSchema.safeParse(id).success) return fail("Producto no encontrado.");
  // Solo rutas creadas por createFileUpload para este mismo producto.
  if (!path.startsWith(`products/${id}/`) || path.includes("..")) return fail("Ruta de archivo no válida.");

  const db = createAdminClient();
  const folder = `products/${id}`;
  const fileName = path.slice(folder.length + 1);
  const listed = await db.storage.from("files").list(folder, { search: fileName, limit: 1 });
  if (listed.error || !listed.data?.some((item) => item.name === fileName)) {
    return fail("El archivo no terminó de subirse. Intenta de nuevo.");
  }

  const previous = await db.from("products").select("file_path").eq("id", id).single();
  const { error } = await db.from("products").update({ file_path: path }).eq("id", id);
  if (error) return fail("No se pudo guardar el archivo.");

  const old = previous.data?.file_path;
  if (old && old !== path) await db.storage.from("files").remove([old]);
  // Refresca el panel (y la página pública, por si el producto ya estaba publicado).
  updateTag(PUBLIC_PAGE_TAG);
  return ok("Archivo listo");
}
