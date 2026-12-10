"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { ArrowDown, Building2, CarFront, ShieldCheck, UserRound } from "lucide-react";
import { EASE, MaskLines } from "@/components/landing/reveal";
import { cn } from "@/lib/utils";

const PATHS = [
  { href: "#riders", icon: UserRound, label: "I want to ride", text: "Book an upfront-priced ride with a verified driver." },
  { href: "#drivers", icon: CarFront, label: "I want to drive", text: "Apply, get verified and take jobs near you." },
  { href: "#fleets", icon: Building2, label: "I run a fleet", text: "List your vehicles and manage your drivers." },
];

export function HowHero() {
  return (
    <section className="dark relative isolate overflow-hidden bg-background text-foreground">
      <div aria-hidden className="absolute -top-40 right-0 -z-10 size-[42rem] rounded-full bg-primary/10 blur-[140px]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(color-mix(in_oklch,var(--foreground)_5%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_oklch,var(--foreground)_5%,transparent)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_top_right,black_20%,transparent_70%)]" />

      <div className="mx-auto grid max-w-site gap-12 px-4 pt-14 pb-16 md:pt-20 md:pb-24 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-16 lg:pt-24 lg:pb-28">
        <div>
          <p className="eyebrow mb-5">How it works</p>
          <h1 className="display text-[2.75rem] md:text-7xl">
            <MaskLines lines={["One platform.", <span key="b" className="text-muted-foreground">Every ride verified.</span>]} />
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.35, ease: EASE }}
            className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground"
          >
            Riders book airport pickups at an upfront price. Verified drivers and fleets carry them out. Rezerve checks everyone before
            they drive, matches every trip and handles the payment, so each side knows exactly what happens next.
          </motion.p>

          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {PATHS.map((p, i) => (
              <motion.a
                key={p.href}
                href={p.href}
                initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.5 + i * 0.08, ease: EASE }}
                className="group flex items-center gap-4 rounded-2xl border bg-card/60 p-4 transition-colors hover:border-primary/50 hover:bg-card sm:flex-col sm:items-stretch sm:gap-0"
              >
                <span className="flex items-center justify-between">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary"><p.icon className="size-4" /></span>
                  <ArrowDown className="hidden size-4 text-muted-foreground transition-transform group-hover:translate-y-0.5 group-hover:text-foreground sm:block" />
                </span>
                <span className="min-w-0 flex-1 sm:mt-4">
                  <span className="block text-sm font-semibold">{p.label}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{p.text}</span>
                </span>
                <ArrowDown className="size-4 shrink-0 text-muted-foreground sm:hidden" />
              </motion.a>
            ))}
          </div>
        </div>

        <PlatformDiagram />
      </div>
    </section>
  );
}

/** Rider ↔ Rezerve ↔ Drivers & fleets, with what flows between them. */
function PlatformDiagram() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, delay: 0.2, ease: EASE }}
      className="relative rounded-[2rem] border bg-card/50 p-5 backdrop-blur md:p-7"
      aria-label="How Rezerve connects riders with drivers and fleets"
      role="img"
    >
      <div className="grid gap-3">
        <Node
          icon={<UserRound className="size-5" />}
          title="Rider"
          lines={["Picks route, time and vehicle class", "Pays by card at booking"]}
        />
        <Flow down="Books & pays" up="Live updates & receipt" />
        <div className="relative overflow-hidden rounded-2xl border border-primary/40 bg-primary/[0.07] p-4 md:p-5">
          <div className="flex items-center gap-3">
            <Image src="/brand/rezerve-mark.png" alt="" width={40} height={40} className="size-10 rounded-xl" />
            <div>
              <p className="font-semibold">Rezerve</p>
              <p className="text-xs text-muted-foreground">The platform in the middle</p>
            </div>
            <ShieldCheck className="ml-auto size-5 text-primary" />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px]">
            {["Verifies everyone", "Matches each trip", "Takes payment"].map((t) => (
              <span key={t} className="rounded-lg border border-primary/20 bg-background/40 px-2 py-2 text-muted-foreground">{t}</span>
            ))}
          </div>
        </div>
        <Flow down="Sends the job" up="Accepts & drives" />
        <div className="grid grid-cols-2 gap-3">
          <Node compact icon={<CarFront className="size-5" />} title="Drivers" lines={["Verified license & record", "Ride pay + 100% of tips"]} />
          <Node compact icon={<Building2 className="size-5" />} title="Fleets" lines={["Approved vehicles", "Assign & pay drivers"]} />
        </div>
      </div>
    </motion.div>
  );
}

function Node({ icon, title, lines, compact }: { icon: React.ReactNode; title: string; lines: string[]; compact?: boolean }) {
  return (
    <div className={cn("rounded-2xl border bg-background/60 p-4", !compact && "flex items-center gap-4")}>
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted">{icon}</span>
      <div className={cn(compact && "mt-3")}>
        <p className="font-semibold">{title}</p>
        <ul className="mt-1 space-y-0.5 text-xs text-muted-foreground">
          {lines.map((l) => <li key={l}>{l}</li>)}
        </ul>
      </div>
    </div>
  );
}

/** Two-way connector between nodes: what goes down, what comes back up. */
function Flow({ down, up }: { down: string; up: string }) {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-2">
      <span className="text-right font-mono text-[11px] text-muted-foreground">↓ {down}</span>
      <span className="relative h-10 w-px overflow-hidden bg-border">
        <motion.span
          className="absolute inset-x-0 h-4 bg-gradient-to-b from-transparent via-primary to-transparent"
          initial={{ top: "-40%" }} animate={{ top: "110%" }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
        />
      </span>
      <span className="font-mono text-[11px] text-muted-foreground">{up} ↑</span>
    </div>
  );
}
