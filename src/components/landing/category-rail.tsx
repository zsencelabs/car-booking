"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Briefcase, ChevronDown, User } from "lucide-react";
import type { VehicleCategory } from "@/types";
import { cn } from "@/lib/utils";
import { EASE, MaskLines } from "./reveal";

const usd = (n: number) => `$${n.toFixed(2)}`;

/** Desktop shows a separate detail card; below this width the picked row opens in place. */
const wide = () => typeof window !== "undefined" && window.matchMedia("(min-width: 64rem)").matches;

export function CategoryRail({ categories }: { categories: VehicleCategory[] }) {
  const [activeId, setActiveId] = useState(categories[0].id);
  const active = categories.find((c) => c.id === activeId) ?? categories[0];
  const rows = useRef<Record<string, HTMLLIElement | null>>({});

  // Phones: opening a lower row closes the one above, which can carry the tapped row
  // up off the screen. Once the swap has settled, bring it back under the site header.
  function pick(id: VehicleCategory["id"]) {
    setActiveId(id);
    if (wide()) return;
    window.setTimeout(() => {
      const el = rows.current[id];
      if (el && el.getBoundingClientRect().top < 96) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 380);
  }

  return (
    <section className="dark relative isolate overflow-hidden bg-background py-12 text-foreground md:py-24 lg:py-32">
      <div className="mx-auto max-w-site px-4">
        <div className="mb-8 flex flex-wrap md:mb-14 items-end justify-between gap-6">
          <div>
            <p className="eyebrow mb-5">02 — The fleet</p>
            <h2 className="display text-4xl md:text-6xl">
              <MaskLines lines={["Six classes.", "One standard."]} />
            </h2>
          </div>
          <Link href="/categories" className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            Compare all vehicles
            <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16">
          <div>
          <ul aria-label="Vehicle classes" className="border-t">
            {categories.map((c, i) => {
              const selected = c.id === activeId;
              return (
                <li key={c.id} ref={(el) => { rows.current[c.id] = el; }} className="scroll-mt-24 border-b md:scroll-mt-28">
                  <button
                    type="button"
                    aria-pressed={selected}
                    aria-expanded={selected}
                    aria-controls={`class-${c.id}`}
                    onMouseEnter={() => { if (wide()) setActiveId(c.id); }}
                    onFocus={() => { if (wide()) setActiveId(c.id); }}
                    onClick={() => pick(c.id)}
                    className="relative flex w-full items-center gap-4 rounded-xl py-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring sm:gap-6 sm:py-5"
                  >
                    {selected && (
                      <motion.span layoutId="cat-hl" className="absolute inset-y-0 -left-4 -right-4 -z-10 rounded-xl bg-muted/60" transition={{ type: "spring", stiffness: 400, damping: 36 }} />
                    )}
                    <span className="w-6 shrink-0 font-mono text-xs text-muted-foreground">0{i + 1}</span>
                    <span aria-hidden className={cn("relative h-9 w-12 shrink-0 overflow-hidden rounded-lg transition-opacity sm:h-10 sm:w-14", selected ? "opacity-100" : "opacity-50")}>
                      <Image src={c.image} alt="" fill sizes="56px" className="object-cover" />
                    </span>
                    <span className={cn("min-w-0 flex-1 truncate text-2xl font-semibold tracking-tight transition-colors sm:text-3xl md:text-4xl", selected ? "text-foreground" : "text-muted-foreground/60")}>
                      {c.name}
                    </span>
                    <span className="hidden font-mono text-sm text-muted-foreground sm:block">base {usd(c.baseFare)}</span>
                    <span className={cn("shrink-0 font-mono text-xs transition-colors", selected ? "text-primary" : "text-muted-foreground")}>{c.eta}</span>
                    <ChevronDown aria-hidden className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-300 lg:hidden", selected && "rotate-180 text-foreground")} />
                  </button>

                  {/* Phones and tablets: the picked class opens right here, so its car is on screen. */}
                  <AnimatePresence initial={false}>
                    {selected && (
                      <motion.div
                        id={`class-${c.id}`}
                        key="details"
                        className="overflow-hidden lg:hidden"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: EASE }}
                      >
                        <div className="pb-6 pt-2">
                          <div className="overflow-hidden rounded-2xl border bg-card">
                            <ClassPhoto category={c} sizes="(min-width: 1024px) 1px, 100vw" />
                            <div className="p-5 pt-1">
                              <ClassDetails category={c} />
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-xs text-muted-foreground lg:hidden">{NOTE}</p>
          </div>

          <div className="hidden lg:sticky lg:top-32 lg:block lg:self-start">
            <div className="overflow-hidden rounded-3xl border bg-card">
              {/* Photo. Every class's photo is mounted so switching on hover never waits on a download. */}
              <div className="relative aspect-[16/10] overflow-hidden">
                {categories.map((c) => (
                  <motion.div
                    key={c.id}
                    aria-hidden={c.id !== active.id}
                    className="absolute inset-0"
                    initial={false}
                    animate={{ opacity: c.id === active.id ? 1 : 0, scale: c.id === active.id ? 1 : 1.06 }}
                    transition={{ duration: 0.6, ease: EASE }}
                  >
                    <Image
                      src={c.image} alt={c.id === active.id ? `${c.name} class: ${c.imageAlt.toLowerCase()}` : ""} fill
                      sizes="(min-width: 1024px) 40vw, 1px" className="object-cover"
                    />
                  </motion.div>
                ))}
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-card via-card/10 to-transparent" />
                <Credit category={active} />
              </div>
              <div className="p-7 pt-2">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3, ease: EASE }}
                  >
                    <ClassDetails category={active} />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">{NOTE}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

const NOTE = "Estimates only. Your price is quoted when you book and confirmed when the ride is completed.";

function Credit({ category: c }: { category: VehicleCategory }) {
  return (
    <a
      href={`https://unsplash.com/@${c.photoCredit.username}?utm_source=rezerve&utm_medium=referral`}
      target="_blank" rel="noopener noreferrer"
      className="absolute right-3 top-3 rounded-full bg-black/45 px-2.5 py-1 text-[10px] text-white/80 backdrop-blur hover:text-white"
    >
      Photo: {c.photoCredit.name} / Unsplash
    </a>
  );
}

/** One class's photo, for the in-place view on phones. */
function ClassPhoto({ category: c, sizes }: { category: VehicleCategory; sizes: string }) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden">
      <Image src={c.image} alt={`${c.name} class: ${c.imageAlt.toLowerCase()}`} fill sizes={sizes} className="object-cover" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-card via-card/10 to-transparent" />
      <Credit category={c} />
    </div>
  );
}

/** What a class offers, and the button to book it. Shared by the phone and desktop views. */
function ClassDetails({ category: c }: { category: VehicleCategory }) {
  return (
    <>
      <p className="eyebrow">{c.name}</p>
      <p className="mt-3 text-lg leading-snug lg:mt-4 lg:text-xl">{c.description}</p>
      <p className="mt-2 text-sm text-muted-foreground">{c.examples}</p>

      <div className="mt-6 space-y-5 lg:mt-8">
        <Capacity label="Passengers" icon={<User className="size-3.5" />} n={c.passengers} max={8} />
        <Capacity label="Luggage" icon={<Briefcase className="size-3.5" />} n={c.luggage} max={8} />
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4 border-t pt-5 font-mono text-sm lg:mt-8 lg:pt-6">
        <div><dt className="text-xs text-muted-foreground">Base</dt><dd className="mt-1">{usd(c.baseFare)}</dd></div>
        <div><dt className="text-xs text-muted-foreground">Per km, first 50 km</dt><dd className="mt-1">{usd(c.perKm)}</dd></div>
      </dl>
      <Link
        href={`/book?categoryId=${c.id}`}
        className="mt-6 flex h-11 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 lg:mt-8"
      >
        Book {c.name}
      </Link>
    </>
  );
}

function Capacity({ label, icon, n, max }: { label: string; icon: React.ReactNode; n: number; max: number }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">{icon}{label}</span>
        <span className="font-mono text-foreground">{n}</span>
      </div>
      <div className="grid grid-cols-8 gap-1.5">
        {Array.from({ length: max }).map((_, i) => (
          <motion.span
            key={i}
            className="h-2 rounded-full"
            initial={false}
            animate={{ backgroundColor: i < n ? "var(--primary)" : "var(--muted)" }}
            transition={{ duration: 0.25, delay: i * 0.03 }}
          />
        ))}
      </div>
    </div>
  );
}
