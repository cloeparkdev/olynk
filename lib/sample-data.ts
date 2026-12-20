import type { PublicPage } from "./types";

/** Datos de ejemplo para ver la página antes de conectar Supabase. */
export const samplePage: PublicPage = {
  demo: true,
  profile: {
    display_name: "Ana Torres",
    bio: "Ilustradora. Comparto mis pinceles, plantillas y guías para que vivas de tu arte.",
    avatar_url: null,
    cover_url: null,
    accent: null,
    default_theme: "system",
    socials: [
      { network: "instagram", url: "https://instagram.com" },
      { network: "youtube", url: "https://youtube.com" },
      { network: "web", url: "https://example.com" },
    ],
  },
  links: [
    { id: "l1", title: "Mi portafolio", url: "https://example.com" },
    { id: "l2", title: "Clases en vivo cada jueves", url: "https://example.com" },
    { id: "l3", title: "Trabajemos juntos", url: "https://example.com" },
  ],
  products: [
    {
      id: "p1",
      slug: "pinceles-procreate",
      title: "Pack de 24 pinceles para Procreate",
      description: "Los pinceles que uso en todas mis ilustraciones, con guía de instalación.",
      price_cents: 9900,
      currency: "mxn",
      cover_url: null,
    },
    {
      id: "p2",
      slug: "guia-precios-freelance",
      title: "Guía: cuánto cobrar como ilustradora freelance",
      description: "Tabla de precios, plantilla de cotización y cómo negociar sin regalar tu trabajo.",
      price_cents: 14900,
      currency: "mxn",
      cover_url: null,
    },
  ],
};
