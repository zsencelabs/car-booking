import Link from "next/link";
import { ArrowRight, ArrowUp, ChevronDown, FileText, Mail, TriangleAlert } from "lucide-react";
import { BRAND } from "@/lib/config";
import { LegalToc } from "./legal-toc";

/** Remove once counsel has reviewed and approved the legal pages. */
const DRAFT_NOTICE = true;

export type LegalSection = { id: string; title: string; summary?: string; body: React.ReactNode };

/** Body text helpers so the content files stay readable. */
export const P = ({ children }: { children: React.ReactNode }) => <p>{children}</p>;
export const UL = ({ items }: { items: React.ReactNode[] }) => (
  <ul className="space-y-2 pl-5 [&>li]:list-disc [&>li]:pl-1 marker:text-muted-foreground">{items.map((it, i) => <li key={i}>{it}</li>)}</ul>
);
export const B = ({ children }: { children: React.ReactNode }) => <strong className="font-semibold text-foreground">{children}</strong>;
export const TODO = ({ children }: { children: React.ReactNode }) => (
  <mark className="rounded bg-amber-400/25 px-1 text-foreground">[{children}]</mark>
);

export function LegalPage({ title, intro, updated, sections, related }: {
  title: string;
  intro: string;
  updated: string;
  sections: LegalSection[];
  related: { href: string; label: string };
}) {
  const toc = sections.map(({ id, title }) => ({ id, title }));
  return (
    <>
      <section id="top" className="dark relative isolate overflow-hidden bg-background text-foreground">
        <div aria-hidden className="absolute -top-40 right-1/4 -z-10 size-[36rem] rounded-full bg-primary/10 blur-[140px]" />
        <div className="mx-auto max-w-site px-4 pt-10 pb-12 sm:pt-14 md:pt-20 md:pb-16">
          <p className="eyebrow mb-4 sm:mb-5">Legal</p>
          <h1 className="display text-[2.5rem] md:text-6xl lg:text-7xl">{title}</h1>
          <p className="mt-5 max-w-2xl text-muted-foreground md:text-lg">{intro}</p>
          <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
            <span className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5"><FileText className="size-4 text-primary" />Last updated {updated}</span>
            <span className="inline-flex items-center rounded-full border px-3.5 py-1.5 text-muted-foreground">{sections.length} sections</span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-site px-4 py-10 md:py-16">
        {DRAFT_NOTICE && (
          <div role="note" className="mb-10 flex gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm print:hidden md:p-5">
            <TriangleAlert className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <p>
              <span className="font-semibold">Draft for legal review.</span>{" "}
              <span className="text-muted-foreground">This text explains how {BRAND.name} works today in plain language. It hasn&apos;t been reviewed by a lawyer yet, and items in brackets still need to be filled in.</span>
            </p>
          </div>
        )}

        <div className="grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-16">
          <aside className="print:hidden">
            {/* Phones and tablets: a collapsible contents list. */}
            <details className="group rounded-2xl border bg-card lg:hidden">
              <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between px-4 font-medium [&::-webkit-details-marker]:hidden">
                On this page
                <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
              </summary>
              <ol className="border-t px-2 py-2">
                {toc.map((t, n) => (
                  <li key={t.id}>
                    <a href={`#${t.id}`} className="flex min-h-11 items-center gap-3 rounded-lg px-2 text-sm hover:bg-muted">
                      <span className="w-5 font-mono text-xs text-muted-foreground">{String(n + 1).padStart(2, "0")}</span>{t.title}
                    </a>
                  </li>
                ))}
              </ol>
            </details>
            {/* Desktop: stays in view while reading. */}
            <nav aria-label="On this page" className="sticky top-28 hidden lg:block">
              <p className="eyebrow mb-4">On this page</p>
              <LegalToc items={toc} />
            </nav>
          </aside>

          <article className="min-w-0 max-w-[68ch]">
            {sections.map((s, n) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-24 border-b py-8 first:pt-0 last:border-b-0 md:scroll-mt-28 md:py-10">
                <h2 id={`${s.id}-h`} className="flex items-baseline gap-3 text-xl font-semibold tracking-tight md:text-2xl">
                  <span className="font-mono text-sm font-normal text-muted-foreground">{String(n + 1).padStart(2, "0")}</span>
                  <a href={`#${s.id}`} className="hover:underline hover:underline-offset-4">{s.title}</a>
                </h2>
                {s.summary && (
                  <p className="mt-4 rounded-xl border-l-4 border-primary bg-muted/60 px-4 py-3 text-sm">
                    <span className="font-semibold">In short: </span>{s.summary}
                  </p>
                )}
                <div className="mt-4 space-y-4 leading-relaxed text-muted-foreground [&_a]:font-medium [&_a]:text-brand-ink [&_a]:underline-offset-4 hover:[&_a]:underline">
                  {s.body}
                </div>
              </section>
            ))}

            <div className="mt-6 rounded-2xl border bg-card p-5 md:p-7 print:hidden">
              <h2 className="text-lg font-semibold">Questions about this page?</h2>
              <p className="mt-1 text-sm text-muted-foreground">Our support team is happy to explain anything here.</p>
              <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                <a href={`mailto:${BRAND.supportEmail}`} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground"><Mail className="size-4" />{BRAND.supportEmail}</a>
                <Link href="/contact" className="inline-flex h-11 items-center justify-center gap-2 rounded-full border px-5 text-sm font-medium hover:border-primary/50">Contact us</Link>
                <Link href={related.href} className="inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground">{related.label}<ArrowRight className="size-4" /></Link>
              </div>
            </div>
            <a href="#top" className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground print:hidden"><ArrowUp className="size-4" />Back to top</a>
          </article>
        </div>
      </div>
    </>
  );
}
