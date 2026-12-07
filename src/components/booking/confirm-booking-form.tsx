"use client";

import { useActionState } from "react";
import { Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createBooking } from "@/lib/bookings/actions";
import { money } from "@/lib/format";

/**
 * Books the quoted ride. The price comes from the signed quote, so it can't be changed here.
 * On phones the button sits in a bar pinned to the bottom of the screen, with the price
 * beside it, so the rider can read the trip above and confirm without hunting for it.
 */
export function ConfirmBookingForm({ quoteToken, fareLabel, fareCents }: { quoteToken: string; fareLabel: string; fareCents: number }) {
  const [state, action, pending] = useActionState(createBooking, undefined);

  return (
    <form action={action} className="h-fit space-y-4 rounded-2xl border bg-card p-5 md:sticky md:top-24 md:p-6">
      <input type="hidden" name="quoteToken" value={quoteToken} />
      <div>
        <h2 className="text-lg font-semibold">Confirm your booking</h2>
        <p className="mt-1 flex items-start gap-2 text-sm text-muted-foreground">
          <Lock className="mt-0.5 size-4 shrink-0" />
          You pay after the ride. Online payment isn&apos;t live yet, so no card is needed and nothing is charged through the site.
        </p>
      </div>
      <div className="hidden items-baseline justify-between border-y py-3 md:flex">
        <span className="text-sm">{fareLabel}</span>
        <span className="text-xl font-semibold">{money(fareCents)}</span>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="notes">Notes for your driver (optional)</Label>
        <Textarea id="notes" name="notes" rows={3} maxLength={500} placeholder="Gate code, terminal, luggage..." />
      </div>
      {state && !state.ok && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p>}
      <p className="text-xs text-muted-foreground">By booking you agree to the <a href="/terms" target="_blank" className="underline underline-offset-4">terms</a>. You can cancel from the ride page before your ride starts.</p>

      <div data-sticky-cta className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-12px_rgb(0_0_0/0.15)] backdrop-blur-md md:static md:z-auto md:block md:border-0 md:bg-transparent md:p-0 md:shadow-none md:backdrop-blur-none">
        <div className="min-w-0 flex-1 md:hidden">
          <p className="truncate text-xs text-muted-foreground">{fareLabel}</p>
          <p className="text-lg font-semibold leading-tight">{money(fareCents)}</p>
        </div>
        <Button type="submit" size="lg" className="shrink-0 px-6 text-base md:w-full" disabled={pending}>
          {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
          {pending ? "Booking..." : "Confirm booking"}
        </Button>
      </div>
    </form>
  );
}
