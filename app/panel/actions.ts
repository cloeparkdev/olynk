"use server";

import { randomUUID } from "node:crypto";
import { updateTag } from "next/cache";
import { z } from "zod";
import { requireOwner } from "@/lib/auth";
import { isAccent } from "@/lib/accent";
import { PUBLIC_PAGE_TAG } from "@/lib/data";
import { createAdminClient } from "@/lib/supabase/admin";

export type ActionState = {
  status: "idle" | "ok" | "error";
  message: string;
  /** Cambia en cada envío para que la interfaz sepa que hubo respuesta nueva. */
  at: number;
};

const ok = (message: string): ActionState => ({ status: "ok", message, at: Date.now() });
const fail = (message: string): ActionState => ({ status: "error", message, at: Date.now() });

/** Acepta "midominio.com" y le agrega https://. Solo permite http y https. */
const urlSchema = z
  .string()
  .trim()
  .min(1, "Falta la dirección.")
  .max(2048)
  .transform((value) => (/^https?:\/\//i.test(value) ? value : `https://${value}`))
  .refine((value) => {
    try {
      const parsed = new URL(value);
      return (parsed.protocol === "https:" || parsed.protocol === "http:") && parsed.hostname.includes(".");
    } catch {
      return false;
    }
  }, "Esa dirección no parece válida.");

const networks = ["instagram", "youtube", "tiktok", "x", "github", "web"] as const;

// Perfil ---------------------------------------------------------------------

const profileSchema = z.object({
  display_name: z.string().trim().min(1, "Escribe tu nombre.").max(60, "Máximo 60 caracteres."),
  bio: z.string().trim().max(280, "La bio admite hasta 280 caracteres."),
  socials: z
    .array(z.object({ network: z.enum(networks), url: urlSchema }))
    .max(8, "Máximo 8 redes."),
});

export async function updateProfile(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireOwner();

  const socialNetworks = formData.getAll("social_network").map(String);
  const socialUrls = formData.getAll("social_url").map(String);
  const socials = socialNetworks
    .map((network, i) => ({ network, url: socialUrls[i] ?? "" }))
    .filter((social) => social.url.trim() !== "");

  const parsed = profileSchema.safeParse({
    display_name: formData.get("display_name"),
    bio: formData.get("bio") ?? "",
    socials,
  });
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Revisa los datos.");

  const { error } = await createAdminClient().from("profile").update(parsed.data).eq("id", 1);
  if (error) return fail("No se pudo guardar. Intenta de nuevo.");

  updateTag(PUBLIC_PAGE_TAG);
  return ok("Cambios guardados");
}

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** Foto de perfil (cuadrada) y portada (ancha). Las dos van al bucket público "covers". */
const PROFILE_IMAGES = {
  avatar: { field: "avatar_url", folder: "avatar", maxBytes: 2 * 1024 * 1024, label: "foto" },
  cover: { field: "cover_url", folder: "profile-cover", maxBytes: 4 * 1024 * 1024, label: "portada" },
} as const;
type ProfileImage = keyof typeof PROFILE_IMAGES;

async function uploadProfileImage(kind: ProfileImage, formData: FormData): Promise<ActionState> {
  await requireOwner();
  const { field, folder, maxBytes, label } = PROFILE_IMAGES[kind];

  const file = formData.get(kind);
  if (!(file instanceof File) || file.size === 0) return fail("Elige una imagen.");
  const ext = IMAGE_TYPES[file.type];
  if (!ext) return fail("Usa una imagen JPG, PNG o WebP.");
  if (file.size > maxBytes) return fail(`La imagen pesa más de ${maxBytes / 1024 / 1024} MB.`);

  const db = createAdminClient();
  const previous = await db.from("profile").select(field).eq("id", 1).single();
  if (previous.error?.code === "42703") {
    return fail("Falta la migración de la portada. Corre 20261220000000_profile_cover.sql en Supabase.");
  }

  const path = `${folder}/${randomUUID()}.${ext}`;
  const upload = await db.storage.from("covers").upload(path, file, {
    contentType: file.type,
    cacheControl: "31536000",
  });
  if (upload.error) return fail("No se pudo subir la imagen.");

  const { data } = db.storage.from("covers").getPublicUrl(path);
  const { error } = await db.from("profile").update({ [field]: data.publicUrl }).eq("id", 1);
  if (error) {
    await db.storage.from("covers").remove([path]);
    return fail(`No se pudo guardar la ${label}.`);
  }

  const old = (previous.data as Record<string, string | null> | null)?.[field] ?? null;
  await removeStoredImage(old);
  updateTag(PUBLIC_PAGE_TAG);
  return ok(kind === "avatar" ? "Foto actualizada" : "Portada actualizada");
}

async function removeProfileImage(kind: ProfileImage): Promise<ActionState> {
  await requireOwner();
  const { field, label } = PROFILE_IMAGES[kind];
  const db = createAdminClient();
  const previous = await db.from("profile").select(field).eq("id", 1).single();
  const { error } = await db.from("profile").update({ [field]: null }).eq("id", 1);
  if (error) return fail(`No se pudo quitar la ${label}.`);
  await removeStoredImage((previous.data as Record<string, string | null> | null)?.[field] ?? null);
  updateTag(PUBLIC_PAGE_TAG);
  return ok(kind === "avatar" ? "Foto eliminada" : "Portada eliminada");
}

export async function uploadAvatar(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return uploadProfileImage("avatar", formData);
}

export async function removeAvatar(): Promise<ActionState> {
  return removeProfileImage("avatar");
}

export async function uploadProfileCover(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return uploadProfileImage("cover", formData);
}

export async function removeProfileCover(): Promise<ActionState> {
  return removeProfileImage("cover");
}

/** Borra del bucket la imagen anterior si era nuestra (no si es una URL externa). */
async function removeStoredImage(url: string | null) {
  if (!url) return;
  const marker = "/storage/v1/object/public/covers/";
  const index = url.indexOf(marker);
  if (index === -1) return;
  await createAdminClient().storage.from("covers").remove([url.slice(index + marker.length)]);
}

// Estilo ---------------------------------------------------------------------

const styleSchema = z.object({
  accent: z.string().trim().toLowerCase().refine(isAccent, "Elige un color válido."),
  default_theme: z.enum(["system", "light", "dark"]),
});

export async function updateStyle(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireOwner();
  const parsed = styleSchema.safeParse({
    accent: formData.get("accent"),
    default_theme: formData.get("default_theme"),
  });
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Revisa los datos.");

  const { error } = await createAdminClient().from("profile").update(parsed.data).eq("id", 1);
  // 42703: columna inexistente en Postgres; PGRST204: columna desconocida para la API.
  if (error?.code === "42703" || error?.code === "PGRST204") {
    return fail("Falta la migración del estilo. Corre 20261221000000_profile_style.sql en Supabase.");
  }
  if (error) return fail("No se pudo guardar. Intenta de nuevo.");

  updateTag(PUBLIC_PAGE_TAG);
  return ok("Estilo guardado");
}

// Links ----------------------------------------------------------------------

const linkSchema = z.object({
  title: z.string().trim().min(1, "Escribe un título.").max(80, "Máximo 80 caracteres."),
  url: urlSchema,
});

const idSchema = z.string().uuid();

export async function createLink(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireOwner();
  const parsed = linkSchema.safeParse({ title: formData.get("title"), url: formData.get("url") });
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Revisa los datos.");

  const db = createAdminClient();
  const last = await db.from("links").select("position").order("position", { ascending: false }).limit(1);
  const position = (last.data?.[0]?.position ?? -1) + 1;

  const { error } = await db.from("links").insert({ ...parsed.data, position });
  if (error) return fail("No se pudo crear el link.");

  updateTag(PUBLIC_PAGE_TAG);
  return ok("Link agregado");
}

export async function updateLink(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireOwner();
  const id = idSchema.safeParse(formData.get("id"));
  const parsed = linkSchema.safeParse({ title: formData.get("title"), url: formData.get("url") });
  if (!id.success) return fail("Link no encontrado.");
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Revisa los datos.");

  const { error } = await createAdminClient().from("links").update(parsed.data).eq("id", id.data);
  if (error) return fail("No se pudo guardar el link.");

  updateTag(PUBLIC_PAGE_TAG);
  return ok("Link guardado");
}

export async function setLinkActive(id: string, active: boolean): Promise<ActionState> {
  await requireOwner();
  if (!idSchema.safeParse(id).success) return fail("Link no encontrado.");
  const { error } = await createAdminClient().from("links").update({ active }).eq("id", id);
  if (error) return fail("No se pudo cambiar la visibilidad.");
  updateTag(PUBLIC_PAGE_TAG);
  return ok(active ? "Link visible" : "Link oculto");
}

export async function deleteLink(id: string): Promise<ActionState> {
  await requireOwner();
  if (!idSchema.safeParse(id).success) return fail("Link no encontrado.");
  const { error } = await createAdminClient().from("links").delete().eq("id", id);
  if (error) return fail("No se pudo eliminar el link.");
  updateTag(PUBLIC_PAGE_TAG);
  return ok("Link eliminado");
}

/** Mueve un link un lugar arriba o abajo y renumera todo para evitar empates. */
export async function moveLink(id: string, direction: "up" | "down"): Promise<ActionState> {
  await requireOwner();
  if (!idSchema.safeParse(id).success) return fail("Link no encontrado.");

  const db = createAdminClient();
  const { data, error } = await db.from("links").select("id").order("position").order("created_at");
  if (error || !data) return fail("No se pudo ordenar.");

  const ids = data.map((row) => row.id as string);
  const from = ids.indexOf(id);
  const to = direction === "up" ? from - 1 : from + 1;
  if (from === -1 || to < 0 || to >= ids.length) return ok("");

  [ids[from], ids[to]] = [ids[to]!, ids[from]!];
  const results = await Promise.all(
    ids.map((linkId, position) => db.from("links").update({ position }).eq("id", linkId)),
  );
  if (results.some((result) => result.error)) return fail("No se pudo ordenar.");

  updateTag(PUBLIC_PAGE_TAG);
  return ok("Orden guardado");
}
