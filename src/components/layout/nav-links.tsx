"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SheetClose } from "@/components/ui/sheet";
import { MAIN_NAV } from "@/lib/config";
import { cn } from "@/lib/utils";

/** A nav item is current on its own page and anything under it (/categories/suv → Vehicles). */
function useIsActive() {
  const pathname = usePathname();
  return (href: string) => pathname === href || pathname.startsWith(`${href}/`);
}

export function DesktopNavLinks() {
  const isActive = useIsActive();
  return MAIN_NAV.map((l) => {
    const active = isActive(l.href);
    return (
      <Link
        key={l.href}
        href={l.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "relative py-2 transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:mx-auto after:h-0.5 after:rounded-full after:bg-primary after:transition-all",
          active ? "text-foreground after:w-full" : "text-muted-foreground after:w-0 hover:text-foreground",
        )}
      >
        {l.label}
      </Link>
    );
  });
}

export function MobileNavLinks() {
  const isActive = useIsActive();
  return MAIN_NAV.map((l) => {
    const active = isActive(l.href);
    return (
      <SheetClose
        nativeButton={false}
        key={l.href}
        render={
          <Link
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-colors",
              active ? "bg-muted font-semibold text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          />
        }
      >
        {l.label}
        {active && <span aria-hidden className="size-2 rounded-full bg-primary" />}
      </SheetClose>
    );
  });
}
