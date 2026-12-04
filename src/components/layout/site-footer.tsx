import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { BRAND, FOOTER_NAV } from "@/lib/config";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";

async function CurrentYear() {
  "use cache";
  return new Date().getFullYear();
}

const LEGAL = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/contact", label: "Contact" },
] as const;

/** Always dark, to frame the silver crest and follow on from the dark sections above it. */
export function SiteFooter() {
  const contact = [
    { icon: Mail, label: BRAND.supportEmail, href: `mailto:${BRAND.supportEmail}` },
    { icon: Phone, label: BRAND.supportPhone, href: `tel:${BRAND.supportPhone.replace(/[^\d+]/g, "")}` },
  ];

  return (
    <footer className="dark relative isolate mt-auto overflow-hidden border-t bg-background text-foreground">
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_15%_0%,color-mix(in_oklch,var(--foreground)_8%,transparent),transparent_70%)]" />
        <div className="grain absolute inset-0 opacity-[0.05]" />
      </div>

      <div className="mx-auto max-w-site px-4 pt-16 md:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr] lg:gap-20">
          {/* brand */}
          <div className="max-w-sm">
            <Logo />
            <p className="mt-6 text-[15px] leading-relaxed text-muted-foreground">{BRAND.tagline}</p>

            <ul className="mt-6 space-y-2.5 text-sm">
              {contact.map(({ icon: Icon, label, href }) => (
                <li key={href}>
                  <a href={href} className="inline-flex items-center gap-2.5 text-muted-foreground transition-colors hover:text-foreground">
                    <Icon aria-hidden className="size-4" />{label}
                  </a>
                </li>
              ))}
              <li className="inline-flex items-center gap-2.5 text-muted-foreground">
                <MapPin aria-hidden className="size-4" />Serving the {BRAND.market}
              </li>
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/book" className={cn(buttonVariants(), "h-11 rounded-full px-6")}>
                Book a ride <ArrowUpRight aria-hidden className="size-4" />
              </Link>
              <Link href="/drivers/register" className={cn(buttonVariants({ variant: "outline" }), "h-11 rounded-full px-6")}>
                Drive with us
              </Link>
            </div>
          </div>

          {/* links */}
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4">
            {Object.entries(FOOTER_NAV).map(([title, links]) => (
              <div key={title}>
                <h3 className="eyebrow mb-5">{title}</h3>
                <ul className="space-y-3.5 text-sm">
                  {links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-foreground/80 underline-offset-4 transition-colors hover:text-foreground hover:underline">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* oversized wordmark, echoing the ribbon on the crest */}
        <p aria-hidden className="pointer-events-none mt-16 select-none whitespace-nowrap text-center text-[clamp(3.5rem,14vw,12.5rem)] font-semibold uppercase leading-[0.8] tracking-[0.12em] text-foreground/[0.05] md:mt-20">
          {BRAND.name}
        </p>
      </div>

      <div className="border-t">
        <div className="mx-auto flex max-w-site flex-col gap-3 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© <Suspense fallback={null}><CurrentYear /></Suspense> {BRAND.name}. All rights reserved.</p>
          <ul className="flex gap-6">
            {LEGAL.map((l) => (
              <li key={l.href}><Link href={l.href} className="transition-colors hover:text-foreground">{l.label}</Link></li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
