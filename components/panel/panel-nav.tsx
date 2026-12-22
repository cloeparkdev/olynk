"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HomeActiveIcon,
  HomeIcon,
  LinkActiveIcon,
  LinkIcon,
  OrdersActiveIcon,
  OrdersIcon,
  PaymentsActiveIcon,
  PaymentsIcon,
  ProductsActiveIcon,
  ProductsIcon,
  ProfileActiveIcon,
  ProfileIcon,
} from "@/components/icons";
import { cn } from "@/lib/utils";

const groups = [
  { title: null, items: [{ href: "/panel", label: "Inicio", Icon: HomeIcon, ActiveIcon: HomeActiveIcon }] },
  {
    title: "Tu página",
    items: [
      { href: "/panel/perfil", label: "Perfil", Icon: ProfileIcon, ActiveIcon: ProfileActiveIcon },
      { href: "/panel/links", label: "Links", Icon: LinkIcon, ActiveIcon: LinkActiveIcon },
      { href: "/panel/productos", label: "Productos", Icon: ProductsIcon, ActiveIcon: ProductsActiveIcon },
    ],
  },
  {
    title: "Ventas",
    items: [
      { href: "/panel/pedidos", label: "Pedidos", Icon: OrdersIcon, ActiveIcon: OrdersActiveIcon },
      { href: "/panel/stripe", label: "Stripe", Icon: PaymentsIcon, ActiveIcon: PaymentsActiveIcon },
    ],
  },
];

/** Lee la URL actual; en rutas dinámicas va dentro de Suspense (ver layout). */
export function PanelNav() {
  return <PanelNavLinks pathname={usePathname()} />;
}

/** Sin pathname no marca ninguna sección: sirve como respaldo mientras carga. */
export function PanelNavLinks({ pathname }: { pathname: string | null }) {
  const isActive = (href: string) =>
    pathname !== null &&
    (href === "/panel" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <nav aria-label="Panel" className="flex flex-col gap-4">
      {groups.map((group) => (
        <div key={group.title ?? "inicio"} className="flex flex-col gap-1">
          {group.title && <p className="px-3 pb-1 text-[13px] font-medium text-muted-foreground">{group.title}</p>}
          {group.items.map(({ href, label, Icon, ActiveIcon }) => {
            const active = isActive(href);
            const ItemIcon = active ? ActiveIcon : Icon;
            return (
              <Link
                key={href}
                href={href}
                data-ripple
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center gap-3 rounded-lg px-3 text-[15px] lg:h-10 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                )}
              >
                <ItemIcon size={20} className="shrink-0" aria-hidden />
                {label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
