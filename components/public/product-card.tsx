import { Download } from "lucide-react";
import type { PublicProduct } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

export function ProductCard({ product }: { product: PublicProduct }) {
  return (
    <article className="overflow-hidden rounded-xl border bg-card">
      {product.cover_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={product.cover_url}
          alt=""
          className="aspect-[16/9] w-full object-cover"
        />
      ) : (
        <div
          aria-hidden
          className="flex aspect-[16/9] w-full items-center justify-center bg-[radial-gradient(circle_at_30%_20%,hsl(var(--brand)/0.22),transparent_60%)] bg-muted"
        >
          <Download className="size-6 text-muted-foreground" />
        </div>
      )}

      <div className="flex flex-col gap-4 p-5">
        <div className="flex flex-col gap-1.5">
          <h3 className="text-[15px] font-semibold leading-snug">
            {product.title}
          </h3>
          {product.description && (
            <p className="text-sm leading-relaxed text-muted-foreground">
              {product.description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-sm font-medium">
            {formatPrice(product.price_cents, product.currency)}
          </span>
          {/* El checkout llega en la semana 2: /comprar/[slug] creará la sesión de Stripe en el servidor. */}
          <button
            type="button"
            disabled
            title="Los pagos se activan en la siguiente versión"
            className="inline-flex h-9 items-center rounded-md bg-brand px-4 text-sm font-medium text-brand-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Comprar
          </button>
        </div>
      </div>
    </article>
  );
}
