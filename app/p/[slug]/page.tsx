import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DownloadIcon, LockIcon, MailIcon } from "@/components/icons";
import { AccentScope } from "@/components/public/accent-scope";
import { BuyArea } from "@/components/public/buy-area";
import { OwnerShortcut } from "@/components/public/owner-shortcut";
import { ProductFacts } from "@/components/public/product-facts";
import { ProductRow } from "@/components/public/product-row";
import { StoreBar } from "@/components/public/store-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { getPublicPage } from "@/lib/data";
import { hasStripe, isTestMode } from "@/lib/env";
import type { PublicProduct } from "@/lib/types";
import { cn, formatPrice } from "@/lib/utils";
import { CheckoutError } from "./checkout-error";

const MORE_PRODUCTS = 4;

/** "$149 MXN" con la moneda más pequeña. */
function Price({ product, className }: { product: PublicProduct; className?: string }) {
  const [amount, currency] = formatPrice(product.price_cents, product.currency).split(" ");
  return (
    <p className={cn("font-semibold leading-none tracking-tight tabular-nums", className)}>
      {amount} <span className="text-[0.45em] font-medium tracking-normal text-muted-foreground">{currency}</span>
    </p>
  );
}

async function Product({ slug }: { slug: string }) {
  const { profile, products, demo } = await getPublicPage();
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();

  const more = products.filter((item) => item.id !== product.id).slice(0, MORE_PRODUCTS);
  const enabled = hasStripe && !demo;

  return (
    <>
      {/* Un solo bloque, como el perfil: portada arriba; abajo, qué es y la compra. */}
      <article className="relative overflow-hidden rounded-2xl bg-card">
        <div className="relative aspect-[16/10] sm:aspect-[2/1]">
          {product.cover_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.cover_url} alt="" className="absolute inset-0 size-full object-cover" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-brand/20">
              <DownloadIcon size={44} className="text-brand" aria-hidden />
            </div>
          )}
          {/* Solo en oscuro: sobre blanco, el difuminado lava los colores de la portada. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 -bottom-px h-1/4 bg-gradient-to-t from-card to-transparent opacity-0 dark:opacity-100"
          />
        </div>

        {!demo && (
          <div className="absolute right-3 top-3 z-10">
            <OwnerShortcut variant="inline" href={`/panel/productos/${product.id}`} label="Editar producto" />
          </div>
        )}

        <div className="relative grid gap-6 p-5 dark:pt-3 md:grid-cols-[1fr_272px] md:gap-10 md:p-7 dark:md:pt-4">
          <Suspense fallback={null}>
            <div className="empty:hidden md:col-span-2">
              <CheckoutError />
            </div>
          </Suspense>

          <div className="flex min-w-0 flex-col gap-6">
            <div className="flex flex-col gap-3">
              <h1 className="text-balance break-words text-[28px] font-semibold leading-[1.15] tracking-tight md:text-[32px]">
                {product.title}
              </h1>
              {!demo && (
                <Suspense fallback={<Skeleton className="h-5 w-56" />}>
                  <ProductFacts productId={product.id} />
                </Suspense>
              )}
            </div>
            {product.description && (
              <section aria-labelledby="descripcion" className="flex flex-col gap-2">
                <h2 id="descripcion" className="text-lg font-semibold">
                  Qué recibes
                </h2>
                <p className="whitespace-pre-line break-words text-base leading-relaxed text-muted-foreground">
                  {product.description}
                </p>
              </section>
            )}
          </div>

          <div className="flex flex-col gap-5">
            <div className="hidden flex-col gap-4 md:flex">
              <Price product={product} className="text-[34px]" />
              <BuyArea slug={product.slug} enabled={enabled} label="Comprar ahora" size="lg" />
            </div>

            {isTestMode && !demo && (
              <div className="rounded-xl bg-secondary p-4 text-sm leading-relaxed text-muted-foreground">
                <p className="font-semibold text-foreground">Modo prueba: no se cobra nada</p>
                <p>
                  Paga con la tarjeta{" "}
                  <span className="whitespace-nowrap font-semibold tabular-nums text-foreground">4242 4242 4242 4242</span>,
                  cualquier fecha futura y cualquier CVC.
                </p>
              </div>
            )}

            <ul className="flex flex-col gap-2.5 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <LockIcon size={17} className="shrink-0" aria-hidden /> Pago seguro con Stripe
              </li>
              <li className="flex items-center gap-2">
                {isTestMode ? (
                  <DownloadIcon size={17} className="shrink-0" aria-hidden />
                ) : (
                  <MailIcon size={17} className="shrink-0" aria-hidden />
                )}
                {isTestMode ? "Descarga inmediata al pagar" : "Recibes la descarga por correo"}
              </li>
            </ul>
          </div>
        </div>
      </article>

      {more.length > 0 && (
        <section aria-labelledby="mas" className="flex flex-col gap-4">
          <h2 id="mas" className="text-[22px] font-semibold tracking-tight">
            Más de {profile.display_name}
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {more.map((item) => (
              <ProductRow key={item.id} product={item} demo={demo} />
            ))}
          </div>
        </section>
      )}

      {/* Celular: el precio y el botón siempre a la mano. */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-5 rounded-t-2xl bg-popover px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 shadow-[0_-12px_40px_rgb(0_0_0/0.18)] md:hidden">
        <Price product={product} className="shrink-0 text-[26px]" />
        <BuyArea slug={product.slug} enabled={enabled} label="Comprar" className="max-w-[220px] flex-1" compact />
      </div>
    </>
  );
}

function ProductSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl bg-card" role="status" aria-label="Cargando">
      <Skeleton className="aspect-[16/10] w-full rounded-none sm:aspect-[2/1]" />
      <div className="grid gap-6 p-5 md:grid-cols-[1fr_272px] md:gap-10 md:p-7">
        <div className="flex flex-col gap-3">
          <Skeleton className="h-9 w-3/4" />
          <Skeleton className="h-5 w-56" />
        </div>
        <div className="hidden flex-col gap-4 md:flex">
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-14 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { profile } = await getPublicPage();
  return (
    <AccentScope>
      <main className="mx-auto flex w-full max-w-[800px] flex-col gap-5 px-4 pb-36 pt-4 sm:px-6 sm:pt-6 md:gap-6 md:pb-20">
        <StoreBar profile={profile} />
        <Suspense fallback={<ProductSkeleton />}>
          {params.then(({ slug }) => (
            <Product slug={slug} />
          ))}
        </Suspense>
      </main>
    </AccentScope>
  );
}
