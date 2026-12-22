import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Formatea centavos como precio, por ejemplo 14900 + "mxn" → "$149 MXN". */
export function formatPrice(cents: number, currency: string): string {
  const amount = cents / 100;
  const code = currency.toUpperCase();
  const number = new Intl.NumberFormat("es-MX", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `$${number} ${code}`;
}

/** Iniciales para el avatar cuando no hay foto. */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

/** Solo permite rutas internas, para no redirigir a otro sitio. */
export function safeNextPath(value: string | null, fallback = "/panel"): string {
  // "/\sitio.com" también cuenta: el navegador lee "\" como "/".
  if (!value || !value.startsWith("/") || value.startsWith("//") || /[\\\u0000-\u001f]/.test(value)) {
    return fallback;
  }
  return value;
}
