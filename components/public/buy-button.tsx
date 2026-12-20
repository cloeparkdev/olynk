import { cn } from "@/lib/utils";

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
}: {
  slug: string;
  enabled: boolean;
  label?: string;
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <form action={`/comprar/${slug}`} method="post" className={className}>
      <button
        type="submit"
        data-ripple="light"
        disabled={!enabled}
        title={enabled ? undefined : "Los pagos aún no están activos"}
        className={cn(
          size === "sm" ? "h-9 px-4 text-[13px]" : "h-11 px-5 text-sm",
          "inline-flex w-full items-center justify-center rounded-full bg-brand font-bold text-brand-foreground transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[0.97]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:cursor-not-allowed disabled:opacity-60",
        )}
      >
        {label}
      </button>
    </form>
  );
}
