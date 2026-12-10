"use client";

import { useRef } from "react";
import { motion, useInView } from "motion/react";
import { Check } from "lucide-react";
import { EASE } from "@/components/landing/reveal";
import { LIFECYCLE_STEPS } from "@/lib/mock/content";

/** The statuses a booking moves through, as the rider sees them on the ride page. */
export function RideTimeline() {
  const ref = useRef<HTMLOListElement>(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  const n = LIFECYCLE_STEPS.length;

  return (
    <ol ref={ref} className="relative grid gap-8 lg:grid-cols-5 lg:gap-6">
      {/* the track: vertical on phones, horizontal on desktop */}
      <span aria-hidden className="absolute top-3 bottom-3 left-[11px] w-px bg-border lg:top-[11px] lg:right-[10%] lg:bottom-auto lg:left-[10%] lg:h-px lg:w-auto" />
      <motion.span
        aria-hidden
        className="absolute top-3 left-[11px] w-px origin-top bg-primary lg:hidden"
        style={{ height: "calc(100% - 1.5rem)" }}
        initial={{ scaleY: 0 }} animate={{ scaleY: inView ? 1 : 0 }} transition={{ duration: 1.6, ease: EASE }}
      />
      <motion.span
        aria-hidden
        className="absolute top-[11px] left-[10%] hidden h-px w-[80%] origin-left bg-primary lg:block"
        initial={{ scaleX: 0 }} animate={{ scaleX: inView ? 1 : 0 }} transition={{ duration: 1.6, ease: EASE }}
      />

      {LIFECYCLE_STEPS.map((s, i) => (
        <motion.li
          key={s.status}
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.15 + (i * 1.4) / n, ease: EASE }}
          className="relative flex gap-4 pl-0 lg:flex-col lg:items-center lg:text-center"
        >
          <span className="relative z-10 grid size-6 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground ring-4 ring-background">
            {i === n - 1 ? <Check className="size-3.5" strokeWidth={3} /> : <span className="font-mono text-[10px] font-semibold">{i + 1}</span>}
          </span>
          <div className="lg:mt-5">
            <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-2.5 py-1 font-mono text-[11px] text-brand-ink">
              <span className="size-1.5 rounded-full bg-primary" />{s.status}
            </span>
            <h3 className="mt-3 text-lg font-semibold tracking-tight">{s.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
          </div>
        </motion.li>
      ))}
    </ol>
  );
}
