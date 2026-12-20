"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { ArrowDownIcon, ArrowUpIcon, EditIcon, EyeIcon, HiddenIcon, TrashIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  createLink,
  deleteLink,
  moveLink,
  setLinkActive,
  updateLink,
  type ActionState,
} from "@/app/panel/actions";
import type { PanelLink } from "@/lib/panel-data";
import { cn } from "@/lib/utils";
import { StatusChip, StatusText } from "./section";

const idle: ActionState = { status: "idle", message: "", at: 0 };

export function LinksManager({ links }: { links: PanelLink[] }) {
  const [rowState, setRowState] = useState<ActionState>(idle);
  const [busy, startTransition] = useTransition();

  /** Ejecuta una acción de fila (ocultar, mover, borrar) y muestra su resultado. */
  const run = (task: () => Promise<ActionState>) =>
    startTransition(async () => setRowState(await task()));

  return (
    <div className="flex flex-col gap-6">
      <NewLinkForm />

      <section aria-labelledby="mis-links" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 id="mis-links" className="text-sm font-medium">
            Tus links <span className="text-muted-foreground">({links.length})</span>
          </h2>
          <StatusText key={rowState.at} status={rowState.status} message={rowState.message} />
        </div>

        {links.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-foreground/10 px-5 py-10 text-center">
            <p className="text-sm font-medium">Todavía no tienes links</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Agrega el primero arriba: tu portafolio, tu canal o tu WhatsApp.
            </p>
          </div>
        ) : (
          <ul className={cn("flex flex-col gap-2", busy && "opacity-70")} aria-busy={busy}>
            {links.map((link, index) => (
              <LinkRow
                key={link.id}
                link={link}
                first={index === 0}
                last={index === links.length - 1}
                busy={busy}
                onMove={(direction) => run(() => moveLink(link.id, direction))}
                onToggle={() => run(() => setLinkActive(link.id, !link.active))}
                onDelete={() => {
                  if (window.confirm(`¿Eliminar "${link.title}"? No se puede deshacer.`)) {
                    run(() => deleteLink(link.id));
                  }
                }}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function NewLinkForm() {
  const [state, action, pending] = useActionState(createLink, idle);
  const formRef = useRef<HTMLFormElement>(null);

  // Limpia el formulario solo cuando el link se creó bien.
  useEffect(() => {
    if (state.status === "ok") formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="flex flex-col gap-3 rounded-2xl bg-card p-5">
      <p className="text-sm font-medium">Agregar link</p>
      <div className="grid gap-2 sm:grid-cols-[1fr_1.4fr_auto]">
        <Input name="title" aria-label="Título" placeholder="Título, ej. Mi portafolio" maxLength={80} required />
        <Input name="url" aria-label="Dirección" placeholder="midominio.com" required />
        <Button type="submit" disabled={pending}>
          {pending ? "Agregando…" : "Agregar"}
        </Button>
      </div>
      <StatusText key={state.at} status={state.status} message={state.message} />
    </form>
  );
}

function LinkRow({
  link,
  first,
  last,
  busy,
  onMove,
  onToggle,
  onDelete,
}: {
  link: PanelLink;
  first: boolean;
  last: boolean;
  busy: boolean;
  onMove: (direction: "up" | "down") => void;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [state, action, pending] = useActionState(updateLink, idle);

  useEffect(() => {
    if (state.status === "ok") setEditing(false);
  }, [state]);

  if (editing) {
    return (
      <li className="rounded-2xl bg-card p-4">
        <form action={action} className="flex flex-col gap-3">
          <input type="hidden" name="id" value={link.id} />
          <div className="grid gap-2 sm:grid-cols-[1fr_1.4fr]">
            <Input name="title" aria-label="Título" defaultValue={link.title} maxLength={80} required autoFocus />
            <Input name="url" aria-label="Dirección" defaultValue={link.url} required />
          </div>
          <div className="flex items-center justify-end gap-2">
            <StatusText key={state.at} status={state.status} message={state.message} />
            <Button type="button" variant="ghost" onClick={() => setEditing(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Guardando…" : "Guardar"}
            </Button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className={cn("flex items-center gap-3 rounded-2xl bg-card py-2 pl-4 pr-2", !link.active && "bg-muted/50")}>
      <div className="min-w-0 flex-1">
        <p className={cn("truncate text-sm font-medium", !link.active && "text-muted-foreground")}>
          {link.title}
          {!link.active && (
            <span className="ml-2 align-middle">
              <StatusChip tone="neutral">Oculto</StatusChip>
            </span>
          )}
        </p>
        <p className="truncate font-mono text-xs text-muted-foreground">{link.url}</p>
      </div>
      <div className="flex shrink-0 items-center">
        <Button variant="ghost" size="icon" aria-label="Subir" disabled={first || busy} onClick={() => onMove("up")}>
          <ArrowUpIcon />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Bajar" disabled={last || busy} onClick={() => onMove("down")}>
          <ArrowDownIcon />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label={link.active ? "Ocultar" : "Mostrar"}
          title={link.active ? "Ocultar de tu página" : "Mostrar en tu página"}
          disabled={busy}
          onClick={onToggle}
        >
          {link.active ? <EyeIcon /> : <HiddenIcon />}
        </Button>
        <Button variant="ghost" size="icon" aria-label="Editar" disabled={busy} onClick={() => setEditing(true)}>
          <EditIcon />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Eliminar"
          disabled={busy}
          onClick={onDelete}
          className="hover:text-destructive"
        >
          <TrashIcon />
        </Button>
      </div>
    </li>
  );
}
