"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** The sticky contents list on desktop; highlights the section being read. */
export function LegalToc({ items }: { items: { id: string; title: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen.set(e.target.id, e.isIntersecting);
      const first = items.find((i) => seen.get(i.id));
      if (first) setActive(first.id);
    }, { rootMargin: "-120px 0px -60% 0px" });
    for (const i of items) { const el = document.getElementById(i.id); if (el) io.observe(el); }
    return () => io.disconnect();
  }, [items]);

  return (
    <ol className="space-y-0.5 border-l">
      {items.map((i, n) => (
        <li key={i.id}>
          <a
            href={`#${i.id}`}
            aria-current={active === i.id ? "location" : undefined}
            className={cn(
              "-ml-px flex gap-3 border-l-2 py-1.5 pl-4 text-sm transition-colors",
              active === i.id ? "border-primary font-medium text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            <span className="w-5 shrink-0 font-mono text-xs leading-5 text-muted-foreground">{String(n + 1).padStart(2, "0")}</span>
            <span>{i.title}</span>
          </a>
        </li>
      ))}
    </ol>
  );
}
