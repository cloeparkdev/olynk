import type { Metadata } from "next";
import { LinkList } from "@/components/public/link-list";
import { ProductCard } from "@/components/public/product-card";
import { ProductRow } from "@/components/public/product-row";
import { ProfileHeader } from "@/components/public/profile-header";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { accentStyle } from "@/lib/accent";
import { getPublicPage } from "@/lib/data";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPublicPage();
  return {
    title: profile.display_name,
    description: profile.bio || undefined,
    // Lo que se ve al compartir el link en WhatsApp, Instagram, etc.
    openGraph: {
      title: profile.display_name,
      description: profile.bio || undefined,
      images: profile.cover_url ?? profile.avatar_url ?? undefined,
    },
  };
}

export default async function Home() {
  const { profile, links, products, demo } = await getPublicPage();

  return (
    <div className="min-h-svh" style={accentStyle(profile.accent)}>
      {demo && (
        <div className="border-b bg-muted px-4 py-2 text-center text-xs text-muted-foreground">
          Modo demo: datos de ejemplo. Conecta Supabase para ver tu página.
        </div>
      )}

      <main className="mx-auto flex w-full max-w-[800px] flex-col gap-6 px-4 pb-16 pt-4 sm:px-6 sm:pt-6">
        <ProfileHeader profile={profile} productCount={products.length} showOwnerEdit={!demo} />

        <LinkList links={links} />

        {products.length > 0 && (
          <section aria-labelledby="tienda" className="flex flex-col gap-4">
            <h2 id="tienda" className="text-[22px] font-semibold tracking-tight">
              Tienda
            </h2>
            {/* El primero se destaca grande; el resto en tarjetas horizontales. */}
            <ProductCard product={products[0]} demo={demo} featured={products.length > 1} />
            {products.length > 1 && (
              <div className="grid gap-3 md:grid-cols-2">
                {products.slice(1).map((product) => (
                  <ProductRow key={product.id} product={product} demo={demo} />
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="flex items-center justify-center gap-3 pb-10 text-xs text-muted-foreground">
        <a
          href="https://github.com/cloeparkdev/olynk"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-foreground"
        >
          Hecho con Olynk
        </a>
        <span aria-hidden>·</span>
        <ThemeSwitcher />
      </footer>

    </div>
  );
}
