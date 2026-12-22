"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { BackIcon, ExternalIcon, FileCheckIcon, ImageIcon, MoreIcon, TrashIcon, UploadIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ActionState } from "@/app/panel/actions";
import {
  attachProductFile,
  createFileUpload,
  deleteProduct,
  removeProductCover,
  updateProduct,
  uploadCover,
} from "@/app/panel/product-actions";
import type { PanelProduct } from "@/lib/panel-data";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Field, StatusChip, StatusText } from "./section";

const idle: ActionState = { status: "idle", message: "", at: 0 };
const FORM_ID = "product-form";

const priceText = (cents: number) => (cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2));

/**
 * Orden de la pantalla: encabezado (estado y menú) → detalles → portada →
 * archivo → barra fija abajo con Guardar y Publicar. Eliminar vive en el menú
 * del encabezado, lejos de los botones de guardar.
 */
export function ProductEditor({ product, fileName }: { product: PanelProduct; fileName: string | null }) {
  const [state, action, pending] = useActionState(updateProduct, idle);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (state.status === "ok") setDirty(false);
  }, [state]);

  return (
    <div className="flex flex-col gap-6">
      <Header product={product} />

      <form
        id={FORM_ID}
        action={action}
        onInput={() => setDirty(true)}
        className="rounded-2xl bg-card"
      >
        <input type="hidden" name="id" value={product.id} />
        <SectionTitle title="Detalles" />
        <DetailsFields product={product} />
      </form>

      <CoverField product={product} />
      <FileField product={product} fileName={fileName} />

      <ActionBar product={product} hasFile={Boolean(fileName)} state={state} pending={pending} dirty={dirty} />
    </div>
  );
}

function SectionTitle({ title, text }: { title: string; text?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b px-5 py-3">
      <h2 className="text-sm font-semibold">{title}</h2>
      {text && <p className="text-xs text-muted-foreground">{text}</p>}
    </div>
  );
}

function Header({ product }: { product: PanelProduct }) {
  const [state, setState] = useState<ActionState>(idle);
  const [deleting, start] = useTransition();

  return (
    <div className="flex flex-col gap-2">
      <Link href="/panel/productos" className="-ml-1 flex h-9 w-fit items-center gap-2 rounded-lg px-1 text-[15px] font-medium text-muted-foreground transition-colors hover:text-foreground">
        <BackIcon size={18} aria-hidden /> Productos
      </Link>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <h1 className="truncate text-[26px] font-semibold leading-tight tracking-tight">{product.title}</h1>
          <StatusChip tone={product.active ? "success" : "neutral"}>
            {product.active ? "Publicado" : "Borrador"}
          </StatusChip>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {product.active && (
            <Button variant="ghost" size="sm" asChild>
              <Link href="/" target="_blank">
                Ver en mi página <ExternalIcon />
              </Link>
            </Button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Más opciones" disabled={deleting}>
                <MoreIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onSelect={() => {
                  if (window.confirm(`¿Eliminar "${product.title}"? Se borran su portada y su archivo. No se puede deshacer.`)) {
                    start(async () => setState(await deleteProduct(product.id)));
                  }
                }}
              >
                <TrashIcon /> Eliminar producto
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <StatusText key={state.at} status={state.status} message={state.message} />
    </div>
  );
}

function DetailsFields({ product }: { product: PanelProduct }) {
  const [description, setDescription] = useState(product.description);

  return (
    <>
      <Field label="Título" htmlFor="title">
        <Input id="title" name="title" defaultValue={product.title} maxLength={120} required />
      </Field>

      <Field label="Dirección" help="Parte final del link del producto. Solo minúsculas, números y guiones." htmlFor="slug">
        <div className="flex items-center rounded-lg bg-secondary focus-within:ring-2 focus-within:ring-ring/40">
          <span className="select-none pl-3.5 pr-1 font-mono text-xs text-muted-foreground">/p/</span>
          <input
            id="slug"
            name="slug"
            defaultValue={product.slug}
            maxLength={60}
            required
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            className="h-9 min-w-0 flex-1 bg-transparent px-3 font-mono text-sm outline-none"
          />
        </div>
      </Field>

      <Field label="Precio" help="Lo cobra Stripe. Siempre se lee de tu base, nunca del navegador." htmlFor="price">
        <div className="flex gap-2">
          <Input
            id="price"
            name="price"
            defaultValue={priceText(product.price_cents)}
            inputMode="decimal"
            required
            className="max-w-40 tabular-nums"
          />
          <select
            name="currency"
            aria-label="Moneda"
            defaultValue={product.currency}
            className="h-10 rounded-lg bg-secondary px-3 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="mxn">MXN</option>
            <option value="usd">USD</option>
            <option value="eur">EUR</option>
          </select>
        </div>
      </Field>

      <Field label="Descripción" help="Qué recibe y para quién es." htmlFor="description">
        <Textarea
          id="description"
          name="description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={2000}
          rows={5}
        />
        <p className="mt-1.5 text-right text-xs tabular-nums text-muted-foreground">{description.length}/2000</p>
      </Field>
    </>
  );
}

/** Barra fija abajo: el estado a la izquierda, las acciones a la derecha. */
function ActionBar({
  product,
  hasFile,
  state,
  pending,
  dirty,
}: {
  product: PanelProduct;
  hasFile: boolean;
  state: ActionState;
  pending: boolean;
  dirty: boolean;
}) {
  let hint: React.ReactNode;
  if (state.status !== "idle" && !dirty) {
    hint = <StatusText key={state.at} status={state.status} message={state.message} />;
  } else if (dirty) {
    hint = <p className="text-sm text-warning">Cambios sin guardar</p>;
  } else if (!product.active && !hasFile) {
    hint = <p className="text-sm text-muted-foreground">Sube el archivo para poder publicar.</p>;
  } else {
    hint = (
      <p className="text-sm text-muted-foreground">
        {product.active ? "Visible en tu página." : "Borrador: nadie lo ve todavía."}
      </p>
    );
  }

  return (
    <div className="sticky bottom-0 z-10 -mx-5 mt-2 border-t bg-background/85 px-5 py-3 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0" aria-live="polite">{hint}</div>
        <div className="flex shrink-0 items-center gap-2">
          {product.active ? (
            <>
              <Button type="submit" form={FORM_ID} name="intent" value="unpublish" variant="ghost" disabled={pending}>
                Ocultar
              </Button>
              <Button type="submit" form={FORM_ID} name="intent" value="save" disabled={pending || !dirty}>
                {pending ? "Guardando…" : "Guardar cambios"}
              </Button>
            </>
          ) : (
            <>
              <Button type="submit" form={FORM_ID} name="intent" value="save" variant="outline" disabled={pending || !dirty}>
                Guardar borrador
              </Button>
              <Button
                type="submit"
                form={FORM_ID}
                name="intent"
                value="publish"
                disabled={pending || !hasFile}
                title={hasFile ? undefined : "Sube el archivo primero"}
              >
                {pending ? "Guardando…" : "Publicar"}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function CoverField({ product }: { product: PanelProduct }) {
  const [state, action, pending] = useActionState(uploadCover, idle);
  const [removeState, setRemoveState] = useState<ActionState>(idle);
  const [removing, startRemove] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const shown = removeState.at > state.at ? removeState : state;

  return (
    <form ref={formRef} action={action} className="rounded-2xl bg-card">
      <input type="hidden" name="id" value={product.id} />
      <SectionTitle title="Portada" text="Se guarda al subirla" />
      <Field label="Imagen" help="Horizontal 16:9. JPG, PNG o WebP, máximo 2 MB." htmlFor="cover">
        <div className="flex flex-col gap-3">
          {product.cover_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.cover_url} alt="" className="aspect-[16/9] w-full max-w-sm rounded-lg object-cover" />
          ) : (
            <div className="flex aspect-[16/9] w-full max-w-sm items-center justify-center rounded-xl border-2 border-dashed border-foreground/10">
              <ImageIcon className="size-5 text-muted-foreground" />
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="cover"
              className={cn(
                "inline-flex h-10 cursor-pointer items-center rounded-lg bg-secondary px-5 text-[15px] font-medium transition-[background-color,transform] duration-150 hover:bg-accent active:scale-[0.97] focus-within:ring-2 focus-within:ring-ring",
                pending && "pointer-events-none opacity-60",
              )}
            >
              {pending ? "Subiendo…" : product.cover_url ? "Cambiar portada" : "Subir portada"}
              <input
                id="cover"
                name="cover"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={pending}
                onChange={() => formRef.current?.requestSubmit()}
              />
            </label>
            {product.cover_url && (
              <Button
                type="button"
                variant="ghost"
                disabled={removing}
                onClick={() => startRemove(async () => setRemoveState(await removeProductCover(product.id)))}
              >
                Quitar
              </Button>
            )}
            <StatusText key={shown.at} status={shown.status} message={shown.message} />
          </div>
        </div>
      </Field>
    </form>
  );
}

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function FileField({ product, fileName }: { product: PanelProduct; fileName: string | null }) {
  const [state, setState] = useState<ActionState>(idle);
  const [uploading, setUploading] = useState<string | null>(null);
  const [, startRefresh] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    setUploading(`Subiendo ${file.name} (${formatBytes(file.size)})…`);
    setState(idle);
    try {
      const ticket = await createFileUpload(product.id, file.name, file.size);
      if (!ticket.ok) {
        setState({ status: "error", message: ticket.message, at: Date.now() });
        return;
      }
      // Va directo del navegador a Supabase con un permiso de un solo uso.
      const { error } = await createClient()
        .storage.from("files")
        .uploadToSignedUrl(ticket.path, ticket.token, file, { contentType: file.type || "application/octet-stream" });
      if (error) {
        const tooBig = /size|large|payload/i.test(error.message);
        setState({
          status: "error",
          message: tooBig
            ? "Supabase rechazó el archivo por tamaño. En el plan gratis el límite es 50 MB."
            : "No se pudo subir el archivo. Intenta de nuevo.",
          at: Date.now(),
        });
        return;
      }
      const result = await attachProductFile(product.id, ticket.path);
      startRefresh(() => setState(result));
    } finally {
      setUploading(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="rounded-2xl bg-card">
      <SectionTitle title="Archivo" text="Se guarda al subirlo" />
      <Field
        label="Lo que recibe quien compra"
        help="Se guarda privado: solo se descarga con un link que expira."
        htmlFor="file"
      >
        <div className="flex flex-col gap-3">
          {fileName ? (
            <div className="flex items-center gap-2 rounded-xl bg-secondary px-3.5 py-2.5">
              <FileCheckIcon className="size-4 shrink-0 text-success" />
              <span className="truncate font-mono text-xs">{fileName}</span>
            </div>
          ) : (
            <p className="text-sm text-warning">Todavía no hay archivo.</p>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="file"
              className={cn(
                "inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border px-4 text-sm font-medium transition-colors hover:bg-accent focus-within:ring-1 focus-within:ring-ring",
                uploading && "pointer-events-none opacity-60",
              )}
            >
              <UploadIcon className="size-4" />
              {fileName ? "Reemplazar archivo" : "Subir archivo"}
              <input
                ref={inputRef}
                id="file"
                type="file"
                className="sr-only"
                disabled={Boolean(uploading)}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void upload(file);
                }}
              />
            </label>
            {uploading ? (
              <p role="status" className="text-sm text-muted-foreground">{uploading}</p>
            ) : (
              <StatusText key={state.at} status={state.status} message={state.message} />
            )}
          </div>
          <p className="text-[12px] text-muted-foreground">
            Hasta 50 MB en el plan gratis de Supabase (más en el plan Pro).
          </p>
        </div>
      </Field>
    </div>
  );
}
