import { AlertIcon, DoneIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

/** Encabezado de página del panel. */
export function PageHeader({ title, text }: { title: string; text: string }) {
  return (
    <div className="mb-8 flex flex-col gap-1">
      <h1 className="text-[26px] leading-tight font-semibold tracking-tight">{title}</h1>
      <p className="text-[15px] text-muted-foreground">{text}</p>
    </div>
  );
}

/** Fila de formulario: a la izquierda qué es, a la derecha el control. */
export function Field({
  label,
  help,
  htmlFor,
  children,
}: {
  label: string;
  help?: string;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-3 border-b px-5 py-5 last:border-b-0 sm:grid-cols-[200px_1fr] sm:gap-8">
      <div className="flex flex-col gap-1">
        <label htmlFor={htmlFor} className="text-sm font-medium">
          {label}
        </label>
        {help && <p className="text-[13px] leading-snug text-muted-foreground">{help}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Mensaje de estado tras guardar: ícono + texto, verde si salió bien, rojo si falló. */
export function StatusText({ status, message }: { status: string; message: string }) {
  if (status === "idle" || !message) return null;
  const error = status === "error";
  const Icon = error ? AlertIcon : DoneIcon;
  return (
    <p
      role={error ? "alert" : "status"}
      className={cn(
        "inline-flex items-center gap-1.5 text-sm font-medium animate-in fade-in slide-in-from-bottom-1 duration-200",
        error ? "text-destructive" : "text-success",
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden />
      {message}
    </p>
  );
}

/** Etiqueta de estado sólida: "Publicado", "Borrador", "Oculto". */
export function StatusChip({ tone, children }: { tone: "success" | "neutral" | "warning"; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        tone === "success" && "bg-success/15 text-success",
        tone === "warning" && "bg-warning/15 text-warning",
        tone === "neutral" && "bg-muted text-muted-foreground",
      )}
    >
      {children}
    </span>
  );
}
