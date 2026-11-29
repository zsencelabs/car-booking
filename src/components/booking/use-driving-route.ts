"use client";

import { useEffect, useState } from "react";
import type { QuoteRoute } from "@/lib/api/types";

const TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
const KM_PER_MILE = 1.609344;

type Pt = { lat: number; lng: number };

/** Great-circle distance in km. */
function haversineKm(a: Pt, b: Pt) {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Straight-line stand-in, drawn dashed, for when Mapbox doesn't answer. */
function estimate(a: Pt, b: Pt): QuoteRoute {
  // Same road factor, speed and stop allowance as the server's estimate.
  const miles = Math.max(1, Math.round((haversineKm(a, b) / KM_PER_MILE) * 1.3 * 10) / 10);
  return {
    distanceKm: Math.round(miles * KM_PER_MILE * 10) / 10,
    distanceMiles: miles,
    durationMinutes: Math.round((miles / 24) * 60 + 4),
    roundTrip: false,
    via: [],
    geometry: [[a.lng, a.lat], [b.lng, b.lat]],
    estimated: true,
  };
}

/**
 * The driving route between two points, for previewing the ride before it is
 * priced. Fetched from Mapbox Directions in the browser; the server works it
 * out again when quoting.
 */
export function useDrivingRoute(from?: Partial<Pt>, to?: Partial<Pt>) {
  const [route, setRoute] = useState<QuoteRoute>();
  const key = [from?.lat, from?.lng, to?.lat, to?.lng].join(",");

  useEffect(() => {
    if (from?.lat === undefined || from.lng === undefined || to?.lat === undefined || to.lng === undefined) {
      const frame = requestAnimationFrame(() => setRoute(undefined));
      return () => cancelAnimationFrame(frame);
    }
    const a = { lat: from.lat, lng: from.lng };
    const b = { lat: to.lat, lng: to.lng };
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      if (!TOKEN) return setRoute(estimate(a, b));
      try {
        const coords = `${a.lng.toFixed(6)},${a.lat.toFixed(6)};${b.lng.toFixed(6)},${b.lat.toFixed(6)}`;
        const res = await fetch(
          `https://api.mapbox.com/directions/v5/mapbox/driving/${coords}?geometries=geojson&overview=full&access_token=${encodeURIComponent(TOKEN)}`,
          { signal: controller.signal },
        );
        if (!res.ok) throw new Error(String(res.status));
        const body = (await res.json()) as { code?: string; routes?: { distance: number; duration: number; geometry?: { coordinates?: [number, number][] } }[] };
        const r = body.routes?.[0];
        if (body.code !== "Ok" || !r?.geometry?.coordinates?.length) throw new Error(body.code ?? "no route");
        const km = Math.max(KM_PER_MILE, r.distance / 1000);
        setRoute({
          distanceKm: Math.round(km * 10) / 10,
          distanceMiles: Math.round((km / KM_PER_MILE) * 10) / 10,
          durationMinutes: Math.max(1, Math.round(r.duration / 60)),
          roundTrip: false,
          via: [],
          geometry: r.geometry.coordinates,
          estimated: false,
        });
      } catch (error) {
        if ((error as Error).name !== "AbortError") setRoute(estimate(a, b));
      }
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed on the coordinates
  }, [key]);

  return route;
}
