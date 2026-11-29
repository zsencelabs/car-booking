"use client";

import { createContext, useContext, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

type RideUpdate = { pending: boolean; update: (changes: Record<string, string | null>) => void; retry: () => void };

const Ctx = createContext<RideUpdate | null>(null);

/** Lets controls on the page change the ride (bags, route) by updating the URL, so the server re-prices it. */
export function RideUpdateProvider({ query, children }: { query: string; children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const update = (changes: Record<string, string | null>) => {
    const p = new URLSearchParams(query);
    for (const [k, v] of Object.entries(changes)) {
      if (v === null || v === "") p.delete(k);
      else p.set(k, v);
    }
    startTransition(() => router.replace(`${pathname}?${p.toString()}`, { scroll: false }));
  };
  const retry = () => startTransition(() => router.refresh());
  return <Ctx value={{ pending, update, retry }}>{children}</Ctx>;
}

/** Null outside a provider, e.g. on the review page where the ride is read-only. */
export const useRideUpdate = () => useContext(Ctx);

/** Dims its children while a new price is loading. */
export function PendingDim({ children }: { children: React.ReactNode }) {
  const ctx = useRideUpdate();
  return (
    <div aria-busy={ctx?.pending || undefined} className={cn("space-y-4 transition-opacity", ctx?.pending && "pointer-events-none opacity-50")}>
      {children}
    </div>
  );
}
