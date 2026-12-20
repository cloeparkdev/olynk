"use client";

import { AlertIcon } from "@/components/icons";
import { useSearchParams } from "next/navigation";

const messages: Record<string, string> = {
  pagos_inactivos: "Los pagos todavía no están activos en esta página.",
  no_encontrado: "Este producto ya no está disponible.",
  stripe: "No se pudo abrir el pago. Intenta de nuevo en un momento.",
  demasiados: "Demasiados intentos seguidos. Espera un minuto y vuelve a intentar.",
};

/** Muestra por qué no se abrió el checkout (viene en ?error=…). */
export function CheckoutError() {
  const code = useSearchParams().get("error");
  if (!code) return null;
  return (
    <p role="alert" className="flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
      <AlertIcon className="size-4 shrink-0" aria-hidden />
      {messages[code] ?? "No se pudo abrir el pago."}
    </p>
  );
}
