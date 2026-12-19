"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const items = [
  { href: "/panel", label: "Inicio" },
  { href: "/panel/perfil", label: "Perfil" },
  { href: "/panel/links", label: "Links" },
  { href: "/panel/productos", label: "Productos" },
  { href: "/panel/pedidos", label: "Pedidos" },
  { href: "/panel/stripe", label: "Stripe" },
];

/** Lee la URL actual; en rutas dinámicas va dentro de Suspense (ver layout). */
export function PanelNav() {
  return <PanelNavLinks pathname={usePathname()} />;
}

/** Sin pathname no marca ninguna pestaña: sirve como respaldo mientras carga. */
export function PanelNavLinks({ pathname }: { pathname: string | null }) {
  const isActive = (href: string) =>
    pathname !== null &&
    (href === "/panel" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <nav aria-label="Panel" className="-mb-px flex gap-1 overflow-x-auto">
      {items.map((item) =>
        item.href ? (
          <Link
            key={item.label}
            href={item.href}
            aria-current={isActive(item.href) ? "page" : undefined}
            className={cn(
              "whitespace-nowrap border-b-2 px-3 py-3 text-sm transition-colors",
              isActive(item.href)
                ? "border-foreground font-medium text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {item.label}
          </Link>
        ) : (
          <span
            key={item.label}
            title="Próximamente"
            className="cursor-not-allowed whitespace-nowrap border-b-2 border-transparent px-3 py-3 text-sm text-muted-foreground/70"
          >
            {item.label}
          </span>
        ),
      )}
    </nav>
  );
}
