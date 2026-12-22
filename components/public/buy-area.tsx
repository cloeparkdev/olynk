"use client";

import { useSyncExternalStore } from "react";
import { DoneIcon, DownloadIcon } from "@/components/icons";
import { Skeleton } from "@/components/ui/skeleton";
import { findPurchase, subscribePurchases } from "@/lib/purchases";
import { cn } from "@/lib/utils";
import { BuyButton, buySizes } from "./buy-button";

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
  size = "md",
  tone = "brand",
}: {
  slug: string;
  enabled: boolean;
  label?: string;
  className?: string;
  /** En la tarjeta de la home: botón angosto sin texto de ayuda. */
  compact?: boolean;
  /** sm: tarjetas horizontales. md: tarjeta destacada. lg: página del producto. */
  size?: "sm" | "md" | "lg";
  tone?: "brand" | "soft";
}) {
  // null en el servidor; "" si no hay compra; el id de la sesión si la hay.
  const session = useSyncExternalStore(
    subscribePurchases,
    () => findPurchase(slug)?.session ?? "",
    () => null,
  );

  if (session === null) {
    return <Skeleton className={cn("w-full", buySizes[size], className)} />;
  }

  if (session) {
    return (
      <div className={cn("flex flex-col gap-2", className)}>
        <a
          href={`/descargar/compra/${session}`}
          data-ripple="light"
          className={cn(buySizes[size], "inline-flex w-full items-center justify-center gap-2 bg-success font-medium text-white transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")}
        >
          <DownloadIcon size={18} aria-hidden /> Descargar
        </a>
        {!compact && (
          <p className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
            <DoneIcon size={15} className="text-success" aria-hidden /> Ya lo compraste en este navegador.
          </p>
        )}
      </div>
    );
  }

  return <BuyButton slug={slug} enabled={enabled} label={label} className={className} size={size} tone={tone} />;
}
