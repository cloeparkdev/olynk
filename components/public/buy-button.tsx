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
}: {
  slug: string;
  enabled: boolean;
  label?: string;
  className?: string;
}) {
  return (
    <form action={`/comprar/${slug}`} method="post" className={className}>
      <button
        type="submit"
        disabled={!enabled}
        title={enabled ? undefined : "Los pagos aún no están activos"}
        className={cn(
          "inline-flex h-10 w-full items-center justify-center rounded-md bg-brand px-5 text-sm font-semibold text-brand-foreground transition-opacity hover:opacity-90",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:cursor-not-allowed disabled:opacity-60",
        )}
      >
        {label}
      </button>
    </form>
  );
}
