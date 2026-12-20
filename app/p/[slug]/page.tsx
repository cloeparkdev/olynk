import { AccentScope } from "@/components/public/accent-scope";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DownloadIcon, LockIcon, MailIcon } from "@/components/icons";
import { BuyArea } from "@/components/public/buy-area";
import { OwnerShortcut } from "@/components/public/owner-shortcut";
import { Skeleton } from "@/components/ui/skeleton";
import { getPublicPage } from "@/lib/data";
import { hasStripe } from "@/lib/env";
import { formatPrice, initials } from "@/lib/utils";
import { CheckoutError } from "./checkout-error";

async function Product({ slug }: { slug: string }) {
  const { profile, products, demo } = await getPublicPage();
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_320px] md:gap-10">
      <div className="flex flex-col gap-6">
        <div className="relative">
          {product.cover_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.cover_url} alt="" className="aspect-[16/9] w-full rounded-2xl object-cover" />
          ) : (
            <div className="flex aspect-[16/9] w-full items-center justify-center rounded-2xl bg-card bg-[radial-gradient(circle_at_30%_20%,hsl(var(--brand)/0.22),transparent_60%)]">
              <DownloadIcon className="size-8 text-muted-foreground" />
            </div>
          )}
          {!demo && (
            <div className="absolute right-3 top-3">
              <OwnerShortcut variant="inline" href={`/panel/productos/${product.id}`} label="Editar producto" />
            </div>
          )}
        </div>
        <div className="flex flex-col gap-3">
          <h1 className="text-[28px] font-bold leading-tight tracking-tight">{product.title}</h1>
          {product.description && (
            <p className="whitespace-pre-line leading-relaxed text-muted-foreground">{product.description}</p>
          )}
        </div>
      </div>

      <aside className="flex flex-col gap-4 md:sticky md:top-8 md:self-start">
        <div className="flex flex-col gap-4 rounded-2xl bg-card p-5">
          <p className="font-mono text-2xl font-semibold">{formatPrice(product.price_cents, product.currency)}</p>
          <BuyArea slug={product.slug} enabled={hasStripe && !demo} label="Comprar ahora" />
          <Suspense fallback={null}>
            <CheckoutError />
          </Suspense>
          <ul className="flex flex-col gap-2 border-t pt-4 text-[13px] text-muted-foreground">
            <li className="flex items-center gap-2">
              <LockIcon className="size-3.5 shrink-0" aria-hidden /> Pago seguro con Stripe
            </li>
            <li className="flex items-center gap-2">
              <MailIcon className="size-3.5 shrink-0" aria-hidden /> Recibes el link de descarga por correo
            </li>
          </ul>
        </div>

        <Link href="/" className="flex items-center gap-3 rounded-2xl bg-card p-3 transition-colors hover:bg-secondary">
          {profile.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.avatar_url} alt="" className="size-9 rounded-full object-cover" />
          ) : (
            <span className="flex size-9 items-center justify-center rounded-full bg-foreground text-xs font-semibold text-background">
              {initials(profile.display_name)}
            </span>
          )}
          <span className="flex flex-col">
            <span className="text-xs text-muted-foreground">Vendido por</span>
            <span className="text-sm font-medium">{profile.display_name}</span>
          </span>
        </Link>
      </aside>
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className="grid gap-8 md:grid-cols-[1fr_320px] md:gap-10" role="status" aria-label="Cargando">
      <div className="flex flex-col gap-6">
        <Skeleton className="aspect-[16/9] w-full rounded-xl" />
        <Skeleton className="h-7 w-2/3" />
        <Skeleton className="h-16 w-full" />
      </div>
      <Skeleton className="h-56 w-full rounded-xl" />
    </div>
  );
}

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <AccentScope>
      <main className="mx-auto w-full max-w-4xl px-5 pb-16 pt-8">
        <Link href="/" className="mb-6 inline-block font-mono text-xs text-muted-foreground hover:text-foreground">
          ← volver
        </Link>
        <Suspense fallback={<ProductSkeleton />}>
          {params.then(({ slug }) => (
            <Product slug={slug} />
          ))}
        </Suspense>
      </main>
    </AccentScope>
  );
}
