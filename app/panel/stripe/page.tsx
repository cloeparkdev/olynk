import { Suspense } from "react";
import { PageHeader } from "@/components/panel/section";
import { ListSkeleton } from "@/components/panel/skeletons";
import { StripeSetup, type SetupCheck } from "@/components/panel/stripe-setup";
import { requireOwner } from "@/lib/auth";
import { contactEmail, hasStripe, isTestMode } from "@/lib/env";
import { webhookStatus, webhookUrl } from "@/lib/stripe-webhook";

export const metadata = { title: "Stripe · Olynk" };

async function Content() {
  await requireOwner();
  const key = process.env.STRIPE_SECRET_KEY ?? "";
  const mode = key.startsWith("sk_live_") ? "live" : key.startsWith("sk_test_") ? "test" : null;
  const url = webhookUrl();
  const status = hasStripe ? await webhookStatus() : ({ state: "missing" } as const);

  const checks: SetupCheck[] = [
    hasStripe
      ? {
          title: "Llave de Stripe",
          state: mode === "live" ? "ok" : "warning",
          detail:
            mode === "live"
              ? "Cobros reales activos."
              : "Modo prueba: usa la tarjeta 4242 4242 4242 4242. Cambia a la llave sk_live_ para cobrar de verdad.",
        }
      : {
          title: "Llave de Stripe",
          state: "missing",
          detail: "Agrega STRIPE_SECRET_KEY en las variables de entorno de Vercel y vuelve a desplegar.",
        },
    status.state === "ok"
      ? {
          title: "Webhook",
          state: status.enabled && status.matchesSite ? "ok" : "warning",
          detail: !status.enabled
            ? "Stripe desactivó el webhook (falló muchas veces). Vuelve a conectar."
            : status.matchesSite
              ? `Conectado a ${status.url}`
              : `Apunta a ${status.url}, pero tu sitio es ${url}. Vuelve a conectar.`,
        }
      : status.state === "env"
        ? { title: "Webhook", state: "ok", detail: "Configurado a mano con STRIPE_WEBHOOK_SECRET." }
        : status.state === "error"
          ? { title: "Webhook", state: "warning", detail: status.message }
          : { title: "Webhook", state: "missing", detail: "Sin conectar: los pagos no se entregarían." },
    process.env.RESEND_API_KEY
      ? (process.env.EMAIL_FROM ?? "").includes("resend.dev") || !process.env.EMAIL_FROM
        ? {
            title: "Correo de descargas",
            state: "warning",
            detail: "Usas el remitente de prueba de Resend: solo te llegan correos a ti. Verifica un dominio y cambia EMAIL_FROM.",
          }
        : {
            title: "Correo de descargas",
            state: "ok",
            detail: [
              `Se envía desde ${process.env.EMAIL_FROM}.`,
              contactEmail() ? `Las respuestas llegan a ${contactEmail()}.` : "Agrega CONTACT_EMAIL para que puedan responderte.",
              isTestMode ? "En modo prueba solo se envía al dueño." : "",
            ].filter(Boolean).join(" "),
          }
      : {
          title: "Correo de descargas",
          state: "missing",
          detail: "Agrega RESEND_API_KEY. Sin correo, el comprador solo puede descargar desde la página de gracias.",
        },
  ];

  return (
    <StripeSetup
      checks={checks}
      mode={mode}
      url={url}
      webhookConnected={status.state === "ok" || status.state === "env"}
      canConnect={hasStripe}
    />
  );
}

export default function Page() {
  return (
    <>
      <PageHeader title="Stripe" text="Cobros, avisos de pago y correo de descargas." />
      <Suspense fallback={<ListSkeleton />}>
        <Content />
      </Suspense>
    </>
  );
}
