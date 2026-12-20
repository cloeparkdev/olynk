/**
 * Color de acento de la página pública. Solo cambia --brand (botón Comprar,
 * etiquetas, degradados); fondo, tarjetas y textos siguen iguales, así la
 * página nunca queda ilegible.
 */
export const ACCENT_PRESETS = [
  { value: "#6b63ff", label: "Indigo" },
  { value: "#3b82f6", label: "Azul" },
  { value: "#10b981", label: "Verde" },
  { value: "#f59e0b", label: "Ámbar" },
  { value: "#ec4899", label: "Rosa" },
  { value: "#ef4444", label: "Rojo" },
  { value: "#a855f7", label: "Violeta" },
  { value: "contrast", label: "Blanco y negro" },
] as const;

export const DEFAULT_ACCENT = "#6b63ff";

export function isAccent(value: string): boolean {
  return value === "contrast" || /^#[0-9a-f]{6}$/.test(value);
}

function hexToRgb(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function hexToHslTriplet(hex: string): string {
  const [r, g, b] = hexToRgb(hex).map((c) => c / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return `${Math.round(h)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

/** true si sobre ese color se lee mejor texto negro que blanco (WCAG). */
export function prefersDarkText(hex: string): boolean {
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = hexToRgb(hex).map(lin);
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  // Contraste contra blanco vs. contra negro.
  return (luminance + 0.05) / 0.05 > 1.05 / (luminance + 0.05);
}

/** Variables CSS para aplicar el acento a un bloque de la página. */
export function accentStyle(accent: string | null | undefined): React.CSSProperties | undefined {
  if (!accent || !isAccent(accent) || accent === DEFAULT_ACCENT) return undefined;
  if (accent === "contrast") {
    return {
      "--brand": "var(--foreground)",
      "--brand-foreground": "var(--background)",
      "--ring": "var(--foreground)",
    } as React.CSSProperties;
  }
  const hsl = hexToHslTriplet(accent);
  return {
    "--brand": hsl,
    "--brand-foreground": prefersDarkText(accent) ? "0 0% 6%" : "0 0% 100%",
    "--ring": hsl,
  } as React.CSSProperties;
}
