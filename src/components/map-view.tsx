import type * as Leaflet from "leaflet";
import { useEffect, useRef, useState } from "react";

import { CATEGORY_LABEL, CITY_CENTER, STATUS_LABEL, formatDate, type Report } from "@/lib/reports";
import { cn } from "@/lib/utils";

interface MapViewProps {
  reports: readonly Report[];
  className?: string;
  zoom?: number;
  wheelZoom?: boolean;
  /** Pin the user dropped (report form). */
  picked?: { lat: number; lng: number } | null;
  onPick?: ((lat: number, lng: number) => void) | undefined;
  /** Report to fly to and open. */
  selectedId?: string | null;
  label?: string;
}

function buildPopup(report: Report): HTMLElement {
  const root = document.createElement("div");
  root.className = "space-y-1";
  const add = (text: string, className: string) => {
    const el = document.createElement("div");
    el.className = className;
    el.textContent = text;
    root.appendChild(el);
  };
  add(`${report.id} · ${STATUS_LABEL[report.status]}`, "text-xs font-semibold text-primary");
  add(CATEGORY_LABEL[report.category], "text-sm font-semibold text-foreground");
  add(report.address, "text-xs text-muted-foreground");
  add(`Reported ${formatDate(report.createdOn)}`, "text-xs text-muted-foreground");
  return root;
}

export function MapView({
  reports,
  className,
  zoom = 12,
  wheelZoom = false,
  picked = null,
  onPick,
  selectedId = null,
  label = "Map of reported obstructions",
}: MapViewProps) {
  const elRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Leaflet.Map | null>(null);
  const libRef = useRef<typeof Leaflet | null>(null);
  const layerRef = useRef<Leaflet.LayerGroup | null>(null);
  const markersRef = useRef(new Map<string, Leaflet.Marker>());
  const onPickRef = useRef(onPick);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    onPickRef.current = onPick;
  }, [onPick]);

  useEffect(() => {
    let cancelled = false;
    let map: Leaflet.Map | null = null;
    void import("leaflet").then((L) => {
      if (cancelled || !elRef.current) return;
      map = L.map(elRef.current, { scrollWheelZoom: wheelZoom }).setView(
        [CITY_CENTER.lat, CITY_CENTER.lng],
        zoom,
      );
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);
      map.on("click", (e) => onPickRef.current?.(e.latlng.lat, e.latlng.lng));
      layerRef.current = L.layerGroup().addTo(map);
      libRef.current = L;
      mapRef.current = map;
      setReady(true);
    });
    return () => {
      cancelled = true;
      map?.remove();
      mapRef.current = null;
      layerRef.current = null;
      setReady(false);
    };
  }, [zoom, wheelZoom]);

  useEffect(() => {
    const L = libRef.current;
    const layer = layerRef.current;
    if (!ready || !L || !layer) return;
    layer.clearLayers();
    markersRef.current.clear();
    for (const report of reports) {
      if (report.lat === null || report.lng === null) continue;
      const marker = L.marker([report.lat, report.lng], {
        icon: L.divIcon({
          className: `ff-pin ff-pin--${report.status}`,
          html: "<span></span>",
          iconSize: [28, 28],
          iconAnchor: [14, 28],
          popupAnchor: [0, -26],
        }),
        title: `${report.id} – ${CATEGORY_LABEL[report.category]}`,
        alt: `${report.id} – ${STATUS_LABEL[report.status]}`,
      });
      marker.bindPopup(buildPopup(report));
      marker.addTo(layer);
      markersRef.current.set(report.id, marker);
    }
    if (picked) {
      L.marker([picked.lat, picked.lng], {
        icon: L.divIcon({
          className: "ff-pin ff-pin--picked",
          html: "<span></span>",
          iconSize: [28, 28],
          iconAnchor: [14, 28],
        }),
        title: "Selected location",
        alt: "Selected location",
      }).addTo(layer);
    }
  }, [ready, reports, picked]);

  const pickedLat = picked?.lat;
  const pickedLng = picked?.lng;
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || pickedLat === undefined || pickedLng === undefined) return;
    map.setView([pickedLat, pickedLng], Math.max(map.getZoom(), 15));
  }, [ready, pickedLat, pickedLng]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || !selectedId) return;
    const marker = markersRef.current.get(selectedId);
    if (!marker) return;
    map.setView(marker.getLatLng(), Math.max(map.getZoom(), 15));
    marker.openPopup();
  }, [ready, selectedId, reports]);

  return (
    <div
      className={cn(
        "relative isolate z-0 overflow-hidden rounded-2xl border border-border bg-muted",
        className,
      )}
    >
      <div ref={elRef} className="size-full" role="application" aria-label={label} />
    </div>
  );
}
