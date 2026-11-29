"use client";

import "mapbox-gl/dist/mapbox-gl.css";
import { useEffect, useRef, useState } from "react";
import type { GeoJSONSource, Map as MapboxMap, Marker } from "mapbox-gl";
import { useTheme } from "next-themes";
import { Loader2, MapPinOff, X } from "lucide-react";
import { MapPlaceholder } from "@/components/common/map-placeholder";
import { cn } from "@/lib/utils";
import { useRideUpdate } from "./ride-update";

const TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
const LINE = "#a3e635";
const CASING = "#1a2e05";

type Pt = { lat: number; lng: number };
type Mapbox = typeof import("mapbox-gl").default;

const styleFor = (dark: boolean) => `mapbox://styles/mapbox/${dark ? "dark-v11" : "light-v11"}`;

function boundsOf(points: [number, number][]): [[number, number], [number, number]] {
  const lngs = points.map((p) => p[0]);
  const lats = points.map((p) => p[1]);
  return [[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]];
}

const lineData = (geometry: [number, number][]) => ({
  type: "Feature" as const,
  properties: {},
  geometry: { type: "LineString" as const, coordinates: geometry },
});

function pin(kind: "pickup" | "destination" | "destination-drag" | "stop") {
  const el = document.createElement("div");
  el.className = {
    pickup: "size-4 rounded-full border-[3px] border-white bg-neutral-900 shadow-md",
    destination: "size-4 rounded-sm border-[3px] border-neutral-900 bg-lime-400 shadow-md",
    "destination-drag": "size-6 cursor-grab rounded-full border-[3px] border-neutral-900 bg-lime-400 shadow-lg ring-4 ring-lime-400/30 active:cursor-grabbing",
    stop: "size-2.5 rounded-full border-2 border-neutral-900 bg-white",
  }[kind];
  return el;
}

type Place = { address: string; countryCode: string | null };
type Props = { name?: string; full_address?: string; place_formatted?: string; country_code?: string; context?: { country?: { country_code?: string } } };

/** The first feature from a Mapbox reverse lookup, or null when it found nothing. */
async function reverseLookup(endpoint: string, { lat, lng }: Pt, token: string): Promise<Place | null> {
  try {
    const url = new URL(endpoint);
    url.search = new URLSearchParams({ longitude: String(lng), latitude: String(lat), language: "en", access_token: token }).toString();
    const res = await fetch(url);
    if (!res.ok) return null;
    const body = (await res.json()) as { features?: { properties: Props }[] };
    const p = body.features?.[0]?.properties;
    if (!p) return null;
    const address = p.full_address ?? [p.name, p.place_formatted].filter(Boolean).join(", ");
    if (address.length < 3) return null;
    const code = p.context?.country?.country_code ?? p.country_code;
    return { address: address.slice(0, 300), countryCode: code ? code.toUpperCase() : null };
  } catch {
    return null;
  }
}

/**
 * The address and country at a point. Tries the same search the address box
 * uses, which knows streets and places; away from those it finds nothing, so
 * then the geocoder names the town, region or country instead.
 */
async function placeAt(point: Pt, token: string): Promise<Place> {
  return (
    (await reverseLookup("https://api.mapbox.com/search/searchbox/v1/reverse", point, token)) ??
    (await reverseLookup("https://api.mapbox.com/search/geocode/v6/reverse", point, token)) ??
    { address: `Dropped pin near ${point.lat.toFixed(5)}, ${point.lng.toFixed(5)}`, countryCode: null }
  );
}

/** Rides are offered only here; the server checks this too. */
const SERVICE_COUNTRY = "US";

/**
 * The real driving route on a Mapbox map. When `editable`, the rider can drag
 * the green destination pin to a new drop-off; the address, route and price
 * are then worked out again on the server.
 */
export function RouteMap(props: { geometry: [number, number][]; pickup: Pt; destination: Pt; via: Pt[]; editable?: boolean; estimated?: boolean }) {
  if (!TOKEN || props.geometry.length < 2) return <MapPlaceholder />;
  return <LiveMap {...props} token={TOKEN} />;
}

function LiveMap({ geometry, pickup, destination, via, editable = false, estimated = false, token }: {
  geometry: [number, number][]; pickup: Pt; destination: Pt; via: Pt[]; editable?: boolean; estimated?: boolean; token: string;
}) {
  const ride = useRideUpdate();
  const { resolvedTheme } = useTheme();
  const box = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapboxMap | null>(null);
  const glRef = useRef<Mapbox | null>(null);
  const markers = useRef<Marker[]>([]);
  const darkStyle = useRef(false);
  const initialGeometry = useRef(geometry);
  const estimatedRef = useRef(estimated);
  const [ready, setReady] = useState(false);
  const [looking, setLooking] = useState(false);
  const [outside, setOutside] = useState(false);
  // The "outside the US" banner hides itself after a few seconds.
  useEffect(() => {
    if (!outside) return;
    const timer = setTimeout(() => setOutside(false), 6000);
    return () => clearTimeout(timer);
  }, [outside]);
  // Read by the pin's drag handler; kept in refs so a re-render while the price
  // loads doesn't rebuild the markers and snap the pin back.
  const rideRef = useRef(ride);
  const viaRef = useRef(via);
  useEffect(() => {
    rideRef.current = ride;
    viaRef.current = via;
  });
  const viaKey = via.map((s) => `${s.lat},${s.lng}`).join(";");

  // Create the map once.
  useEffect(() => {
    let map: MapboxMap | undefined;
    let cancelled = false;
    import("mapbox-gl").then(({ default: mapboxgl }) => {
      if (cancelled || !box.current) return;
      mapboxgl.accessToken = token;
      glRef.current = mapboxgl;
      darkStyle.current = document.documentElement.classList.contains("dark");
      map = new mapboxgl.Map({
        container: box.current,
        style: styleFor(darkStyle.current),
        bounds: boundsOf(initialGeometry.current),
        fitBoundsOptions: { padding: 48 },
      });
      mapRef.current = map;
      map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");
      // Runs on first load and again after a theme change swaps the style.
      map.on("style.load", () => {
        const m = map!;
        m.addSource("route", { type: "geojson", data: lineData(initialGeometry.current) });
        m.addLayer({ id: "route-casing", type: "line", source: "route", layout: { "line-join": "round", "line-cap": "round" }, paint: { "line-color": CASING, "line-width": 8 } });
        m.addLayer({ id: "route-line", type: "line", source: "route", layout: { "line-join": "round", "line-cap": "round" }, paint: { "line-color": LINE, "line-width": 5 } });
        if (estimatedRef.current) m.setPaintProperty("route-line", "line-dasharray", [1, 2]);
        setReady(true);
      });
    });
    return () => {
      cancelled = true;
      map?.remove();
      mapRef.current = null;
    };
  }, [token]);

  // Follow the theme.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || !resolvedTheme) return;
    const dark = resolvedTheme === "dark";
    if (dark === darkStyle.current) return;
    darkStyle.current = dark;
    setReady(false);
    map.setStyle(styleFor(dark));
  }, [resolvedTheme, ready]);

  // Redraw the line, and frame it, when a new route arrives.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    (map.getSource("route") as GeoJSONSource | undefined)?.setData(lineData(geometry));
    estimatedRef.current = estimated;
    // A straight-line estimate is drawn dashed, so it isn't mistaken for the road route.
    map.setPaintProperty("route-line", "line-dasharray", estimated ? [1, 2] : undefined);
    if (geometry !== initialGeometry.current) map.fitBounds(boundsOf(geometry), { padding: 48, duration: 600 });
  }, [geometry, estimated, ready]);

  // Pickup, destination and any stops.
  useEffect(() => {
    const map = mapRef.current;
    const gl = glRef.current;
    if (!map || !gl || !ready) return;
    markers.current.forEach((m) => m.remove());
    const end = new gl.Marker({ element: pin(editable ? "destination-drag" : "destination"), draggable: editable })
      .setLngLat([destination.lng, destination.lat])
      .addTo(map);
    if (editable) {
      end.getElement().title = "Drag to change your drop-off";
      end.on("dragstart", () => setOutside(false));
      end.on("dragend", async () => {
        const at = end.getLngLat();
        const point = { lat: Math.round(at.lat * 1e5) / 1e5, lng: Math.round(at.lng * 1e5) / 1e5 };
        setLooking(true);
        const place = await placeAt(point, token);
        setLooking(false);
        if (place.countryCode !== SERVICE_COUNTRY) {
          // Outside the US (or in open water): put the pin back where it was.
          end.setLngLat([destination.lng, destination.lat]);
          setOutside(true);
          return;
        }
        rideRef.current?.update({ destination: place.address, destinationLat: String(point.lat), destinationLng: String(point.lng), via: null });
      });
    }
    markers.current = [
      new gl.Marker({ element: pin("pickup") }).setLngLat([pickup.lng, pickup.lat]).addTo(map),
      ...viaRef.current.map((s) => new gl.Marker({ element: pin("stop") }).setLngLat([s.lng, s.lat]).addTo(map)),
      end,
    ];
  }, [ready, pickup.lat, pickup.lng, destination.lat, destination.lng, viaKey, editable, token]);

  const busy = looking || (ride?.pending ?? false);
  return (
    <div className="space-y-2">
      <div className={cn("relative aspect-[4/3] w-full overflow-hidden rounded-2xl border bg-muted transition-shadow", outside && "border-destructive ring-2 ring-destructive/40")}>
        {/* Sized with h-full, not absolute: mapbox-gl's CSS sets the map container to position: relative. */}
        <div ref={box} className="h-full w-full" role="region" aria-label="Route map" />
        {outside && (
          <div role="alert" className="absolute left-3 right-14 top-3 flex items-start gap-3 rounded-xl bg-destructive px-4 py-3 text-sm text-white shadow-lg animate-in fade-in-0 zoom-in-95 slide-in-from-top-2 duration-200">
            <MapPinOff className="mt-0.5 size-5 shrink-0" aria-hidden />
            <div className="flex-1">
              <p className="font-semibold">Outside our service area</p>
              <p className="text-white/90">We only offer rides within the United States. Drop the pin inside the US.</p>
            </div>
            <button type="button" onClick={() => setOutside(false)} aria-label="Dismiss" className="-mr-1 grid size-7 shrink-0 place-items-center rounded-full hover:bg-white/15">
              <X className="size-4" />
            </button>
          </div>
        )}
        {busy && !outside && (
          <span className="absolute left-1/2 top-3 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-background/90 px-3 py-1.5 text-xs shadow">
            <Loader2 className="size-3.5 animate-spin" /> {looking ? "Finding the address…" : "Updating route and price…"}
          </span>
        )}
      </div>
      {estimated && (
        <p role="status" className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs">
          Couldn&apos;t load the road route, so this is a straight-line estimate and the price may change.
          {ride && (
            <button type="button" onClick={ride.retry} disabled={busy} className="font-medium underline underline-offset-4 disabled:opacity-50">
              Try again
            </button>
          )}
        </p>
      )}
      {editable && <p className="text-xs text-muted-foreground">Drag the green pin to change your drop-off anywhere in the US. The route and prices update to match.</p>}
    </div>
  );
}
