"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export const HOW_SECTIONS = [
  { id: "riders", label: "Riders" },
  { id: "after", label: "After you book" },
  { id: "pricing", label: "Pricing & payment" },
  { id: "drivers", label: "Drivers" },
  { id: "fleets", label: "Fleets" },
  { id: "safety", label: "Safety" },
  { id: "faq", label: "FAQ" },
] as const;

/** Jump links that stick under the site header; the pill for the section on screen is highlighted. */
export function SectionNav() {
  const [active, setActive] = useState<string>(HOW_SECTIONS[0].id);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const seen = new Map<string, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting);
        const first = HOW_SECTIONS.find((s) => seen.get(s.id));
        // Above the first section (in the hero) the first pill stays current.
        if (first) setActive(first.id);
        else if (scrollY < (document.getElementById(HOW_SECTIONS[0].id)?.offsetTop ?? 0)) setActive(HOW_SECTIONS[0].id);
      },
      // The band just below the sticky bars decides which section is "current".
      { rootMargin: "-140px 0px -55% 0px" },
    );
    for (const s of HOW_SECTIONS) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  // Phones: keep the active pill scrolled into view inside the bar.
  useEffect(() => {
    const pill = bar.current?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    const el = bar.current;
    if (!pill || !el) return;
    const left = pill.offsetLeft - el.clientWidth / 2 + pill.clientWidth / 2;
    el.scrollTo({ left, behavior: "smooth" });
  }, [active]);

  return (
    <nav aria-label="On this page" className="sticky top-16 z-30 border-b bg-background/85 backdrop-blur md:top-20">
      <div ref={bar} className="mx-auto flex max-w-site gap-1 overflow-x-auto px-4 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {HOW_SECTIONS.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            data-id={s.id}
            aria-current={active === s.id ? "location" : undefined}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-1.5 text-sm transition-colors",
              active === s.id ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {s.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
