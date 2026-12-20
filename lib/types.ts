export type Social = {
  network: "instagram" | "youtube" | "tiktok" | "x" | "github" | "web";
  url: string;
};

export type Profile = {
  display_name: string;
  bio: string;
  avatar_url: string | null;
  /** Imagen ancha de arriba. null si no hay (o falta la migración). */
  cover_url: string | null;
  /** Color de acento: "#rrggbb", "contrast" (blanco y negro) o null (indigo de Olynk). */
  accent: string | null;
  /** Tema con el que abre la página si el visitante no eligió uno. */
  default_theme: "system" | "light" | "dark";
  socials: Social[];
};

export type PublicLink = {
  id: string;
  title: string;
  url: string;
};

/** Lo que el público puede ver de un producto (nunca la ruta del archivo). */
export type PublicProduct = {
  id: string;
  slug: string;
  title: string;
  description: string;
  price_cents: number;
  currency: string;
  cover_url: string | null;
};

export type PublicPage = {
  profile: Profile;
  links: PublicLink[];
  products: PublicProduct[];
  /** true cuando se muestran datos de ejemplo porque no hay Supabase. */
  demo: boolean;
};
