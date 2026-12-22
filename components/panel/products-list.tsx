"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import { ArrowDownIcon, ArrowUpIcon, FileCheckIcon, FileMissingIcon, ImageIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ActionState } from "@/app/panel/actions";
import { createProduct, moveProduct } from "@/app/panel/product-actions";
import type { PanelProduct } from "@/lib/panel-data";
import { cn, formatPrice } from "@/lib/utils";
import { StatusChip, StatusText } from "./section";

const idle: ActionState = { status: "idle", message: "", at: 0 };

export function ProductsList({ products }: { products: PanelProduct[] }) {
  const [rowState, setRowState] = useState<ActionState>(idle);
  const [busy, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-6">
      <NewProductForm />

      <section aria-labelledby="mis-productos" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 id="mis-productos" className="text-sm font-medium">
            Tus productos <span className="text-muted-foreground">({products.length})</span>
          </h2>
          <StatusText key={rowState.at} status={rowState.status} message={rowState.message} />
        </div>

        {products.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-foreground/10 px-5 py-10 text-center">
            <p className="text-sm font-medium">Todavía no tienes productos</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Crea el primero arriba: una guía, plantilla, preset o curso en video.
            </p>
          </div>
        ) : (
          <ul className={cn("flex flex-col gap-2", busy && "opacity-70")} aria-busy={busy}>
            {products.map((product, index) => (
              <li key={product.id} className="flex items-center gap-3 rounded-2xl bg-card p-2 pr-2">
                {product.cover_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={product.cover_url} alt="" className="h-12 w-20 shrink-0 rounded-md object-cover" />
                ) : (
                  <div className="flex h-12 w-20 shrink-0 items-center justify-center rounded-md bg-muted">
                    <ImageIcon className="size-4 text-muted-foreground" />
                  </div>
                )}

                <Link href={`/panel/productos/${product.id}`} className="min-w-0 flex-1 rounded-md py-1 hover:underline">
                  <p className="truncate text-sm font-medium">{product.title}</p>
                  <p className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="tabular-nums">{formatPrice(product.price_cents, product.currency)}</span>
                    <span aria-hidden>·</span>
                    {product.file_path ? (
                      <span className="inline-flex items-center gap-1"><FileCheckIcon className="size-3" /> archivo listo</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-warning"><FileMissingIcon className="size-3" /> sin archivo</span>
                    )}
                  </p>
                </Link>

                <span className="hidden sm:inline-flex">
                  <StatusChip tone={product.active ? "success" : "neutral"}>
                    {product.active ? "Publicado" : "Borrador"}
                  </StatusChip>
                </span>

                <div className="flex shrink-0 items-center">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Subir"
                    disabled={index === 0 || busy}
                    onClick={() => startTransition(async () => setRowState(await moveProduct(product.id, "up")))}
                  >
                    <ArrowUpIcon />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Bajar"
                    disabled={index === products.length - 1 || busy}
                    onClick={() => startTransition(async () => setRowState(await moveProduct(product.id, "down")))}
                  >
                    <ArrowDownIcon />
                  </Button>
                  <Button variant="outline" size="sm" asChild className="ml-1">
                    <Link href={`/panel/productos/${product.id}`}>Editar</Link>
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function NewProductForm() {
  const [state, action, pending] = useActionState(createProduct, idle);

  return (
    <form action={action} className="flex flex-col gap-3 rounded-2xl bg-card p-5">
      <div>
        <p className="text-sm font-medium">Nuevo producto</p>
        <p className="text-[13px] text-muted-foreground">
          Se crea como borrador. Después le subes portada y archivo, y lo publicas.
        </p>
      </div>
      <div className="grid gap-2 sm:grid-cols-[1fr_140px_100px_auto]">
        <Input name="title" aria-label="Título" placeholder="Título, ej. Guía de precios" maxLength={120} required />
        <Input name="price" aria-label="Precio" placeholder="149" inputMode="decimal" required />
        <select
          name="currency"
          aria-label="Moneda"
          defaultValue="mxn"
          className="h-10 rounded-lg bg-secondary px-3 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="mxn">MXN</option>
          <option value="usd">USD</option>
          <option value="eur">EUR</option>
        </select>
        <Button type="submit" disabled={pending}>
          {pending ? "Creando…" : "Crear"}
        </Button>
      </div>
      <StatusText key={state.at} status={state.status} message={state.message} />
    </form>
  );
}
