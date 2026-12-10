import Link from "next/link";
import { ArrowUpRight, Building2, CarFront, Check, UserRound } from "lucide-react";
import { Reveal } from "@/components/landing/reveal";
import { VERIFICATION_CHECKS } from "@/lib/mock/content";
import { SectionHead } from "./section-head";

const ICONS = { Driver: UserRound, Vehicle: CarFront, Provider: Building2 } as const;
const WHO = { Driver: "Every driver", Vehicle: "Every vehicle", Provider: "Every fleet" } as const;

/** What Rezerve checks before anyone can take a ride. */
export function SafetyGrid() {
  return (
    <section id="safety" className="scroll-mt-32 py-16 md:py-24 lg:py-32">
      <div className="mx-auto max-w-site px-4">
        <SectionHead
          eyebrow="06 — Safety"
          lines={["Checked before", "the first ride."]}
          intro="Nobody drives until every check passes. Documents are tracked for expiry, and a lapsed license, registration or insurance policy takes that driver or vehicle off dispatch until it's renewed."
        />
        <div className="grid gap-4 md:grid-cols-3 md:gap-6">
          {VERIFICATION_CHECKS.map((g, i) => {
            const Icon = ICONS[g.group as keyof typeof ICONS];
            return (
              <Reveal key={g.group} delay={i * 0.08} className="rounded-3xl border bg-card p-6 md:p-7">
                <span className="grid size-11 place-items-center rounded-2xl bg-primary/15 text-brand-ink"><Icon className="size-5" /></span>
                <h3 className="mt-5 text-lg font-semibold tracking-tight">{WHO[g.group as keyof typeof WHO]}</h3>
                <ul className="mt-4 space-y-2.5">
                  {g.items.map((item) => (
                    <li key={item} className="flex items-center gap-3 text-sm">
                      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="size-3" strokeWidth={3} /></span>
                      {item}
                    </li>
                  ))}
                </ul>
              </Reveal>
            );
          })}
        </div>
        <Link href="/safety" className="group mt-8 inline-flex items-center gap-1.5 text-sm font-medium">
          How we keep rides safe
          <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </section>
  );
}
