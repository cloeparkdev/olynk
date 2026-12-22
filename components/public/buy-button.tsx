import { cn } from "@/lib/utils";

/** Compartidos con el botón "Descargar" para que no brinquen al cambiar. */
export const buySizes = {
  sm: "h-11 rounded-lg px-4 text-[15px]",
  md: "h-[50px] rounded-lg px-5 text-[17px]",
  lg: "h-14 rounded-xl px-6 text-lg",
} as const;

/**
 * Formulario simple (sin JavaScript): manda la dirección del producto a
 * /comprar/<slug>, que crea el pago en Stripe y redirige al checkout.
 */
export function BuyButton({
  slug,
  enabled,
  label = "Comprar",
  className,
  size = "md",
  tone = "brand",
}: {
  slug: string;
  enabled: boolean;
  label?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  /** brand: acción principal de la vista. soft: opciones secundarias, no compiten con ella. */
  tone?: "brand" | "soft";
}) {
  return (
    <form action={`/comprar/${slug}`} method="post" className={className}>
      <button
        type="submit"
        data-ripple={tone === "brand" ? "light" : ""}
        disabled={!enabled}
        title={enabled ? undefined : "Los pagos aún no están activos"}
        className={cn(
          buySizes[size],
          tone === "brand" ? "bg-brand text-brand-foreground hover:opacity-90" : "bg-secondary text-foreground hover:bg-accent",
          "inline-flex w-full items-center justify-center font-medium transition-[opacity,background-color,transform] duration-150 active:scale-[0.97]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:cursor-not-allowed disabled:opacity-60",
        )}
      >
        {label}
      </button>
    </form>
  );
}
