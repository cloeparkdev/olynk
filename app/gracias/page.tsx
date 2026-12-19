import Link from "next/link";
import { CircleCheck } from "lucide-react";

export const metadata = { title: "Gracias por tu compra" };

/** Stripe regresa aquí después de pagar. El link llega por correo desde el webhook. */
export default function Page() {
  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <div className="flex w-full max-w-sm flex-col items-center gap-4 text-center">
        <CircleCheck className="size-10 text-success" aria-hidden />
        <h1 className="text-xl font-semibold tracking-tight">¡Gracias por tu compra!</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Te enviamos el link de descarga al correo que usaste al pagar. Si no llega en unos minutos, revisa
          spam o promociones.
        </p>
        <Link href="/" className="text-sm font-medium underline underline-offset-4">
          Volver a la página
        </Link>
      </div>
    </main>
  );
}
