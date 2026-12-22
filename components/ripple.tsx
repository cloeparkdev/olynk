"use client";

import { useEffect } from "react";

/** Con el dedo esperamos un instante: si se desliza, era scroll y no un toque. */
const TOUCH_DELAY_MS = 90;
const TOUCH_SLOP_PX = 10;
const WAVE_MS = 550;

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
      // element.animate() y no @keyframes: una animación CSS vuelve a empezar
      // cuando el elemento se muestra otra vez, y Next oculta y muestra las
      // páginas al navegar. Esta corre una sola vez; al terminar queda invisible.
      const animation = wave.animate(
        [
          { transform: "scale(0)", opacity: 1 },
          { opacity: 1, offset: 0.6 },
          { transform: "scale(1)", opacity: 0 },
        ],
        { duration: WAVE_MS, easing: "cubic-bezier(0.2, 0.6, 0.3, 1)" },
      );
      animation.onfinish = animation.oncancel = () => wave.remove();
      // Con la pestaña en pausa la animación no avanza; el reloj sí.
      window.setTimeout(() => wave.remove(), WAVE_MS + 100);
    }

    function cancel() {
      if (pending) window.clearTimeout(pending.timer);
      pending = null;
    }

    // Al salir a otro sitio (Stripe) el navegador congela la página tal cual:
    // se quitan las ondas para que no continúen al regresar.
    function clear() {
      cancel();
      document.querySelectorAll(".ripple-wave").forEach((wave) => wave.remove());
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
    window.addEventListener("pagehide", clear);
    return () => {
      clear();
      document.removeEventListener("pointerdown", onPointerDown, opts);
      document.removeEventListener("pointermove", onPointerMove, opts);
      document.removeEventListener("pointerup", onPointerUp, opts);
      document.removeEventListener("pointercancel", cancel, opts);
      window.removeEventListener("scroll", cancel, opts);
      window.removeEventListener("pagehide", clear);
    };
  }, []);

  return null;
}
