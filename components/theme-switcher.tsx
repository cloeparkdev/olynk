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

/** Selector de tema en píldora: Sistema · Claro · Oscuro. */
export function ThemeSwitcher({ withLabels = false }: { withLabels?: boolean }) {
  const { theme, setTheme } = useTheme();
  // El tema guardado solo existe en el navegador.
  const mounted = useSyncExternalStore(noop, () => true, () => false);

  return (
    <div role="radiogroup" aria-label="Tema" className="inline-flex items-center gap-0.5 rounded-full bg-secondary p-1">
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
              "inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold text-muted-foreground transition-[background-color,color] duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active && "bg-background text-foreground shadow-sm",
            )}
          >
            <Icon size={15} aria-hidden />
            {withLabels && <span>{label}</span>}
          </button>
        );
      })}
    </div>
  );
}
