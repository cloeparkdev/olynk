import { ProductsIcon } from "@/components/icons";
import { PlatformIcon } from "@/components/platform-icon";
import type { Profile, Social } from "@/lib/types";
import { cn, initials } from "@/lib/utils";
import { Bio } from "./bio";
import { OwnerShortcut } from "./owner-shortcut";
import { ShareButton } from "./share-button";

const labels: Record<Social["network"], string> = {
  instagram: "Instagram",
  youtube: "YouTube",
  tiktok: "TikTok",
  x: "X",
  github: "GitHub",
  web: "Sitio web",
};

/** Usuario de la primera red que lo lleva en su link: instagram.com/ana → @ana. */
function handleFrom(socials: Social[]): string | null {
  for (const { network, url } of socials) {
    if (network === "web") continue;
    try {
      const name = decodeURIComponent(new URL(url).pathname.split("/")[1] ?? "");
      // En YouTube solo /@nombre es un usuario; /channel/… no.
      if (network === "youtube" && !name.startsWith("@")) continue;
      if (/^@?[\w.-]{1,40}$/.test(name)) return `@${name.replace(/^@/, "")}`;
    } catch {
      // Link mal escrito: se prueba con la siguiente red.
    }
  }
  return null;
}

function Socials({ socials, className }: { socials: Social[]; className?: string }) {
  if (socials.length === 0) return null;
  return (
    <ul className={cn("flex flex-wrap items-center gap-2", className)}>
      {socials.map((social) => (
        <li key={social.url}>
          <a
            href={social.url}
            target="_blank"
            rel="noopener noreferrer"
            data-ripple
            aria-label={labels[social.network] ?? "Enlace"}
            className="flex size-11 items-center justify-center rounded-lg bg-secondary text-foreground/80 transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <PlatformIcon url={social.url} size={19} fallback="web" />
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * Portada ancha + avatar montado sobre el borde + nombre, bio y redes,
 * alineado a la izquierda y con Compartir a la derecha.
 * Sin portada se muestra un degradado del color de marca, nunca un hueco.
 */
export function ProfileHeader({
  profile,
  productCount,
  showOwnerEdit = false,
}: {
  profile: Profile;
  productCount: number;
  showOwnerEdit?: boolean;
}) {
  const handle = handleFrom(profile.socials);
  return (
    <header className="overflow-hidden rounded-2xl bg-card">
      <div className="relative w-full overflow-hidden">
        <div className="aspect-[2/1] w-full sm:aspect-[3/1]">
          {profile.cover_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.cover_url} alt="" className="size-full object-cover" />
          ) : (
            <div className="size-full bg-[radial-gradient(120%_140%_at_15%_0%,hsl(var(--brand)/0.55),transparent_55%),radial-gradient(90%_120%_at_100%_100%,hsl(var(--brand)/0.25),transparent_60%)]" />
          )}
        </div>
        {/* Degradado inferior: la portada se funde con el bloque. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-card/70 to-transparent" />
        {showOwnerEdit && (
          <div className="absolute right-3 top-3">
            <OwnerShortcut variant="inline" />
          </div>
        )}
      </div>

      <div className="-mt-14 flex flex-col gap-4 px-4 pb-5 sm:-mt-16 sm:px-6 sm:pb-6">
        <div className="flex items-end justify-between gap-4">
          {profile.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.avatar_url}
              alt=""
              className="relative size-28 shrink-0 rounded-full object-cover ring-[5px] ring-card sm:size-32"
            />
          ) : (
            <div
              aria-hidden
              className="relative flex size-28 shrink-0 items-center justify-center rounded-full bg-foreground text-3xl font-semibold text-background ring-[5px] ring-card sm:size-32"
            >
              {initials(profile.display_name)}
            </div>
          )}
          <div className="flex items-center gap-2">
            <Socials socials={profile.socials} className="hidden justify-end sm:flex" />
            <ShareButton title={profile.display_name} />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <h1 className="break-words text-[28px] font-semibold leading-tight tracking-tight sm:text-[32px]">
            {profile.display_name}
          </h1>
          {(handle || productCount > 0) && (
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px] text-muted-foreground">
              {handle && <span className="break-all">{handle}</span>}
              {productCount > 0 && (
                <span className="flex items-center gap-1.5">
                  <ProductsIcon size={18} aria-hidden />
                  {productCount} {productCount === 1 ? "producto" : "productos"}
                </span>
              )}
            </p>
          )}
        </div>

        {profile.bio && <Bio text={profile.bio} />}

        <Socials socials={profile.socials} className="sm:hidden" />
      </div>
    </header>
  );
}
