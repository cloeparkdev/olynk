"use client";

import { useState, useTransition } from "react";
import { CircleAlert, CircleCheck, CircleDashed } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ActionState } from "@/app/panel/actions";
import { connectWebhook } from "@/app/panel/stripe-actions";
import { cn } from "@/lib/utils";
import { StatusChip, StatusText } from "./section";

const idle: ActionState = { status: "idle", message: "", at: 0 };

export type SetupCheck = {
  title: string;
  state: "ok" | "warning" | "missing";
  detail: string;
};

export function StripeSetup({
  checks,
  mode,
  webhookConnected,
  canConnect,
  url,
}: {
  checks: SetupCheck[];
  mode: "test" | "live" | null;
  webhookConnected: boolean;
  canConnect: boolean;
  url: string;
}) {
  const [state, setState] = useState<ActionState>(idle);
  const [pending, start] = useTransition();

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-xl border bg-card">
        <div className="flex items-center justify-between gap-3 border-b px-5 py-3">
          <h2 className="text-sm font-semibold">Estado</h2>
          {mode && (
            <StatusChip tone={mode === "live" ? "success" : "warning"}>
              {mode === "live" ? "Modo real" : "Modo prueba"}
            </StatusChip>
          )}
        </div>
        <ul className="divide-y">
          {checks.map((check) => {
            const Icon = check.state === "ok" ? CircleCheck : check.state === "warning" ? CircleAlert : CircleDashed;
            return (
              <li key={check.title} className="flex items-start gap-3 px-5 py-4">
                <Icon
                  aria-hidden
                  className={cn(
                    "mt-0.5 size-4 shrink-0",
                    check.state === "ok" && "text-success",
                    check.state === "warning" && "text-warning",
                    check.state === "missing" && "text-muted-foreground",
                  )}
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium">{check.title}</p>
                  <p className="break-words text-[13px] leading-relaxed text-muted-foreground">{check.detail}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="flex flex-col gap-4 rounded-xl border bg-card p-5">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-semibold">{webhookConnected ? "Webhook conectado" : "Conectar webhook en un clic"}</p>
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            Olynk le pide a Stripe que avise a <span className="font-mono text-foreground">{url}</span> cuando
            alguien pague o reciba un reembolso, y guarda el secreto cifrado. Si ya existe un webhook con esa misma
            dirección, se reemplaza.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant={webhookConnected ? "outline" : "default"}
            disabled={!canConnect || pending}
            onClick={() => start(async () => setState(await connectWebhook()))}
          >
            {pending ? "Conectando…" : webhookConnected ? "Volver a conectar" : "Conectar webhook"}
          </Button>
          <StatusText key={state.at} status={state.status} message={state.message} />
        </div>
      </div>
    </div>
  );
}
