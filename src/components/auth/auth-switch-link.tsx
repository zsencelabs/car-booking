"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { safeReturnPath } from "@/lib/auth/roles";

/** The page to return to after signing in or up, kept as `?next=`. */
function useReturnPath() {
  return safeReturnPath(useSearchParams().get("next"));
}

/**
 * Link between Log in and Create account that keeps `?next=`, so someone
 * part way through booking still gets back to their ride either way.
 */
export function AuthSwitchLink({ href, children }: { href: "/login" | "/register"; children: React.ReactNode }) {
  const next = useReturnPath();
  return (
    <Link href={next ? `${href}?next=${encodeURIComponent(next)}` : href} className="font-medium text-brand-ink hover:underline">
      {children}
    </Link>
  );
}

