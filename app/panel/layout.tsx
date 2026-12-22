import Link from "next/link";
import { Suspense } from "react";
import { ExternalIcon } from "@/components/icons";
import { LogoutButton } from "@/components/logout-button";
import { PanelMenu } from "@/components/panel/panel-menu";
import { PanelNav, PanelNavLinks } from "@/components/panel/panel-nav";
import { OwnerBarSkeleton } from "@/components/panel/skeletons";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { requireOwner } from "@/lib/auth";

/** Lee la sesión (cookies), así que va dentro de Suspense. */
async function OwnerBar() {
  const owner = await requireOwner();
  return (
    <div className="flex flex-col gap-1">
      <p className="truncate px-3 text-[13px] text-muted-foreground" title={owner.email}>
        {owner.email}
      </p>
      <LogoutButton />
    </div>
  );
}

/** Contenido de la barra lateral: fija en computadora, dentro del menú en celular. */
function Sidebar() {
  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto p-4 [scrollbar-width:thin]">
      <p className="flex h-10 shrink-0 items-center px-3 text-lg font-semibold tracking-tight">Olynk</p>
      <Suspense fallback={<PanelNavLinks pathname={null} />}>
        <PanelNav />
      </Suspense>
      <div className="mt-auto flex flex-col gap-3">
        <a
          href="/"
          target="_blank"
          data-ripple
          className="flex h-11 shrink-0 items-center justify-between rounded-lg bg-secondary px-3 text-[15px] font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Ver mi página
          <ExternalIcon size={18} className="text-muted-foreground" aria-hidden />
        </a>
        <ThemeSwitcher fill />
        <Suspense fallback={<OwnerBarSkeleton />}>
          <OwnerBar />
        </Suspense>
      </div>
    </div>
  );
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-svh lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 bg-card lg:block">
        <Sidebar />
      </aside>

      <header className="sticky top-0 z-40 flex h-16 items-center gap-2 bg-background/90 px-3 backdrop-blur-md lg:hidden">
        <PanelMenu>
          <Sidebar />
        </PanelMenu>
        <Link href="/panel" className="text-lg font-semibold tracking-tight">
          Olynk
        </Link>
      </header>

      <main className="mx-auto max-w-4xl px-4 pb-16 pt-4 sm:px-8 lg:pt-12">{children}</main>
    </div>
  );
}
