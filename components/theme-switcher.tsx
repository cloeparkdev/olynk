"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { MoonIcon, SunIcon, SystemIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { value: "system", label: "Sistema", Icon: SystemIcon },
  { value: "light", label: "Claro", Icon: SunIcon },
  { value: "dark", label: "Oscuro", Icon: MoonIcon },
] as const;

const noop = () => () => {};

/** Selector de tema: Sistema · Claro · Oscuro. fill: ocupa todo el ancho, con botones más altos. */
export function ThemeSwitcher({ withLabels = false, fill = false }: { withLabels?: boolean; fill?: boolean }) {
  const { theme, setTheme } = useTheme();
  // El tema guardado solo existe en el navegador.
  const mounted = useSyncExternalStore(noop, () => true, () => false);

  return (
    <div role="radiogroup" aria-label="Tema" className={cn("items-center gap-0.5 rounded-lg bg-secondary p-1", fill ? "flex" : "inline-flex")}>
      {OPTIONS.map(({ value, label, Icon }) => {
        const active = mounted && (theme ?? "system") === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            data-ripple
            aria-checked={active}
            aria-label={label}
            title={label}
            onClick={() => setTheme(value)}
            className={cn(
              "inline-flex h-7 items-center gap-1.5 rounded-sm px-2.5 text-xs font-semibold text-muted-foreground transition-[background-color,color] duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              fill && "h-9 flex-1 justify-center",
              active && "bg-background text-foreground shadow-sm",
            )}
          >
            <Icon size={fill ? 18 : 15} aria-hidden />
            {withLabels && <span>{label}</span>}
          </button>
        );
      })}
    </div>
  );
}
