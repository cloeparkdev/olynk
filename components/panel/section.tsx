/** Encabezado de página del panel. */
export function PageHeader({ title, text }: { title: string; text: string }) {
  return (
    <div className="mb-8 flex flex-col gap-1">
      <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
      <p className="text-sm text-muted-foreground">{text}</p>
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

/** Mensaje de estado tras guardar: verde si salió bien, rojo si falló. */
export function StatusText({ status, message }: { status: string; message: string }) {
  if (status === "idle" || !message) return null;
  return (
    <p
      role={status === "error" ? "alert" : "status"}
      className={status === "error" ? "text-sm text-destructive" : "text-sm text-success"}
    >
      {status === "ok" ? `✓ ${message}` : message}
    </p>
  );
}
