export const metadata = { title: "Link de descarga no válido" };

export default function Page() {
  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <div className="flex w-full max-w-sm flex-col gap-3">
        <h1 className="text-xl font-semibold tracking-tight">Este link de descarga ya no es válido</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Los links expiran a los 7 días y sirven hasta 5 descargas. Si compraste y necesitas otro, responde
          al correo de tu compra.
        </p>
      </div>
    </main>
  );
}
