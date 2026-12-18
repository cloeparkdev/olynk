import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Reason } from "./reason";

export const metadata = { title: "Link no válido · Olynk" };

export default function Page() {
  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <div className="flex w-full max-w-sm flex-col gap-4">
        <h1 className="text-xl font-semibold tracking-tight">
          El link ya no es válido
        </h1>
        <Suspense
          fallback={
            <p className="text-sm text-muted-foreground">
              Pide uno nuevo y ábrelo en este mismo navegador.
            </p>
          }
        >
          <Reason />
        </Suspense>
        <Button asChild>
          <Link href="/auth/login">Pedir otro link</Link>
        </Button>
      </div>
    </main>
  );
}
