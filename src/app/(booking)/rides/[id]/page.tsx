import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, CarFront, CheckCircle2, MapPin, Navigation, ReceiptText, ShieldAlert, UserRound, XCircle } from "lucide-react";
import { BookingSkeleton } from "@/components/booking/booking-skeleton";
import { CancelBooking } from "@/components/booking/cancel-booking";
import { PrintReceipt } from "@/components/booking/print-receipt";
import { StatusTimeline } from "@/components/common/status-timeline";
import { buttonVariants } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api/server";
import type { Booking, BookingEvent, BookingStatus } from "@/lib/api/types";
import { requireRole } from "@/lib/auth/session";
import { BOOKING_STATUS, money, when } from "@/lib/format";
import { viewerTimeZone } from "@/lib/time-zone";

export const metadata: Metadata = { title: "Your ride", robots: { index: false } };

/** The normal path of a ride, shown as a timeline. */
const PATH: BookingStatus[] = ["SEARCHING", "DRIVER_ASSIGNED", "DRIVER_EN_ROUTE", "DRIVER_ARRIVED", "IN_PROGRESS", "COMPLETED"];
/** A rider may cancel until the ride starts (matches the API). */
const CANCELLABLE: BookingStatus[] = ["PENDING", "SEARCHING", "AWAITING_PROVIDER", "DRIVER_ASSIGNED", "CONFIRMED", "DRIVER_EN_ROUTE", "DRIVER_ARRIVED"];

async function RideContent({ params }: Pick<PageProps<"/rides/[id]">, "params">) {
  const { id } = await params;
  await requireRole("customer", `/rides/${id}`);
  let booking: Booking, events: BookingEvent[];
  try {
    [booking, events] = await Promise.all([
      api<Booking>(`/bookings/${encodeURIComponent(id)}`),
      api<BookingEvent[]>(`/bookings/${encodeURIComponent(id)}/events`),
    ]);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) notFound();
    throw error;
  }
  const tz = await viewerTimeZone();
  const status = booking.status;
  const cancelled = status === "CANCELLED";
  const current = status === "CONFIRMED" ? "DRIVER_ASSIGNED" : PATH.includes(status) ? status : status === "PAID" ? "COMPLETED" : "SEARCHING";
  const fare = booking.finalFareCents ?? booking.quotedFareCents;

  const finished = status === "COMPLETED" || status === "PAID";
  const round = booking.tripType === "ROUND_TRIP";

  const trip = (
    <aside className="h-fit space-y-4 rounded-2xl border bg-card p-5 text-sm order-first md:order-none md:sticky md:top-28 print:border-0 print:p-0">
      {finished && (
        <div className="flex items-start justify-between gap-3 border-b pb-3">
          <div>
            <h2 className="text-lg font-semibold">Receipt</h2>
            <p className="font-mono text-xs text-muted-foreground">{booking.reference}</p>
          </div>
          <ReceiptText aria-hidden className="size-5 text-muted-foreground" />
        </div>
      )}
      <dl className="space-y-3">
        <div className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-brand-ink" /><div><dt className="text-xs text-muted-foreground">Pickup</dt><dd>{booking.pickupAddress}</dd></div></div>
        <div className="flex gap-3"><Navigation className="mt-0.5 size-4 shrink-0 text-brand-ink" /><div><dt className="text-xs text-muted-foreground">Destination</dt><dd>{booking.dropoffAddress}</dd></div></div>
        <div className="flex gap-3"><CalendarDays className="mt-0.5 size-4 shrink-0 text-brand-ink" /><div><dt className="text-xs text-muted-foreground">{finished ? "Completed" : booking.timing === "IMMEDIATE" ? "Requested" : "Pickup time"}</dt><dd>{when(finished && booking.completedAt ? booking.completedAt : booking.scheduledAt, tz)}</dd></div></div>
      </dl>
      <dl className="space-y-1.5 border-t pt-3">
        <Row label="Vehicle class" value={`${booking.category.name}${round ? " · round trip" : ""}`} />
        {finished && booking.driver && <Row label="Driver" value={booking.driver.user.name} />}
        {finished && booking.vehicle && <Row label="Vehicle" value={`${booking.vehicle.color} ${booking.vehicle.make} ${booking.vehicle.model} · ${booking.vehicle.licensePlate}`} />}
        <Row label="Distance" value={`${booking.distanceKm} km · about ${booking.durationMinutes} min${round ? " each way" : ""}`} />
        <Row label="Passengers" value={String(booking.passengers)} />
      </dl>
      <dl className="space-y-1.5 border-t pt-3">
        {finished && booking.finalFareCents !== null && booking.finalFareCents !== booking.quotedFareCents && <Row label="Upfront price" value={money(booking.quotedFareCents)} />}
        <div className="flex items-baseline justify-between gap-4">
          <dt className="font-medium">{booking.finalFareCents !== null ? "Total fare" : "Upfront price"}</dt>
          <dd className="text-lg font-semibold">{money(fare)}</dd>
        </div>
      </dl>
      {finished
        ? <p className="text-xs text-muted-foreground">Online payment isn&apos;t live yet, so the fare is settled with your driver, not charged through the site.</p>
        : !cancelled && <p className="text-xs text-muted-foreground">You pay after the ride. Nothing is charged through the site.</p>}
      {booking.cancelReason && <p className="border-t pt-3 text-muted-foreground">Reason: {booking.cancelReason}</p>}
      {finished && <PrintReceipt />}
    </aside>
  );

  return (
    <div className="mx-auto max-w-site space-y-6 px-4 py-6 md:space-y-8 md:py-10">
      <div className="flex items-start gap-3">
        {cancelled ? <XCircle className="mt-0.5 size-8 shrink-0 text-muted-foreground md:size-9" /> : <CheckCircle2 className="mt-0.5 size-8 shrink-0 text-emerald-500 md:size-9" />}
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{cancelled ? "Ride cancelled" : status === "SEARCHING" ? "Booking received" : BOOKING_STATUS[status]}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            <span className="font-mono">{booking.reference}</span> · {booking.category.name} · {when(booking.scheduledAt, tz)}
          </p>
        </div>
      </div>

      {/* Phones: the trip and price come first. Desktop: they sit in the right-hand column. */}
      <div className="flex flex-col gap-6 *:min-w-0 md:grid md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:items-start">
        <div className="contents *:min-w-0 md:flex md:flex-col md:gap-6 print:hidden">
          {!cancelled && (
            <div className="rounded-2xl border bg-card p-5 md:p-6">
              <h2 className="mb-4 text-lg font-semibold">Ride status</h2>
              <StatusTimeline steps={PATH.map((s) => BOOKING_STATUS[s])} current={BOOKING_STATUS[current]} done={finished} />
              {status === "SEARCHING" && <p className="mt-4 text-sm text-muted-foreground">We&apos;re offering your ride to verified drivers. This page updates when one accepts; refresh to check.</p>}
            </div>
          )}

          <div className="rounded-2xl border bg-card p-5 md:p-6">
            <h2 className="mb-4 text-lg font-semibold">Your driver and vehicle</h2>
            {booking.driver && booking.vehicle ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-muted"><UserRound className="size-5" /></span>
                  <div className="min-w-0"><p className="truncate font-medium">{booking.driver.user.name}</p><p className="truncate text-sm text-muted-foreground">{booking.provider?.displayName}</p></div>
                </div>
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-muted"><CarFront className="size-5" /></span>
                  <div className="min-w-0"><p className="truncate font-medium">{booking.vehicle.color} {booking.vehicle.make} {booking.vehicle.model}</p><p className="font-mono text-sm text-muted-foreground">{booking.vehicle.licensePlate}</p></div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">{cancelled ? "No driver was assigned." : "You'll see your driver's name, car and plate here once a driver accepts."}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {CANCELLABLE.includes(status) && <CancelBooking id={booking.id} />}
            <Link href="/dashboard/customer?view=rides" className={buttonVariants({ variant: "outline" })}>All my rides</Link>
            <Link href="/safety" className="inline-flex h-10 items-center gap-1.5 px-2 text-sm text-muted-foreground hover:text-foreground"><ShieldAlert className="size-4" /> Safety</Link>
          </div>

          {events.length > 0 && (
            <div className="rounded-2xl border bg-card p-5 md:p-6">
              <h2 className="mb-3 text-lg font-semibold">History</h2>
              <ul className="divide-y text-sm">
                {events.map((e) => (
                  <li key={e.id} className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:justify-between sm:gap-4">
                    <span>{BOOKING_STATUS[e.toStatus]}{e.note ? <span className="text-muted-foreground"> · {e.note}</span> : null}</span>
                    <span className="shrink-0 text-xs text-muted-foreground sm:text-sm">{when(e.createdAt, tz)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {trip}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-right">{value}</dd>
    </div>
  );
}

export default function RidePage({ params }: PageProps<"/rides/[id]">) {
  return (
    <Suspense fallback={<BookingSkeleton />}>
      <RideContent params={params} />
    </Suspense>
  );
}
