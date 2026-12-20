import { PlatformIcon } from "@/components/platform-icon";
import type { Profile, Social } from "@/lib/types";
import { initials } from "@/lib/utils";
import { OwnerShortcut } from "./owner-shortcut";

const labels: Record<Social["network"], string> = {
  instagram: "Instagram",
  youtube: "YouTube",
  tiktok: "TikTok",
  x: "X",
  github: "GitHub",
  web: "Sitio web",
};

/**
 * Portada ancha + avatar montado sobre el borde + nombre, bio y redes.
 * Sin portada se muestra un degradado del color de marca, nunca un hueco.
 */
export function ProfileHeader({ profile, showOwnerEdit = false }: { profile: Profile; showOwnerEdit?: boolean }) {
  return (
    <header className="flex flex-col items-center text-center">
      <div className="relative w-full overflow-hidden rounded-3xl bg-card">
        <div className="aspect-[2/1] w-full sm:aspect-[3/1]">
          {profile.cover_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.cover_url} alt="" className="size-full object-cover" />
          ) : (
            <div className="size-full bg-[radial-gradient(120%_140%_at_15%_0%,hsl(var(--brand)/0.55),transparent_55%),radial-gradient(90%_120%_at_100%_100%,hsl(var(--brand)/0.25),transparent_60%)]" />
          )}
        </div>
        {/* Degradado inferior: la portada se funde con la página. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-background/70 to-transparent" />
        {showOwnerEdit && (
          <div className="absolute right-3 top-3">
            <OwnerShortcut variant="inline" />
          </div>
        )}
      </div>

      <div className="-mt-12 flex flex-col items-center gap-4 sm:-mt-14">
        {profile.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.avatar_url}
            alt=""
            className="relative size-24 rounded-full object-cover ring-[5px] ring-background sm:size-28"
          />
        ) : (
          <div
            aria-hidden
            className="relative flex size-24 items-center justify-center rounded-full bg-foreground text-2xl font-bold text-background ring-[5px] ring-background sm:size-28"
          >
            {initials(profile.display_name)}
          </div>
        )}

        <div className="flex flex-col gap-2 px-2">
          <h1 className="text-[26px] font-bold leading-tight tracking-tight sm:text-3xl">{profile.display_name}</h1>
          {profile.bio && (
            <p className="mx-auto max-w-md text-[15px] leading-relaxed text-muted-foreground">{profile.bio}</p>
          )}
        </div>

        {profile.socials.length > 0 && (
          <ul className="flex flex-wrap items-center justify-center gap-2">
            {profile.socials.map((social) => (
              <li key={social.url}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-ripple
                  aria-label={labels[social.network] ?? "Enlace"}
                  className="flex size-10 items-center justify-center rounded-full bg-card text-foreground/80 transition-[background-color,color,transform] duration-150 hover:bg-secondary hover:text-foreground active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <PlatformIcon url={social.url} size={17} fallback="web" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </header>
  );
}
