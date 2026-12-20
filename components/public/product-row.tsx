import Link from "next/link";
import { DownloadIcon } from "@/components/icons";
import { hasStripe } from "@/lib/env";
import type { PublicProduct } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { BuyArea } from "./buy-area";

/** Tarjeta horizontal: portada cuadrada a la izquierda, datos y compra a la derecha. */
export function ProductRow({ product, demo = false }: { product: PublicProduct; demo?: boolean }) {
  const href = `/p/${product.slug}`;
  return (
    <article data-ripple className="group flex gap-4 rounded-2xl bg-card p-3 transition-colors hover:bg-card/80">
      <div className="relative size-[104px] shrink-0 overflow-hidden rounded-xl bg-secondary sm:size-28"
      >
        {product.cover_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.cover_url}
            alt=""
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-[radial-gradient(circle_at_30%_20%,hsl(var(--brand)/0.3),transparent_65%)]">
            <DownloadIcon size={22} className="text-muted-foreground" />
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 py-0.5 pr-1">
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="truncate text-[15px] font-bold leading-snug">
            <Link href={href} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring">
              {product.title}
            </Link>
          </h3>
          {product.description && (
            <p className="line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">{product.description}</p>
          )}
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-[15px] font-bold tabular-nums">{formatPrice(product.price_cents, product.currency)}</span>
          <div className="relative z-10">
            <BuyArea slug={product.slug} enabled={hasStripe && !demo} className="w-28" compact size="sm" />
          </div>
        </div>
      </div>
    </article>
  );
}
