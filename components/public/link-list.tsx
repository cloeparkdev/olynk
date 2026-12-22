import { ExternalIcon } from "@/components/icons";
import { PlatformIcon } from "@/components/platform-icon";
import type { PublicLink } from "@/lib/types";
import { cn } from "@/lib/utils";

export function LinkList({ links }: { links: PublicLink[] }) {
  if (links.length === 0) return null;

  return (
    <ul className={cn("grid gap-3", links.length > 1 && "md:grid-cols-2")}>
      {links.map((link) => (
        <li key={link.id}>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            data-ripple
            className="group flex h-[68px] items-center gap-3.5 rounded-2xl bg-card pl-3 pr-5 text-[17px] font-medium transition-[background-color,transform] duration-150 hover:bg-secondary active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground transition-colors group-hover:bg-accent">
              <PlatformIcon url={link.url} size={20} />
            </span>
            <span className="min-w-0 flex-1 truncate">{link.title}</span>
            <ExternalIcon
              size={18}
              className="shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
              aria-hidden
            />
          </a>
        </li>
      ))}
    </ul>
  );
}
