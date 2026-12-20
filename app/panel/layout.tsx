import Link from "next/link";
import { Suspense } from "react";
import { LogoutButton } from "@/components/logout-button";
import { PanelNav, PanelNavLinks } from "@/components/panel/panel-nav";
import { OwnerBarSkeleton } from "@/components/panel/skeletons";
import { requireOwner } from "@/lib/auth";

/** Lee la sesión (cookies), así que va dentro de Suspense. */
async function OwnerBar() {
  const owner = await requireOwner();
  return (
    <div className="flex items-center gap-2">
      <span className="hidden text-xs text-muted-foreground sm:inline">{owner.email}</span>
      <LogoutButton />
    </div>
  );
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-svh">
      <header className="border-b">
        <div className="mx-auto max-w-3xl px-5">
          <div className="flex h-14 items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold">Olynk</span>
              <Link
                href="/"
                target="_blank"
                className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                ver mi página ↗
              </Link>
            </div>
            <Suspense fallback={<OwnerBarSkeleton />}>
              <OwnerBar />
            </Suspense>
          </div>
          <Suspense fallback={<PanelNavLinks pathname={null} />}>
            <PanelNav />
          </Suspense>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-10">{children}</main>
    </div>
  );
}
