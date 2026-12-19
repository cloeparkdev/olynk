import "server-only";
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";

/**
 * Cifra secretos que se guardan en la base (como el secreto del webhook).
 * La llave sale de OLYNK_ENCRYPTION_KEY o, si no existe, de la llave de
 * Stripe: quien lea la base sin tener esas variables no puede descifrarlos.
 */
function key(): Buffer {
  const material = process.env.OLYNK_ENCRYPTION_KEY || process.env.STRIPE_SECRET_KEY;
  if (!material) throw new Error("Falta una llave para cifrar.");
  return Buffer.from(hkdfSync("sha256", material, "olynk", "settings-v1", 32));
}

/** AES-256-GCM → "v1.<iv>.<tag>.<datos>" en base64url. */
export function seal(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return ["v1", iv, cipher.getAuthTag(), data].map((part) => (typeof part === "string" ? part : part.toString("base64url"))).join(".");
}

/** null si no se puede descifrar (por ejemplo, cambió la llave de Stripe). */
export function open(sealed: string): string | null {
  try {
    const [version, iv, tag, data] = sealed.split(".");
    if (version !== "v1" || !iv || !tag || !data) return null;
    const decipher = createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64url"));
    decipher.setAuthTag(Buffer.from(tag, "base64url"));
    return Buffer.concat([decipher.update(Buffer.from(data, "base64url")), decipher.final()]).toString("utf8");
  } catch {
    return null;
  }
}
