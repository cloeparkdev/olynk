import { AccentScope } from "@/components/public/accent-scope";
import Link from "next/link";
import { Suspense } from "react";
import { DoneIcon, DownloadIcon, MailIcon } from "@/components/icons";
import { Skeleton } from "@/components/ui/skeleton";
import { emailBlockedReason, isCheckoutSessionId, paidOrderForSession, RECEIPT_HOURS } from "@/lib/fulfillment";
import { isTestMode } from "@/lib/env";
import { getStripe } from "@/lib/stripe";
import { RememberPurchase } from "./remember-purchase";

export const metadata = { title: "Gracias por tu compra" };

/** "ana.torres@gmail.com" → "an•••@gmail.com" */
function maskEmail(email: string) {
  const [user = "", domain = ""] = email.split("@");
  return `${user.slice(0, 2)}•••@${domain}`;
}

async function Receipt({ sessionId }: { sessionId: string | undefined }) {
  let order = null;
  if (sessionId && isCheckoutSessionId(sessionId)) {
    try {
      order = await paidOrderForSession(sessionId, getStripe);
    } catch (error) {
      console.error("[gracias]", error instanceof Error ? error.message : error);
    }
  }

  if (!order || !sessionId) {
    return (
      <p className="text-sm leading-relaxed text-muted-foreground">
        Estamos confirmando tu pago. En cuanto se confirme te llega el link de descarga por correo. Si pagaste
        en efectivo (OXXO), llega cuando se acredite.
      </p>
    );
  }

  const product = order.products as unknown as { title: string; slug: string } | null;
  return (
    <div className="flex w-full flex-col gap-4">
      {product?.slug && order.paid_at && (
        <RememberPurchase slug={product.slug} session={sessionId} paidAt={order.paid_at} />
      )}
      <div className="rounded-2xl bg-card p-4 text-left">
        <p className="text-xs text-muted-foreground">Compraste</p>
        <p className="font-medium">{product?.title ?? "Tu producto"}</p>
      </div>
      <a
        href={`/descargar/compra/${sessionId}`}
        className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 text-lg font-medium text-brand-foreground transition-opacity hover:opacity-90"
      >
        <DownloadIcon className="size-4" aria-hidden /> Descargar ahora
      </a>
      <p className="flex items-start gap-2 text-left text-[13px] leading-relaxed text-muted-foreground">
        <MailIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        {emailBlockedReason(order.email)
          ? `${isTestMode ? "Es una compra de prueba: no se cobró nada y no enviamos correo. " : ""}Descarga aquí: este botón funciona ${RECEIPT_HOURS} horas.`
          : `También te enviamos el link a ${maskEmail(order.email)}. Este botón funciona ${RECEIPT_HOURS} horas; el del correo, 7 días.`}
      </p>
    </div>
  );
}

export default function Page({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  return (
    <AccentScope>
      <main className="flex min-h-svh items-center justify-center p-6">
        <div className="flex w-full max-w-sm flex-col items-center gap-4 text-center">
          <DoneIcon className="size-10 text-success" aria-hidden />
          <h1 className="text-xl font-semibold tracking-tight">¡Gracias por tu compra!</h1>
          <Suspense
            fallback={
              <div className="flex w-full flex-col gap-3" role="status" aria-label="Confirmando pago">
                <Skeleton className="h-16 w-full rounded-xl" />
                <Skeleton className="h-11 w-full" />
              </div>
            }
          >
            {searchParams.then(({ session_id }) => (
              <Receipt sessionId={session_id} />
            ))}
          </Suspense>
          <Link href="/" className="text-sm font-medium underline underline-offset-4">
            Volver a la página
          </Link>
        </div>
      </main>
    </AccentScope>
  );
}
