import Link from "next/link";
import { DownloadIcon } from "@/components/icons";
import { hasStripe } from "@/lib/env";
import type { PublicProduct } from "@/lib/types";
import { cn, formatPrice } from "@/lib/utils";
import { BuyArea } from "./buy-area";

export function ProductCard({
  product,
  demo = false,
  featured = false,
}: {
  product: PublicProduct;
  demo?: boolean;
  /** Destacado: en escritorio la portada va a la izquierda y los datos a la derecha. */
  featured?: boolean;
}) {
  const href = `/p/${product.slug}`;
  return (
    <article data-ripple className={cn("group overflow-hidden rounded-2xl bg-card transition-colors hover:bg-card/80", featured && "md:grid md:grid-cols-[1.35fr_1fr]")}>
      <div className="block overflow-hidden">
        {product.cover_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.cover_url} alt="" className={cn("aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]", featured && "md:h-full")} />
        ) : (
          <div className="flex aspect-[16/9] w-full items-center justify-center bg-muted bg-[radial-gradient(circle_at_30%_20%,hsl(var(--brand)/0.22),transparent_60%)]">
            <DownloadIcon size={26} className="text-muted-foreground" />
          </div>
        )}
      </div>

      <div className={cn("flex flex-col gap-4 p-5", featured && "md:justify-between md:p-6")}>
        <div className="flex flex-col gap-1.5">
          {featured && (
            <span className="w-fit rounded-full bg-brand/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-brand">
              Destacado
            </span>
          )}
          <h3 className="text-base font-bold leading-snug">
            <Link href={href} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring">
              {product.title}
            </Link>
          </h3>
          {product.description && (
            <p className={cn("text-sm leading-relaxed text-muted-foreground", featured ? "line-clamp-4" : "line-clamp-2")}>{product.description}</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-base font-bold tabular-nums">{formatPrice(product.price_cents, product.currency)}</span>
          <div className="relative z-10">
            <BuyArea slug={product.slug} enabled={hasStripe && !demo} className="w-32" compact />
          </div>
        </div>
      </div>
    </article>
  );
}
