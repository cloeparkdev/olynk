import { Skeleton } from "@/components/ui/skeleton";

/** Esqueletos con la misma forma que cada pantalla, para que nada salte al cargar. */

function FieldRow({ tall = false }: { tall?: boolean }) {
  return (
    <div className="grid gap-3 border-b px-5 py-5 last:border-b-0 sm:grid-cols-[200px_1fr] sm:gap-8">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-3 w-36" />
      </div>
      <Skeleton className={tall ? "h-24 w-full" : "h-9 w-full"} />
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl border bg-card">{children}</div>;
}

export function OwnerBarSkeleton() {
  return (
    <div className="flex items-center gap-3">
      <Skeleton className="hidden h-3 w-36 sm:block" />
      <Skeleton className="h-8 w-28" />
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="Cargando">
      <Card>
        <div className="grid gap-3 px-5 py-5 sm:grid-cols-[200px_1fr] sm:gap-8">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-36" />
          </div>
          <div className="flex items-center gap-4">
            <Skeleton className="size-16 rounded-full" />
            <Skeleton className="h-9 w-32" />
          </div>
        </div>
      </Card>
      <Card>
        <FieldRow />
        <FieldRow tall />
        <FieldRow />
      </Card>
    </div>
  );
}

function ListRows({ count, thumb = false }: { count: number; thumb?: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex items-center gap-3 rounded-xl border bg-card p-2 pl-3">
          {thumb && <Skeleton className="h-12 w-20 shrink-0" />}
          <div className="flex flex-1 flex-col gap-2 py-1">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-3 w-1/4" />
          </div>
          <Skeleton className="h-8 w-24" />
        </div>
      ))}
    </div>
  );
}

export function ListSkeleton({ thumb = false }: { thumb?: boolean }) {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="Cargando">
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-5">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-9 w-full" />
      </div>
      <div className="flex flex-col gap-3">
        <Skeleton className="h-4 w-28" />
        <ListRows count={3} thumb={thumb} />
      </div>
    </div>
  );
}

export function ProductEditorSkeleton() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="Cargando">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-3 w-20" />
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-8 w-8" />
        </div>
      </div>
      <Card>
        <FieldRow />
        <FieldRow />
        <FieldRow />
        <FieldRow tall />
      </Card>
      <Card>
        <FieldRow tall />
      </Card>
      <Card>
        <FieldRow />
      </Card>
    </div>
  );
}

export function OrdersSkeleton() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="Cargando">
      <div className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col gap-2 rounded-xl border bg-card p-4">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-6 w-24" />
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        <Skeleton className="h-4 w-24" />
        <div className="divide-y rounded-xl border bg-card">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3">
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3 w-1/2" />
              </div>
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
