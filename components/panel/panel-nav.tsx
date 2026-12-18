"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const items = [
  { href: "/panel", label: "Inicio" },
  { href: "/panel/perfil", label: "Perfil" },
  { href: "/panel/links", label: "Links" },
  { href: null, label: "Productos" },
  { href: null, label: "Pedidos" },
  { href: null, label: "Stripe" },
];

export function PanelNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Panel" className="-mb-px flex gap-1 overflow-x-auto">
      {items.map((item) =>
        item.href ? (
          <Link
            key={item.label}
            href={item.href}
            aria-current={pathname === item.href ? "page" : undefined}
            className={cn(
              "whitespace-nowrap border-b-2 px-3 py-3 text-sm transition-colors",
              pathname === item.href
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
