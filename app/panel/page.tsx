import Link from "next/link";
import { PageHeader } from "@/components/panel/section";

export const metadata = { title: "Panel · Olynk" };

const sections = [
  { title: "Perfil", text: "Nombre, foto, bio y redes.", href: "/panel/perfil" },
  { title: "Links", text: "Agrega, ordena y oculta tus links.", href: "/panel/links" },
  { title: "Productos", text: "Precio, portada y archivo privado.", href: "/panel/productos" },
  { title: "Pedidos", text: "Quién compró y en qué estado va.", href: "/panel/pedidos" },
  { title: "Stripe", text: "Conecta el webhook en un clic y revisa tu configuración.", href: "/panel/stripe" },
];

export default function PanelPage() {
  return (
    <>
      <PageHeader title="Inicio" text="Todo lo que ve tu público se edita aquí." />
      <ul className="grid gap-3 sm:grid-cols-2">
        {sections.map((section) => (
          <li key={section.title}>
            {section.href ? (
              <Link
                href={section.href}
                className="block h-full rounded-xl border bg-card p-5 transition-colors hover:border-foreground/25 hover:bg-accent"
              >
                <p className="text-sm font-medium">{section.title} →</p>
                <p className="mt-1 text-sm text-muted-foreground">{section.text}</p>
              </Link>
            ) : (
              <div className="h-full rounded-xl border border-dashed p-5">
                <p className="text-sm font-medium text-muted-foreground">{section.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{section.text}</p>
                <p className="mt-3 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  Próximamente
                </p>
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
