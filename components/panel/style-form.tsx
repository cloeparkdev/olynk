"use client";

import { useActionState, useState } from "react";
import { CheckIcon, MoonIcon, SunIcon, SystemIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { updateStyle, type ActionState } from "@/app/panel/actions";
import { ACCENT_PRESETS, DEFAULT_ACCENT, accentStyle, isAccent } from "@/lib/accent";
import type { Profile } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Field, StatusText } from "./section";

const idle: ActionState = { status: "idle", message: "", at: 0 };

const THEMES = [
  { value: "system", label: "Sistema", Icon: SystemIcon },
  { value: "light", label: "Claro", Icon: SunIcon },
  { value: "dark", label: "Oscuro", Icon: MoonIcon },
] as const;

export function StyleForm({ profile }: { profile: Profile }) {
  const [state, action, pending] = useActionState(updateStyle, idle);
  const initialAccent = profile.accent ?? DEFAULT_ACCENT;
  const [accent, setAccent] = useState(initialAccent);
  const [theme, setTheme] = useState(profile.default_theme);
  const isPreset = ACCENT_PRESETS.some((preset) => preset.value === accent);
  const dirty = accent !== initialAccent || theme !== profile.default_theme;

  return (
    <form action={action} className="rounded-2xl bg-card">
      <input type="hidden" name="accent" value={accent} />
      <input type="hidden" name="default_theme" value={theme} />

      <Field label="Color de acento" help="Botón de comprar, etiquetas y degradados de tu página.">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2.5" role="radiogroup" aria-label="Color de acento">
            {ACCENT_PRESETS.map((preset) => {
              const active = accent === preset.value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-label={preset.label}
                  title={preset.label}
                  onClick={() => setAccent(preset.value)}
                  className={cn(
                    "flex size-9 items-center justify-center rounded-full transition-transform duration-150 hover:scale-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                    active && "ring-2 ring-foreground ring-offset-2 ring-offset-card",
                  )}
                  style={{
                    background:
                      preset.value === "contrast"
                        ? "linear-gradient(135deg, hsl(var(--foreground)) 50%, hsl(var(--background)) 50%)"
                        : preset.value,
                  }}
                >
                  {active && preset.value !== "contrast" && <CheckIcon size={16} className="text-white mix-blend-difference" />}
                </button>
              );
            })}

            {/* Color libre: el selector nativo del sistema. */}
            <label
              title="Personalizado"
              className={cn(
                "relative flex size-9 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-[conic-gradient(red,yellow,lime,cyan,blue,magenta,red)] transition-transform duration-150 hover:scale-110 focus-within:ring-2 focus-within:ring-ring",
                !isPreset && "ring-2 ring-foreground ring-offset-2 ring-offset-card",
              )}
            >
              <span className="sr-only">Color personalizado</span>
              <input
                type="color"
                value={accent === "contrast" ? "#ffffff" : accent}
                onChange={(event) => {
                  const value = event.target.value.toLowerCase();
                  if (isAccent(value)) setAccent(value);
                }}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
            </label>
            {!isPreset && <span className="font-mono text-xs text-muted-foreground">{accent}</span>}
          </div>

          {/* Vista previa con el color elegido. */}
          <div style={accentStyle(accent)} className="flex max-w-md items-center gap-3 rounded-xl bg-secondary p-3">
            <div className="size-14 shrink-0 rounded-lg bg-[radial-gradient(circle_at_30%_20%,hsl(var(--brand)/0.55),transparent_70%)] bg-background" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="w-fit rounded-sm bg-brand/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand">
                Destacado
              </span>
              <span className="truncate text-sm font-semibold">Tu producto</span>
            </div>
            <span className="inline-flex h-9 items-center rounded-lg bg-brand px-4 text-[13px] font-semibold text-brand-foreground">
              Comprar
            </span>
          </div>
        </div>
      </Field>

      <Field label="Tema de tu página" help="Con cuál abre si el visitante no eligió uno. Siempre puede cambiarlo.">
        <div role="radiogroup" aria-label="Tema de tu página" className="inline-flex w-fit items-center gap-0.5 rounded-lg bg-secondary p-1">
          {THEMES.map(({ value, label, Icon }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={theme === value}
              onClick={() => setTheme(value)}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-semibold text-muted-foreground transition-[background-color,color] duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                theme === value && "bg-background text-foreground shadow-sm",
              )}
            >
              <Icon size={15} aria-hidden />
              {label}
            </button>
          ))}
        </div>
      </Field>

      <div className="flex items-center justify-end gap-4 border-t px-5 py-3">
        <StatusText key={state.at} status={state.status} message={state.message} />
        <Button type="submit" disabled={pending || !dirty}>
          {pending ? "Guardando…" : "Guardar estilo"}
        </Button>
      </div>
    </form>
  );
}
