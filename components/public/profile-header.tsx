import { Github, Globe, Instagram, Music2, Twitter, Youtube } from "lucide-react";
import type { Profile, Social } from "@/lib/types";
import { initials } from "@/lib/utils";

const icons: Record<Social["network"], typeof Globe> = {
  instagram: Instagram,
  youtube: Youtube,
  tiktok: Music2,
  x: Twitter,
  github: Github,
  web: Globe,
};

const labels: Record<Social["network"], string> = {
  instagram: "Instagram",
  youtube: "YouTube",
  tiktok: "TikTok",
  x: "X",
  github: "GitHub",
  web: "Sitio web",
};

export function ProfileHeader({ profile }: { profile: Profile }) {
  return (
    <header className="flex flex-col items-center gap-4 text-center">
      {profile.avatar_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={profile.avatar_url}
          alt=""
          className="size-24 rounded-full object-cover ring-1 ring-border"
        />
      ) : (
        <div
          aria-hidden
          className="flex size-24 items-center justify-center rounded-full bg-foreground text-2xl font-semibold text-background"
        >
          {initials(profile.display_name)}
        </div>
      )}

      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">
          {profile.display_name}
        </h1>
        {profile.bio && (
          <p className="mx-auto max-w-sm text-[15px] leading-relaxed text-muted-foreground">
            {profile.bio}
          </p>
        )}
      </div>

      {profile.socials.length > 0 && (
        <ul className="flex items-center gap-1">
          {profile.socials.map((social) => {
            const Icon = icons[social.network] ?? Globe;
            return (
              <li key={social.url}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={labels[social.network] ?? "Enlace"}
                  className="flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Icon className="size-[18px]" aria-hidden />
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </header>
  );
}
