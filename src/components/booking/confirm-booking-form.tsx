"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, Loader2, Lock } from "lucide-react";
import { CardPayment } from "@/components/payments/card-payment";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createBooking, syncPayment } from "@/lib/bookings/actions";
import { money } from "@/lib/format";
import type { PayNow } from "@/lib/payments";

/**
 * Books the quoted ride. The price comes from the signed quote, so it can't be changed here.
 * With online payment on (`pay`), booking then opens the card form for what's due now: the
 * full fare, or the deposit with the balance charged after the ride.
 * On phones the button sits in a bar pinned to the bottom of the screen, with the price
 * beside it, so the rider can read the trip above and confirm without hunting for it.
 */
export function ConfirmBookingForm({ quoteToken, fareLabel, fareCents, pay }: { quoteToken: string; fareLabel: string; fareCents: number; pay: PayNow | null }) {
  const router = useRouter();
  const [state, action, pending] = useActionState(createBooking, undefined);
  const dueNow = pay?.nowCents ?? fareCents;
  const caption = pay?.mode === "DEPOSIT" ? `${pay.percent}% deposit now` : fareLabel;

  if (state?.ok && state.payment.clientSecret) {
    const { bookingId } = state;
    return (
      <section className="h-fit space-y-4 rounded-2xl border bg-card p-5 md:sticky md:top-24 md:p-6">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold"><CreditCard className="size-5" /> Pay to confirm</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your ride is held for 30 minutes. It goes to drivers as soon as this payment is through.
          </p>
        </div>
        <PayBreakdown pay={pay} fareCents={fareCents} />
        <CardPayment
          clientSecret={state.payment.clientSecret}
          amountCents={state.payment.amountCents}
          label="Pay"
          returnPath={`/rides/${bookingId}?paid=1`}
          sticky={{ caption }}
          onPaid={async () => {
            await syncPayment(bookingId);
            router.push(`/rides/${bookingId}?paid=1`);
          }}
        />
      </section>
    );
  }

  return (
    <form action={action} className="h-fit space-y-4 rounded-2xl border bg-card p-5 md:sticky md:top-24 md:p-6">
      <input type="hidden" name="quoteToken" value={quoteToken} />
      <div>
        <h2 className="text-lg font-semibold">Confirm your booking</h2>
        <p className="mt-1 flex items-start gap-2 text-sm text-muted-foreground">
          <Lock className="mt-0.5 size-4 shrink-0" />
          {!pay
            ? "You pay your driver after the ride. No card is needed to book."
            : pay.mode === "FULL"
              ? "You pay the full fare now, securely by card. Cancel before a driver accepts for a full refund."
              : `You pay a ${pay.percent}% deposit now. The rest goes on the same card when the ride ends. Cancel before a driver accepts for a full refund.`}
        </p>
      </div>
      <div className="hidden border-y py-3 md:block">
        <div className="flex items-baseline justify-between">
          <span className="text-sm">{fareLabel}</span>
          <span className="text-xl font-semibold">{money(fareCents)}</span>
        </div>
        {pay && <PayBreakdown pay={pay} fareCents={fareCents} className="mt-2" />}
      </div>
      {pay && <PayBreakdown pay={pay} fareCents={fareCents} className="md:hidden" />}
      <div className="space-y-1.5">
        <Label htmlFor="notes">Notes for your driver (optional)</Label>
        <Textarea id="notes" name="notes" rows={3} maxLength={500} placeholder="Gate code, terminal, luggage..." />
      </div>
      {state && !state.ok && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p>}
      <p className="text-xs text-muted-foreground">By booking you agree to the <a href="/terms" target="_blank" className="underline underline-offset-4">terms</a>. You can cancel from the ride page before your ride starts.</p>

      <div data-sticky-cta className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-12px_rgb(0_0_0/0.15)] backdrop-blur-md md:static md:z-auto md:block md:border-0 md:bg-transparent md:p-0 md:shadow-none md:backdrop-blur-none">
        <div className="min-w-0 flex-1 md:hidden">
          <p className="truncate text-xs text-muted-foreground">{pay ? (pay.mode === "DEPOSIT" ? `Due now · ${pay.percent}% deposit` : "Due now") : fareLabel}</p>
          <p className="text-lg font-semibold leading-tight">{money(dueNow)}</p>
        </div>
        <Button type="submit" size="lg" className="shrink-0 px-6 text-base md:w-full" disabled={pending}>
          {pending && <Loader2 aria-hidden className="size-4 animate-spin" />}
          {pending ? "Booking..." : pay ? "Continue to payment" : "Confirm booking"}
        </Button>
      </div>
    </form>
  );
}

/** Due now, and (deposit) what's charged after the ride. */
function PayBreakdown({ pay, fareCents, className }: { pay: PayNow | null; fareCents: number; className?: string }) {
  if (!pay) return null;
  return (
    <dl className={`space-y-1 text-sm ${className ?? ""}`}>
      <div className="flex justify-between font-medium"><dt>Due now{pay.mode === "DEPOSIT" ? ` (${pay.percent}% deposit)` : ""}</dt><dd>{money(pay.nowCents)}</dd></div>
      {pay.mode === "DEPOSIT" && <div className="flex justify-between text-muted-foreground"><dt>After the ride, same card</dt><dd>{money(pay.laterCents)}</dd></div>}
      {pay.mode === "DEPOSIT" && <div className="flex justify-between text-muted-foreground"><dt>Total fare</dt><dd>{money(fareCents)}</dd></div>}
    </dl>
  );
}
