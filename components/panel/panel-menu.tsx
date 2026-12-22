"use client";

import { useRef } from "react";
import { CloseIcon, MenuIcon } from "@/components/icons";

/**
 * Menú del panel en celular: abre la misma barra lateral desde la izquierda.
 * Usa <dialog>, que ya resuelve el foco, la tecla Escape y el fondo.
 */
export function PanelMenu({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();
  const button =
    "flex size-11 items-center justify-center rounded-lg transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <>
      <button type="button" data-ripple aria-label="Abrir menú" className={button} onClick={() => ref.current?.showModal()}>
        <MenuIcon size={24} aria-hidden />
      </button>
      <dialog
        ref={ref}
        aria-label="Menú del panel"
        className="m-0 h-dvh max-h-none w-[288px] max-w-[85vw] bg-card text-foreground backdrop:bg-black/60 open:animate-in open:slide-in-from-left open:duration-200 lg:hidden"
        onClick={(event) => {
          // Cierra al tocar el fondo o al elegir una sección.
          const target = event.target as Element;
          if (target === ref.current || target.closest("a")) close();
        }}
      >
        <div className="relative h-full">
          <button type="button" aria-label="Cerrar menú" className={`${button} absolute right-3 top-3 z-10`} onClick={close}>
            <CloseIcon size={22} aria-hidden />
          </button>
          {children}
        </div>
      </dialog>
    </>
  );
}
