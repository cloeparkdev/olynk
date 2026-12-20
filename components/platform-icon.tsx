import type { ComponentType, SVGProps } from "react";
import {
  SiApplemusic, SiBehance, SiBluesky, SiDiscord, SiDribbble, SiFacebook, SiGithub, SiGumroad, SiInstagram,
  SiKick, SiKofi, SiMedium, SiPatreon, SiPinterest, SiReddit, SiSnapchat, SiSoundcloud, SiSpotify, SiSubstack,
  SiTelegram, SiThreads, SiTiktok, SiTwitch, SiWhatsapp, SiX, SiYoutube,
} from "@icons-pack/react-simple-icons";
import { GlobalIcon, LinkIcon } from "./icons";

type Icon = ComponentType<SVGProps<SVGSVGElement> & { size?: number | string }>;
type Platform = { name: string; Icon: Icon };

// Dominio (sin www.) → plataforma. El primero que coincida gana.
const PLATFORMS: [RegExp, Platform][] = [
  [/(^|\.)instagram\.com$/, { name: "Instagram", Icon: SiInstagram }],
  [/(^|\.)(youtube\.com|youtu\.be)$/, { name: "YouTube", Icon: SiYoutube }],
  [/(^|\.)tiktok\.com$/, { name: "TikTok", Icon: SiTiktok }],
  [/(^|\.)(x\.com|twitter\.com)$/, { name: "X", Icon: SiX }],
  [/(^|\.)threads\.(net|com)$/, { name: "Threads", Icon: SiThreads }],
  [/(^|\.)bsky\.app$/, { name: "Bluesky", Icon: SiBluesky }],
  [/(^|\.)github\.com$/, { name: "GitHub", Icon: SiGithub }],
  [/(^|\.)(discord\.gg|discord\.com)$/, { name: "Discord", Icon: SiDiscord }],
  [/(^|\.)twitch\.tv$/, { name: "Twitch", Icon: SiTwitch }],
  [/(^|\.)kick\.com$/, { name: "Kick", Icon: SiKick }],
  [/(^|\.)spotify\.com$/, { name: "Spotify", Icon: SiSpotify }],
  [/(^|\.)music\.apple\.com$/, { name: "Apple Music", Icon: SiApplemusic }],
  [/(^|\.)soundcloud\.com$/, { name: "SoundCloud", Icon: SiSoundcloud }],
  [/(^|\.)(wa\.me|whatsapp\.com)$/, { name: "WhatsApp", Icon: SiWhatsapp }],
  [/(^|\.)(t\.me|telegram\.me)$/, { name: "Telegram", Icon: SiTelegram }],
  [/(^|\.)(facebook\.com|fb\.com)$/, { name: "Facebook", Icon: SiFacebook }],
  [/(^|\.)pinterest\.[a-z.]+$/, { name: "Pinterest", Icon: SiPinterest }],
  [/(^|\.)reddit\.com$/, { name: "Reddit", Icon: SiReddit }],
  [/(^|\.)snapchat\.com$/, { name: "Snapchat", Icon: SiSnapchat }],
  [/(^|\.)patreon\.com$/, { name: "Patreon", Icon: SiPatreon }],
  [/(^|\.)ko-fi\.com$/, { name: "Ko-fi", Icon: SiKofi }],
  [/(^|\.)gumroad\.com$/, { name: "Gumroad", Icon: SiGumroad }],
  [/(^|\.)substack\.com$/, { name: "Substack", Icon: SiSubstack }],
  [/(^|\.)medium\.com$/, { name: "Medium", Icon: SiMedium }],
  [/(^|\.)behance\.net$/, { name: "Behance", Icon: SiBehance }],
  [/(^|\.)dribbble\.com$/, { name: "Dribbble", Icon: SiDribbble }],
];

/** Plataforma de una URL, o null si es un sitio cualquiera. */
export function platformFor(url: string): Platform | null {
  let host: string;
  try {
    host = new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
  return PLATFORMS.find(([pattern]) => pattern.test(host))?.[1] ?? null;
}

/** Logo de la plataforma del link; si no se reconoce, un icono de enlace o de web. */
export function PlatformIcon({ url, size = 18, fallback = "link", className }: {
  url: string;
  size?: number;
  fallback?: "link" | "web";
  className?: string;
}) {
  const platform = platformFor(url);
  if (platform) return <platform.Icon size={size} className={className} aria-hidden />;
  const Fallback = fallback === "web" ? GlobalIcon : LinkIcon;
  return <Fallback size={size} className={className} aria-hidden />;
}
