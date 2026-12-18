import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata = { title: "Entrar · Olynk" };

export default function Page() {
  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="flex flex-col gap-1">
          <Link href="/" className="font-mono text-xs text-muted-foreground">
            ← volver a la página
          </Link>
          <h1 className="mt-4 text-xl font-semibold tracking-tight">
            Entrar al panel
          </h1>
          <p className="text-sm text-muted-foreground">
            Te enviamos un link a tu correo. Sin contraseña.
          </p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
