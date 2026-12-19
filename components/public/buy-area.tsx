"use client";

import { useSyncExternalStore } from "react";
import { CircleCheck, Download } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { findPurchase, subscribePurchases } from "@/lib/purchases";
import { cn } from "@/lib/utils";
import { BuyButton } from "./buy-button";

/**
 * Botón de compra que sabe si ESTE navegador ya compró el producto.
 * En el servidor (y por un instante al cargar) muestra un skeleton del mismo
 * tamaño, así el botón no brinca al cambiar a "Ya lo compraste".
 */
export function BuyArea({
  slug,
  enabled,
  label,
  className,
  compact = false,
}: {
  slug: string;
  enabled: boolean;
  label?: string;
  className?: string;
  /** En la tarjeta de la home: botón angosto sin texto de ayuda. */
  compact?: boolean;
}) {
  // null en el servidor; "" si no hay compra; el id de la sesión si la hay.
  const session = useSyncExternalStore(
    subscribePurchases,
    () => findPurchase(slug)?.session ?? "",
    () => null,
  );

  if (session === null) {
    return <Skeleton className={cn("h-10 w-full", className)} />;
  }

  if (session) {
    return (
      <div className={cn("flex flex-col gap-2", className)}>
        <a
          href={`/descargar/compra/${session}`}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-success px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Download className="size-4" aria-hidden /> Descargar
        </a>
        {!compact && (
          <p className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
            <CircleCheck className="size-3.5 text-success" aria-hidden /> Ya lo compraste en este navegador.
          </p>
        )}
      </div>
    );
  }

  return <BuyButton slug={slug} enabled={enabled} label={label} className={className} />;
}
