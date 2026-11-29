"use client";

import "mapbox-gl/dist/mapbox-gl.css";
import { useEffect, useRef, useState } from "react";
import type { GeoJSONSource, LngLat, Map as MapboxMap, MapMouseEvent, MapTouchEvent, Marker } from "mapbox-gl";
import { useTheme } from "next-themes";
import { Loader2, RotateCcw } from "lucide-react";
import { MapPlaceholder } from "@/components/common/map-placeholder";
import { MAX_VIA, viaToParam } from "@/lib/booking";
import { useRideUpdate } from "./ride-update";

const TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
const LINE = "#a3e635";
const CASING = "#1a2e05";
/** How far (in pixels) the line must be pulled before it counts as a drag, not a tap. */
const DRAG_PX = 6;

type Pt = { lat: number; lng: number };
type Mapbox = typeof import("mapbox-gl").default;

const styleFor = (dark: boolean) => `mapbox://styles/mapbox/${dark ? "dark-v11" : "light-v11"}`;

function boundsOf(points: [number, number][]): [[number, number], [number, number]] {
  const lngs = points.map((p) => p[0]);
  const lats = points.map((p) => p[1]);
  return [[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]];
}

/** Rough distance, fine for choosing where a new stop fits best. */
const gap = (a: Pt, b: Pt) => Math.hypot(a.lat - b.lat, (a.lng - b.lng) * Math.cos((a.lat * Math.PI) / 180));

/** Puts a new stop where it lengthens the trip least, so the route follows where it was dragged. */
function insertStop(pickup: Pt, via: Pt[], destination: Pt, stop: Pt) {
  const seq = [pickup, ...via, destination];
  let best = 0;
  let bestCost = Infinity;
  for (let i = 0; i < seq.length - 1; i++) {
    const cost = gap(seq[i], stop) + gap(stop, seq[i + 1]) - gap(seq[i], seq[i + 1]);
    if (cost < bestCost) { bestCost = cost; best = i; }
  }
  return [...via.slice(0, best), stop, ...via.slice(best)];
}

const lineData = (geometry: [number, number][]) => ({
  type: "Feature" as const,
  properties: {},
  geometry: { type: "LineString" as const, coordinates: geometry },
});

function pin(kind: "pickup" | "destination" | "stop", text?: string) {
  const el = document.createElement("div");
  el.className =
    kind === "pickup" ? "size-4 rounded-full border-[3px] border-white bg-neutral-900 shadow-md"
    : kind === "destination" ? "size-4 rounded-sm border-[3px] border-neutral-900 bg-lime-400 shadow-md"
    : "grid size-6 cursor-grab place-items-center rounded-full border-2 border-neutral-900 bg-white text-[11px] font-semibold text-neutral-900 shadow-md active:cursor-grabbing";
  if (text) el.textContent = text;
  return el;
}

/**
 * The real driving route on a Mapbox map. When `editable`, the rider can pull
 * the line to route through a new spot (a stop), drag a stop to move it, or
 * click it to remove it; each change re-prices the ride on the server.
 */
export function RouteMap(props: { geometry: [number, number][]; pickup: Pt; destination: Pt; via: Pt[]; editable?: boolean }) {
  if (!TOKEN || props.geometry.length < 2) return <MapPlaceholder />;
  return <LiveMap {...props} token={TOKEN} />;
}

function LiveMap({ geometry, pickup, destination, via, editable = false, token }: {
  geometry: [number, number][]; pickup: Pt; destination: Pt; via: Pt[]; editable?: boolean; token: string;
}) {
  const ride = useRideUpdate();
  const { resolvedTheme } = useTheme();
  const box = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapboxMap | null>(null);
  const glRef = useRef<Mapbox | null>(null);
  const markers = useRef<Marker[]>([]);
  const darkStyle = useRef(false);
  const [ready, setReady] = useState(false);

  // Stops shown straight away; replaced by the server's once the new price arrives.
  const [stops, setStops] = useState(via);
  const [seenVia, setSeenVia] = useState(viaToParam(via));
  if (viaToParam(via) !== seenVia) {
    setSeenVia(viaToParam(via));
    setStops(via);
  }

  // Latest values for the map's event handlers, which are registered once.
  const latest = useRef({ geometry, pickup, destination, stops, editable, commit: (() => {}) as (next: Pt[]) => void });
  const commit = (next: Pt[]) => {
    setStops(next);
    ride?.update({ via: next.length ? viaToParam(next) : null });
  };
  useEffect(() => {
    latest.current = { geometry, pickup, destination, stops, editable, commit };
  });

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
        bounds: boundsOf(latest.current.geometry),
        fitBoundsOptions: { padding: 48 },
      });
      mapRef.current = map;
      map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");

      // Runs on first load and again after a theme change swaps the style.
      map.on("style.load", () => {
        const m = map!;
        m.addSource("route", { type: "geojson", data: lineData(latest.current.geometry) });
        m.addLayer({ id: "route-casing", type: "line", source: "route", layout: { "line-join": "round", "line-cap": "round" }, paint: { "line-color": CASING, "line-width": 8 } });
        m.addLayer({ id: "route-line", type: "line", source: "route", layout: { "line-join": "round", "line-cap": "round" }, paint: { "line-color": LINE, "line-width": 5 } });
        // Wide and invisible, so the line is easy to grab.
        m.addLayer({ id: "route-hit", type: "line", source: "route", paint: { "line-color": "#000", "line-width": 24, "line-opacity": 0 } });
        setReady(true);
      });

      const startPull = (e: MapMouseEvent | MapTouchEvent) => {
        const now = latest.current;
        if (!now.editable || now.stops.length >= MAX_VIA) return;
        if ("points" in e && e.points.length !== 1) return;
        e.preventDefault();
        const m = map!;
        const from = e.point;
        let ghost: Marker | null = null;
        let at: LngLat | null = null;
        const move = (ev: MapMouseEvent | MapTouchEvent) => {
          if (!ghost && Math.hypot(ev.point.x - from.x, ev.point.y - from.y) < DRAG_PX) return;
          at = ev.lngLat;
          ghost ??= new mapboxgl.Marker({ element: pin("stop", "+") }).setLngLat(at).addTo(m);
          ghost.setLngLat(at);
        };
        const end = () => {
          m.off("mousemove", move);
          m.off("touchmove", move);
          m.off("mouseup", end);
          m.off("touchend", end);
          ghost?.remove();
          if (!at) return;
          const s = latest.current;
          s.commit(insertStop(s.pickup, s.stops, s.destination, { lat: at.lat, lng: at.lng }));
        };
        m.on("mousemove", move);
        m.on("touchmove", move);
        m.on("mouseup", end);
        m.on("touchend", end);
      };
      map.on("mousedown", "route-hit", startPull);
      map.on("touchstart", "route-hit", startPull);
      map.on("mouseenter", "route-hit", () => {
        if (latest.current.editable && latest.current.stops.length < MAX_VIA) map!.getCanvas().style.cursor = "grab";
      });
      map.on("mouseleave", "route-hit", () => { map!.getCanvas().style.cursor = ""; });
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

  // Redraw the line when a new route arrives.
  useEffect(() => {
    if (!ready) return;
    (mapRef.current?.getSource("route") as GeoJSONSource | undefined)?.setData(lineData(geometry));
  }, [geometry, ready]);

  // Pickup, destination and stop markers.
  useEffect(() => {
    const map = mapRef.current;
    const gl = glRef.current;
    if (!map || !gl || !ready) return;
    markers.current.forEach((m) => m.remove());
    const list = [
      new gl.Marker({ element: pin("pickup") }).setLngLat([pickup.lng, pickup.lat]).addTo(map),
      new gl.Marker({ element: pin("destination") }).setLngLat([destination.lng, destination.lat]).addTo(map),
    ];
    stops.forEach((stop, i) => {
      const el = pin("stop", String(i + 1));
      el.title = editable ? "Drag to move this stop, or click to remove it" : `Stop ${i + 1}`;
      const marker = new gl.Marker({ element: el, draggable: editable }).setLngLat([stop.lng, stop.lat]).addTo(map);
      if (editable) {
        let moved = false;
        marker.on("dragstart", () => { moved = true; });
        marker.on("dragend", () => {
          const p = marker.getLngLat();
          latest.current.commit(latest.current.stops.map((s, j) => (j === i ? { lat: p.lat, lng: p.lng } : s)));
        });
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          if (moved) { moved = false; return; }
          latest.current.commit(latest.current.stops.filter((_, j) => j !== i));
        });
      }
      list.push(marker);
    });
    markers.current = list;
  }, [ready, stops, pickup.lat, pickup.lng, destination.lat, destination.lng, editable]);

  const pending = ride?.pending ?? false;
  return (
    <div className="space-y-2">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border bg-muted">
        {/* Sized with h-full, not absolute: mapbox-gl's CSS sets the map container to position: relative. */}
        <div ref={box} className="h-full w-full" role="region" aria-label="Route map" />
        {pending && (
          <span className="absolute left-1/2 top-3 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-background/90 px-3 py-1.5 text-xs shadow">
            <Loader2 className="size-3.5 animate-spin" /> Updating route and price…
          </span>
        )}
        {editable && stops.length > 0 && (
          <button
            type="button" onClick={() => commit([])} disabled={pending}
            className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-background/90 px-3 py-1.5 text-xs font-medium shadow transition-colors hover:bg-background disabled:opacity-50"
          >
            <RotateCcw className="size-3.5" /> Reset route
          </button>
        )}
      </div>
      {editable && (
        <p className="text-xs text-muted-foreground">
          {stops.length < MAX_VIA
            ? "Drag the green line to route through a different street. Prices update to match."
            : `Up to ${MAX_VIA} stops. Click a stop to remove it.`}
          {stops.length > 0 && stops.length < MAX_VIA && " Drag a numbered stop to move it, or click it to remove it."}
        </p>
      )}
    </div>
  );
}
