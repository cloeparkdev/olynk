import type { Metadata } from "next";
import { LinkList } from "@/components/public/link-list";
import { ProductCard } from "@/components/public/product-card";
import { ProfileHeader } from "@/components/public/profile-header";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { getPublicPage } from "@/lib/data";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPublicPage();
  return {
    title: profile.display_name,
    description: profile.bio || undefined,
  };
}

export default async function Home() {
  const { profile, links, products, demo } = await getPublicPage();

  return (
    <div className="min-h-svh">
      {demo && (
        <div className="border-b bg-muted px-4 py-2 text-center text-xs text-muted-foreground">
          Modo demo: datos de ejemplo. Conecta Supabase para ver tu página.
        </div>
      )}

      <main className="mx-auto flex w-full max-w-[560px] flex-col gap-10 px-5 pb-16 pt-14">
        <ProfileHeader profile={profile} />

        <LinkList links={links} />

        {products.length > 0 && (
          <section aria-labelledby="productos" className="flex flex-col gap-4">
            <h2
              id="productos"
              className="font-mono text-xs uppercase tracking-wider text-muted-foreground"
            >
              Productos
            </h2>
            <div className="flex flex-col gap-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} demo={demo} />
              ))}
            </div>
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
