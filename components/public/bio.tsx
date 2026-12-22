"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Bio de hasta 3 líneas. "Mostrar más" solo aparece si el texto no cabe. */
export function Bio({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || open) return;
    const observer = new ResizeObserver(() => setOverflows(element.scrollHeight > element.clientHeight + 1));
    observer.observe(element);
    return () => observer.disconnect();
  }, [open, text]);

  return (
    <div className="flex max-w-2xl flex-col items-start gap-1">
      <p
        ref={ref}
        className={cn("whitespace-pre-line break-words text-base leading-relaxed text-foreground/85 sm:text-[17px]", !open && "line-clamp-3")}
      >
        {text}
      </p>
      {overflows && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="-mx-1 rounded-sm px-1 py-1 text-[15px] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {open ? "Mostrar menos" : "Mostrar más"}
        </button>
      )}
    </div>
  );
}
