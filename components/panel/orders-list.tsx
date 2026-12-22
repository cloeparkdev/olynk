"use client";

import { useState, useSyncExternalStore, useTransition } from "react";
import { MoreIcon, RefundIcon, SendIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ActionState } from "@/app/panel/actions";
import { refundOrder, resendDownload } from "@/app/panel/order-actions";
import type { PanelOrder } from "@/lib/panel-data";
import { cn, formatPrice } from "@/lib/utils";
import { StatusChip, StatusText } from "./section";

const idle: ActionState = { status: "idle", message: "", at: 0 };

const dateFormat = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const noop = () => () => {};

/** Fecha en la zona horaria de quien mira (el servidor está en UTC). */
function LocalDate({ iso }: { iso: string }) {
  const isClient = useSyncExternalStore(noop, () => true, () => false);
  return <time dateTime={iso}>{isClient ? dateFormat.format(new Date(iso)) : iso.slice(0, 10)}</time>;
}

const statusChip: Record<PanelOrder["status"], { tone: "success" | "neutral" | "warning"; label: string }> = {
  paid: { tone: "success", label: "Pagado" },
  pending: { tone: "warning", label: "Pendiente" },
  refunded: { tone: "neutral", label: "Reembolsado" },
};

export function OrdersList({ orders }: { orders: PanelOrder[] }) {
  const [state, setState] = useState<ActionState>(idle);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [, start] = useTransition();

  const run = (id: string, task: () => Promise<ActionState>) => {
    setBusyId(id);
    start(async () => {
      setState(await task());
      setBusyId(null);
    });
  };

  // Ingresos netos por moneda (pagados, sin reembolsos).
  const totals = new Map<string, number>();
  for (const order of orders) {
    if (order.status === "paid") totals.set(order.currency, (totals.get(order.currency) ?? 0) + order.amount_cents);
  }
  const paid = orders.filter((order) => order.status === "paid").length;
  const refunded = orders.filter((order) => order.status === "refunded").length;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Ingresos">
          {totals.size === 0
            ? "—"
            : [...totals].map(([currency, cents]) => <span key={currency} className="block">{formatPrice(cents, currency)}</span>)}
        </Stat>
        <Stat label="Ventas">{paid}</Stat>
        <Stat label="Reembolsos">{refunded}</Stat>
      </div>

      <section aria-labelledby="pedidos" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 id="pedidos" className="text-sm font-medium">
            Pedidos <span className="text-muted-foreground">({orders.length})</span>
          </h2>
          <StatusText key={state.at} status={state.status} message={state.message} />
        </div>

        {orders.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-foreground/10 px-5 py-10 text-center">
            <p className="text-sm font-medium">Todavía no hay ventas</p>
            <p className="mt-1 text-sm text-muted-foreground">Cuando alguien compre, aparece aquí al instante.</p>
          </div>
        ) : (
          <ul className="divide-y divide-border rounded-2xl bg-card">
            {orders.map((order) => {
              const chip = statusChip[order.status];
              return (
                <li
                  key={order.id}
                  className={cn("flex items-center gap-3 px-4 py-3", busyId === order.id && "opacity-60")}
                  aria-busy={busyId === order.id}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{order.product_title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {order.email} · <LocalDate iso={order.paid_at ?? order.created_at} />
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 tabular-nums text-sm font-semibold",
                      order.status === "refunded" && "text-muted-foreground line-through",
                    )}
                  >
                    {formatPrice(order.amount_cents, order.currency)}
                  </span>
                  <span className="hidden w-28 justify-end sm:flex">
                    <StatusChip tone={chip.tone}>{chip.label}</StatusChip>
                  </span>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Opciones del pedido de ${order.email}`}
                        disabled={order.status !== "paid" || busyId === order.id}
                      >
                        <MoreIcon />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onSelect={() => run(order.id, () => resendDownload(order.id))}>
                        <SendIcon /> Reenviar link de descarga
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onSelect={() => {
                          const amount = formatPrice(order.amount_cents, order.currency);
                          if (window.confirm(`¿Reembolsar ${amount} a ${order.email}? Su link de descarga deja de funcionar.`)) {
                            run(order.id, () => refundOrder(order.id));
                          }
                        }}
                      >
                        <RefundIcon /> Reembolsar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 tabular-nums text-xl font-semibold">{children}</p>
    </div>
  );
}
