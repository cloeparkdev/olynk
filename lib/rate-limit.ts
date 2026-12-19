import "server-only";
import { createHash } from "node:crypto";
import { createAdminClient } from "./supabase/admin";

/** Límites por IP. Ajusta aquí si tu público comparte IP (escuelas, oficinas). */
export const LIMITS = {
  checkout: { limit: 10, windowSeconds: 60 },
  login: { limit: 5, windowSeconds: 600 },
  download: { limit: 30, windowSeconds: 60 },
} as const;

type Bucket = keyof typeof LIMITS;

/** IP del visitante según los encabezados de Vercel (o del proxy). */
export function clientIp(headers: Headers): string {
  return (
    headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip")?.trim() ||
    "desconocida"
  );
}

/**
 * true si la petición puede seguir. Guarda solo un hash de la IP.
 * Si la base falla (o falta la migración), deja pasar: un límite roto no
 * debe tumbar las ventas. El error queda en los logs.
 */
export async function allowRequest(bucket: Bucket, headers: Headers): Promise<boolean> {
  const { limit, windowSeconds } = LIMITS[bucket];
  const ipHash = createHash("sha256").update(`olynk:${clientIp(headers)}`).digest("hex").slice(0, 32);

  const { data, error } = await createAdminClient().rpc("hit_rate_limit", {
    p_key: `${bucket}:${ipHash}`,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });
  if (error) {
    console.error("[rate-limit]", error.message);
    return true;
  }
  return data === true;
}
