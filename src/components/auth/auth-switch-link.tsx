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

/** Tells a rider who was booking that they'll come straight back to their ride. */
export function BookingReturnNote() {
  const next = useReturnPath();
  if (!next?.startsWith("/book")) return null;
  return (
    <p className="mb-6 rounded-xl border border-lime-500/40 bg-lime-400/10 px-4 py-3 text-sm">
      Log in or create an account to finish booking your ride. We&apos;ll bring you straight back to it.
    </p>
  );
}
