import Link from "next/link";
import { Download } from "lucide-react";
import { hasStripe } from "@/lib/env";
import type { PublicProduct } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { BuyArea } from "./buy-area";

export function ProductCard({ product, demo = false }: { product: PublicProduct; demo?: boolean }) {
  const href = `/p/${product.slug}`;
  return (
    <article className="group overflow-hidden rounded-xl border bg-card transition-colors hover:border-foreground/20">
      <Link href={href} className="block" tabIndex={-1} aria-hidden>
        {product.cover_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.cover_url} alt="" className="aspect-[16/9] w-full object-cover" />
        ) : (
          <div className="flex aspect-[16/9] w-full items-center justify-center bg-muted bg-[radial-gradient(circle_at_30%_20%,hsl(var(--brand)/0.22),transparent_60%)]">
            <Download className="size-6 text-muted-foreground" />
          </div>
        )}
      </Link>

      <div className="flex flex-col gap-4 p-5">
        <div className="flex flex-col gap-1.5">
          <h3 className="text-[15px] font-semibold leading-snug">
            <Link href={href} className="hover:underline">
              {product.title}
            </Link>
          </h3>
          {product.description && (
            <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{product.description}</p>
          )}
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-sm font-semibold">{formatPrice(product.price_cents, product.currency)}</span>
          <BuyArea slug={product.slug} enabled={hasStripe && !demo} className="w-32" compact />
        </div>
      </div>
    </article>
  );
}
