import "server-only";
import { requireOwner } from "./auth";
import { createAdminClient } from "./supabase/admin";
import type { Profile } from "./types";

export type PanelLink = {
  id: string;
  title: string;
  url: string;
  position: number;
  active: boolean;
};

/** Datos del panel, incluidos los links ocultos. Solo para el dueño. */
export async function getPanelData(): Promise<{
  profile: Profile;
  links: PanelLink[];
}> {
  await requireOwner();
  const db = createAdminClient();

  const [profile, links] = await Promise.all([
    db
      .from("profile")
      .select("display_name, bio, avatar_url, socials")
      .eq("id", 1)
      .single(),
    db
      .from("links")
      .select("id, title, url, position, active")
      .order("position")
      .order("created_at"),
  ]);

  if (profile.error) throw new Error(profile.error.message);
  if (links.error) throw new Error(links.error.message);

  return { profile: profile.data as Profile, links: links.data ?? [] };
}
