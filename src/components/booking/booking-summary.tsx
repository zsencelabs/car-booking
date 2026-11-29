import { CalendarDays, MapPin, Navigation, Users } from "lucide-react";
import { MapPlaceholder } from "@/components/common/map-placeholder";
import type { QuoteRoute } from "@/lib/api/types";
import { tripLabel } from "@/lib/booking";
import { money } from "@/lib/format";
import type { BookingDraft } from "@/types";
import { RouteMap } from "./route-map";

/** The ride being booked. Route and price appear once the server has quoted it. */
export function BookingSummary({ draft, route, fare, editable }: {
  draft: BookingDraft;
  route?: QuoteRoute;
  fare?: { label: string; cents: number };
  /** Let the rider drag the route on the map (the vehicles step). */
  editable?: boolean;
}) {
  const round = draft.tripType === "round-trip";
  return (
    <aside className="space-y-4 rounded-2xl border bg-card p-5">
      {route?.geometry && draft.pickupLat !== undefined && draft.pickupLng !== undefined && draft.destinationLat !== undefined && draft.destinationLng !== undefined ? (
        <RouteMap
          geometry={route.geometry}
          via={route.via ?? []}
          estimated={route.estimated ?? false}
          pickup={{ lat: draft.pickupLat, lng: draft.pickupLng }}
          destination={{ lat: draft.destinationLat, lng: draft.destinationLng }}
          editable={editable}
        />
      ) : (
        <MapPlaceholder pickup={draft.pickup} destination={draft.destination} />
      )}
      <dl className="space-y-3 text-sm">
        <div className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-brand-ink" /><div><dt className="text-xs text-muted-foreground">Pickup</dt><dd>{draft.pickup || "—"}</dd></div></div>
        <div className="flex gap-3"><Navigation className="mt-0.5 size-4 shrink-0 text-brand-ink" /><div><dt className="text-xs text-muted-foreground">Destination</dt><dd>{draft.destination || "—"}</dd></div></div>
        <div className="flex gap-3"><CalendarDays className="mt-0.5 size-4 shrink-0 text-brand-ink" /><div><dt className="text-xs text-muted-foreground">{tripLabel(draft.tripType)}</dt><dd>{draft.tripType === "immediate" ? "As soon as possible" : draft.date ? `${draft.date} at ${draft.time}` : "Choose a date and time"}</dd></div></div>
        <div className="flex gap-3"><Users className="mt-0.5 size-4 shrink-0 text-brand-ink" /><div><dt className="text-xs text-muted-foreground">Group</dt><dd>{draft.passengers} {draft.passengers === 1 ? "passenger" : "passengers"} · {draft.bags ?? 0} {draft.bags === 1 ? "bag" : "bags"}</dd></div></div>
      </dl>
      {route && <div className="border-t pt-3 text-sm text-muted-foreground">{route.distanceKm} km · about {route.durationMinutes} min{round ? " each way" : ""}{route.via?.length ? ` · via ${route.via.length} ${route.via.length === 1 ? "stop" : "stops"}` : ""}</div>}
      {fare && (
        <div className="space-y-1 border-t pt-3 text-sm">
          <div className="flex justify-between"><span>{fare.label}{round ? " (round trip)" : ""}</span><span className="font-semibold">{money(fare.cents)}</span></div>
          <p className="text-xs text-muted-foreground">Upfront price from dropoff. Online payment isn&apos;t live yet, so you won&apos;t be charged through the site.</p>
        </div>
      )}
    </aside>
  );
}
