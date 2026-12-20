import { accentStyle } from "@/lib/accent";
import { getPublicPage } from "@/lib/data";

/**
 * Aplica el color de acento del creador a su página pública. Lee la misma
 * copia en caché que la página, así que no agrega consultas.
 */
export async function AccentScope({ children, className }: { children: React.ReactNode; className?: string }) {
  const { profile } = await getPublicPage();
  return (
    <div style={accentStyle(profile.accent)} className={className}>
      {children}
    </div>
  );
}
