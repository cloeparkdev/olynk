"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, ShareIcon } from "@/components/icons";

type Status = "idle" | "copied" | "error";

/** En celular abre el menú de compartir del sistema; en computadora copia el link. */
export function ShareButton({ title }: { title: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function show(next: Status) {
    setStatus(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("idle"), 2000);
  }

  async function share() {
    // Sin parámetros: así no se comparten datos de seguimiento.
    const url = window.location.origin + window.location.pathname;
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        // Cerró el menú sin compartir: no es un error.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      show("copied");
    } catch {
      show("error");
    }
  }

  const Icon = status === "copied" ? CheckIcon : ShareIcon;
  return (
    <button
      type="button"
      data-ripple
      onClick={share}
      className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-secondary px-4 text-[15px] font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Icon size={19} aria-hidden />
      <span aria-live="polite">
        {status === "copied" ? "Link copiado" : status === "error" ? "No se copió" : "Compartir"}
      </span>
    </button>
  );
}
