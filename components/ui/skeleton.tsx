import { cn } from "@/lib/utils";

/** Bloque gris que late mientras carga el contenido real. */
export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden className={cn("animate-pulse rounded-lg bg-secondary", className)} {...props} />;
}
