import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { PUBLIC_PAGE_TAG } from "./data";
import { createAdminClient } from "./supabase/admin";

export type ProductFacts = {
  /** "PDF", "ZIP"… */
  type: string | null;
  /** "12 MB" */
  size: string | null;
  /** "Actualizado hace 3 días" */
  updated: string | null;
};

function formatSize(bytes: number): string {
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const digits = value < 10 && unit > 1 ? 1 : 0;
  return `${value.toLocaleString("es-MX", { maximumFractionDigits: digits })} ${units[unit]}`;
}

function formatAge(date: string): string | null {
  const days = Math.floor((Date.now() - new Date(date).getTime()) / 86_400_000);
  if (Number.isNaN(days)) return null;
  if (days < 1) return "Actualizado hoy";
  const relative = new Intl.RelativeTimeFormat("es-MX", { numeric: "auto" });
  if (days < 30) return `Actualizado ${relative.format(-days, "day")}`;
  if (days < 365) return `Actualizado ${relative.format(-Math.floor(days / 30), "month")}`;
  return `Actualizado ${relative.format(-Math.floor(days / 365), "year")}`;
}

/**
 * Datos del archivo que se vende, leídos del archivo real. Usa la llave del
 * servidor porque el bucket es privado, pero solo devuelve texto ya formateado:
 * la ruta y el nombre del archivo nunca salen de aquí.
 */
export async function getProductFacts(productId: string): Promise<ProductFacts | null> {
  "use cache";
  cacheTag(PUBLIC_PAGE_TAG);

  try {
    const db = createAdminClient();
    const { data: product, error } = await db
      .from("products")
      .select("file_path")
      .eq("id", productId)
      .eq("active", true)
      .maybeSingle();
    if (error) throw error;

    const path = product?.file_path as string | null | undefined;
    if (path) {
      const slash = path.lastIndexOf("/");
      const name = path.slice(slash + 1);
      const listed = await db.storage.from("files").list(path.slice(0, slash), { search: name, limit: 1 });
      if (listed.error) throw listed.error;

      const file = listed.data.find((item) => item.name === name);
      const bytes = Number(file?.metadata?.size);
      cacheLife("hours");
      return {
        type: name.match(/\.([a-z0-9]{1,5})$/i)?.[1]?.toUpperCase() ?? null,
        size: bytes > 0 ? formatSize(bytes) : null,
        updated: file?.created_at ? formatAge(file.created_at) : null,
      };
    }
  } catch (error) {
    // Son datos extra: si fallan, la página se muestra igual y se reintenta pronto.
    console.error("[product-facts]", error instanceof Error ? error.message : error);
  }
  cacheLife("minutes");
  return null;
}
