import Link from "next/link";
import {
  ChevronRightIcon,
  ExternalIcon,
  LinkIcon,
  OrdersIcon,
  PaymentsIcon,
  ProductsIcon,
  ProfileIcon,
} from "@/components/icons";
import { PageHeader } from "@/components/panel/section";

export const metadata = { title: "Panel · Olynk" };

const groups = [
  {
    title: "Tu página",
    items: [
      { title: "Perfil", text: "Portada, foto, bio, redes y color.", href: "/panel/perfil", Icon: ProfileIcon },
      { title: "Links", text: "Agrega, ordena y oculta tus links.", href: "/panel/links", Icon: LinkIcon },
      { title: "Productos", text: "Precio, portada y archivo privado.", href: "/panel/productos", Icon: ProductsIcon },
    ],
  },
  {
    title: "Ventas",
    items: [
      { title: "Pedidos", text: "Quién compró, cuánto y reembolsos.", href: "/panel/pedidos", Icon: OrdersIcon },
      { title: "Stripe", text: "Pagos, webhook y correo de descargas.", href: "/panel/stripe", Icon: PaymentsIcon },
    ],
  },
];

export default function PanelPage() {
  return (
    <>
      <PageHeader title="Inicio" text="Todo lo que ve tu público se edita aquí." />
      <div className="flex flex-col gap-7">
        {groups.map((group) => (
          <section key={group.title} className="flex flex-col gap-2.5">
            <h2 className="px-1 text-sm font-bold">{group.title}</h2>
            <ul className="overflow-hidden rounded-2xl bg-card">
              {group.items.map(({ title, text, href, Icon }) => (
                <li key={href} className="border-b border-border last:border-b-0">
                  <Link
                    href={href}
                    data-ripple
                    className="group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-secondary focus-visible:bg-secondary focus-visible:outline-none sm:px-5"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground transition-colors group-hover:bg-accent">
                      <Icon size={20} aria-hidden />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="text-[15px] font-bold">{title}</span>
                      <span className="truncate text-[13px] text-muted-foreground">{text}</span>
                    </span>
                    <ChevronRightIcon
                      size={18}
                      className="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <a
          href="/"
          target="_blank"
          data-ripple
          className="group flex items-center justify-center gap-2 rounded-2xl bg-card px-5 py-3.5 text-sm font-bold transition-colors hover:bg-secondary"
        >
          Ver mi página
          <ExternalIcon size={16} className="text-muted-foreground group-hover:text-foreground" aria-hidden />
        </a>
      </div>
    </>
  );
}
