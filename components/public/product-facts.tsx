import { CalendarIcon, FileIcon, SizeIcon } from "@/components/icons";
import { getProductFacts } from "@/lib/product-facts";
import { cn } from "@/lib/utils";

/** Tipo, peso y fecha del archivo real. compact: sin fecha, para tarjetas chicas. */
export async function ProductFacts({
  productId,
  compact = false,
  className,
}: {
  productId: string;
  compact?: boolean;
  className?: string;
}) {
  const facts = await getProductFacts(productId);
  const items = [
    { Icon: FileIcon, text: facts?.type },
    { Icon: SizeIcon, text: facts?.size },
    { Icon: CalendarIcon, text: compact ? null : facts?.updated },
  ].filter((item) => item.text);
  if (items.length === 0) return null;

  return (
    <ul
      className={cn(
        "flex flex-wrap gap-y-2 font-medium text-muted-foreground",
        compact ? "gap-x-3 text-sm" : "gap-x-5 text-base",
        className,
      )}
    >
      {items.map(({ Icon, text }) => (
        <li key={text} className="flex items-center gap-1.5 whitespace-nowrap">
          <Icon size={compact ? 17 : 20} aria-hidden /> {text}
        </li>
      ))}
    </ul>
  );
}
