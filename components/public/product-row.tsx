import Link from "next/link";
import { DownloadIcon } from "@/components/icons";
import { hasStripe } from "@/lib/env";
import type { PublicProduct } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { BuyArea } from "./buy-area";
import { ProductFacts } from "./product-facts";

/** Tarjeta horizontal: portada a sangre a la izquierda, datos y compra a la derecha. */
export function ProductRow({ product, demo = false }: { product: PublicProduct; demo?: boolean }) {
  return (
    <article
      data-ripple
      className="group flex min-h-[164px] overflow-hidden rounded-2xl bg-card transition-colors hover:bg-card/80"
    >
      <div className="relative w-[34%] max-w-[164px] shrink-0 overflow-hidden bg-secondary">
        {product.cover_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.cover_url}
            alt=""
            className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-brand/20">
            <DownloadIcon size={24} className="text-brand" aria-hidden />
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 p-4">
        <div className="flex min-w-0 flex-col gap-1.5">
          <h3 className="truncate text-lg font-semibold leading-snug">
            {/* El link del título cubre toda la tarjeta. */}
            <Link
              href={`/p/${product.slug}`}
              className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
            >
              {product.title}
            </Link>
          </h3>
          {!demo && <ProductFacts productId={product.id} compact />}
          {product.description && (
            <p className="line-clamp-1 text-[15px] text-muted-foreground">{product.description}</p>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <span className="whitespace-nowrap text-lg font-semibold tabular-nums">
            {formatPrice(product.price_cents, product.currency)}
          </span>
          <div className="relative z-10">
            <BuyArea
              slug={product.slug}
              enabled={hasStripe && !demo}
              className="w-24 shrink-0"
              compact
              size="sm"
              tone="soft"
            />
          </div>
        </div>
      </div>
    </article>
  );
}
