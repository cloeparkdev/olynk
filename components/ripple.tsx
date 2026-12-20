"use client";

import { useEffect } from "react";

/**
 * Efecto ripple (onda) para toda la app con un solo listener.
 * Cualquier elemento con el atributo data-ripple muestra una onda que sale
 * del punto del clic. data-ripple="light" la hace blanca (botones de color).
 * Respeta "reducir movimiento" del sistema.
 */
export function Ripple() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    function onPointerDown(event: PointerEvent) {
      if (reduce.matches || event.button !== 0) return;
      const host = (event.target as Element | null)?.closest<HTMLElement>("[data-ripple]");
      if (!host || host.matches(":disabled, [aria-disabled='true']")) return;

      const rect = host.getBoundingClientRect();
      // Radio hasta la esquina más lejana, para cubrir todo el elemento.
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const radius = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y));

      const wave = document.createElement("span");
      wave.className = "ripple-wave";
      wave.style.left = `${x - radius}px`;
      wave.style.top = `${y - radius}px`;
      wave.style.width = wave.style.height = `${radius * 2}px`;
      host.appendChild(wave);
      wave.addEventListener("animationend", () => wave.remove(), { once: true });
    }

    document.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  return null;
}
