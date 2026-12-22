"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { EditPageIcon } from "@/components/icons";
import { createClient } from "@/lib/supabase/client";

/**
 * Atajo flotante al panel, visible solo si hay sesión en este navegador
 * (solo el dueño puede iniciar sesión). Se resuelve en el navegador para no
 * romper la caché de la página pública; el panel valida la sesión de nuevo.
 */
export function OwnerShortcut({
  href = "/panel",
  label = "Editar",
  variant = "floating",
}: {
  href?: string;
  label?: string;
  /** floating: píldora fija abajo a la derecha. inline: sobre la portada o junto al precio. */
  variant?: "floating" | "inline";
}) {
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return;
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => setIsOwner(Boolean(data.session)));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setIsOwner(Boolean(session)));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!isOwner) return null;

  if (variant === "inline") {
    return (
      <Link
        href={href}
        data-ripple="light"
        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-black/55 px-4 text-[13px] font-semibold text-white backdrop-blur-md transition-[background-color,transform] duration-150 animate-in fade-in hover:bg-black/70 active:scale-95"
      >
        <EditPageIcon size={16} aria-hidden />
        {label}
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-lg bg-foreground px-5 py-3 text-sm font-semibold text-background shadow-xl shadow-black/30 transition-transform active:scale-95 animate-in fade-in slide-in-from-bottom-2 hover:scale-105"
    >
      <EditPageIcon size={18} aria-hidden />
      {label}
    </Link>
  );
}
