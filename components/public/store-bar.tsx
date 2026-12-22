import Link from "next/link";
import { BackIcon } from "@/components/icons";
import type { Profile } from "@/lib/types";
import { initials } from "@/lib/utils";

/** Barra de arriba en las páginas internas: regresa a la tienda y dice de quién es. */
export function StoreBar({ profile }: { profile: Profile }) {
  return (
    <Link
      href="/"
      data-ripple
      aria-label={`Volver a la tienda de ${profile.display_name}`}
      className="group flex w-fit max-w-full items-center gap-3 rounded-2xl bg-card p-2 pr-6 transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-secondary transition-colors group-hover:bg-accent">
        <BackIcon size={20} aria-hidden className="transition-transform group-hover:-translate-x-0.5" />
      </span>
      {profile.avatar_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={profile.avatar_url} alt="" className="size-11 shrink-0 rounded-full object-cover" />
      ) : (
        <span
          aria-hidden
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-foreground text-xs font-semibold text-background"
        >
          {initials(profile.display_name)}
        </span>
      )}
      <span className="flex min-w-0 flex-col leading-snug">
        <span className="text-sm text-muted-foreground">Tienda de</span>
        <span className="truncate text-[17px] font-semibold">{profile.display_name}</span>
      </span>
    </Link>
  );
}
