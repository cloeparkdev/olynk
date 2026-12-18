import { ArrowUpRight } from "lucide-react";
import type { PublicLink } from "@/lib/types";

export function LinkList({ links }: { links: PublicLink[] }) {
  if (links.length === 0) return null;

  return (
    <ul className="flex flex-col gap-2.5">
      {links.map((link) => (
        <li key={link.id}>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex h-14 items-center justify-between rounded-xl border bg-card px-5 text-[15px] font-medium transition-colors hover:border-foreground/25 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="truncate">{link.title}</span>
            <ArrowUpRight
              className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
              aria-hidden
            />
          </a>
        </li>
      ))}
    </ul>
  );
}
