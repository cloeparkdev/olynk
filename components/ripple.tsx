"use client";

import { useEffect } from "react";

/** Con el dedo esperamos un instante: si se desliza, era scroll y no un toque. */
const TOUCH_DELAY_MS = 90;
const TOUCH_SLOP_PX = 10;

/**
 * Efecto ripple (onda) para toda la app con un solo listener.
 * Cualquier elemento con el atributo data-ripple muestra una onda que sale
 * del punto del clic. data-ripple="light" la hace blanca (botones de color).
 * En móvil no aparece al hacer scroll, solo al tocar.
 * Respeta "reducir movimiento" del sistema.
 */
export function Ripple() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let pending: { id: number; x: number; y: number; timer: number; fire: () => void } | null = null;

    function spawn(host: HTMLElement, clientX: number, clientY: number) {
      const rect = host.getBoundingClientRect();
      // Radio hasta la esquina más lejana, para cubrir todo el elemento.
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const radius = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y));

      const wave = document.createElement("span");
      wave.className = "ripple-wave";
      wave.style.left = `${x - radius}px`;
      wave.style.top = `${y - radius}px`;
      wave.style.width = wave.style.height = `${radius * 2}px`;
      host.appendChild(wave);
      wave.addEventListener("animationend", () => wave.remove(), { once: true });
    }

    function cancel() {
      if (pending) window.clearTimeout(pending.timer);
      pending = null;
    }

    function onPointerDown(event: PointerEvent) {
      cancel();
      if (reduce.matches || event.button !== 0) return;
      const host = (event.target as Element | null)?.closest<HTMLElement>("[data-ripple]");
      if (!host || host.matches(":disabled, [aria-disabled='true']")) return;

      const { clientX, clientY } = event;
      if (event.pointerType !== "touch") {
        spawn(host, clientX, clientY);
        return;
      }
      const fire = () => {
        cancel();
        spawn(host, clientX, clientY);
      };
      pending = { id: event.pointerId, x: clientX, y: clientY, timer: window.setTimeout(fire, TOUCH_DELAY_MS), fire };
    }

    function onPointerMove(event: PointerEvent) {
      if (!pending || event.pointerId !== pending.id) return;
      if (Math.hypot(event.clientX - pending.x, event.clientY - pending.y) > TOUCH_SLOP_PX) cancel();
    }

    // Toque rápido: se levantó el dedo antes del retraso, la onda sale ya.
    function onPointerUp(event: PointerEvent) {
      if (pending && event.pointerId === pending.id) pending.fire();
    }

    const opts = { passive: true, capture: true } as const;
    document.addEventListener("pointerdown", onPointerDown, opts);
    document.addEventListener("pointermove", onPointerMove, opts);
    document.addEventListener("pointerup", onPointerUp, opts);
    document.addEventListener("pointercancel", cancel, opts);
    window.addEventListener("scroll", cancel, opts);
    return () => {
      cancel();
      document.removeEventListener("pointerdown", onPointerDown, opts);
      document.removeEventListener("pointermove", onPointerMove, opts);
      document.removeEventListener("pointerup", onPointerUp, opts);
      document.removeEventListener("pointercancel", cancel, opts);
      window.removeEventListener("scroll", cancel, opts);
    };
  }, []);

  return null;
}
