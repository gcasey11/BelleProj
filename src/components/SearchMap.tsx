"use client";

import "leaflet/dist/leaflet.css";

import L from "leaflet";
import { useEffect, useMemo, useRef } from "react";
import {
  Circle,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";

// Leaflet's default marker icons resolve relative paths that webpack/turbopack
// can't see — point them at the CDN copies once at module load.
const DEFAULT_ICON_BASE = "https://unpkg.com/leaflet@1.9.4/dist/images";
L.Icon.Default.mergeOptions({
  iconRetinaUrl: `${DEFAULT_ICON_BASE}/marker-icon-2x.png`,
  iconUrl: `${DEFAULT_ICON_BASE}/marker-icon.png`,
  shadowUrl: `${DEFAULT_ICON_BASE}/marker-shadow.png`,
});

const CENTER_ICON = new L.DivIcon({
  className: "",
  html: `<div style="width:18px;height:18px;border-radius:50%;background:#dc2626;border:3px solid white;box-shadow:0 0 0 1px rgba(0,0,0,.35);"></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

export interface MarkerPoint {
  id: string;
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
}

interface SearchMapProps {
  center: { lat: number; lng: number };
  centerLabel: string;
  radiusKm: number;
  markers: MarkerPoint[];
}

function FitBounds({
  center,
  radiusKm,
  markers,
}: {
  center: { lat: number; lng: number };
  radiusKm: number;
  markers: MarkerPoint[];
}) {
  const map = useMap();
  useEffect(() => {
    // L.Circle.getBounds() needs the circle to be on a map first; use the
    // map-free LatLng.toBounds(sizeMeters) helper. Its arg is the bounding
    // box side length, so pass diameter = 2 * radius.
    const centerLatLng = L.latLng(center.lat, center.lng);
    const radiusBounds = centerLatLng.toBounds(radiusKm * 2 * 1000);
    if (markers.length === 0) {
      map.fitBounds(radiusBounds, { padding: [24, 24] });
      return;
    }
    const points: [number, number][] = [
      [center.lat, center.lng],
      ...markers.map((m) => [m.lat, m.lng] as [number, number]),
    ];
    const bounds = L.latLngBounds(points).extend(radiusBounds);
    map.fitBounds(bounds, { padding: [24, 24] });
  }, [map, center.lat, center.lng, radiusKm, markers]);
  return null;
}

export default function SearchMap({
  center,
  centerLabel,
  radiusKm,
  markers,
}: SearchMapProps) {
  // Force a key change when center moves so MapContainer remounts cleanly.
  const mapKey = useMemo(
    () => `${center.lat.toFixed(5)}:${center.lng.toFixed(5)}`,
    [center.lat, center.lng],
  );
  const containerRef = useRef<HTMLDivElement | null>(null);

  return (
    <div
      ref={containerRef}
      className="h-[480px] w-full overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800"
    >
      <MapContainer
        key={mapKey}
        center={[center.lat, center.lng]}
        zoom={11}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        <Circle
          center={[center.lat, center.lng]}
          radius={radiusKm * 1000}
          pathOptions={{ color: "#2563eb", weight: 1, fillOpacity: 0.08 }}
        />
        <Marker position={[center.lat, center.lng]} icon={CENTER_ICON}>
          <Popup>
            <strong>Center</strong>
            <br />
            {centerLabel}
          </Popup>
        </Marker>
        {markers
          .filter((m) => Number.isFinite(m.lat) && Number.isFinite(m.lng))
          .map((m) => (
            <Marker key={m.id} position={[m.lat, m.lng]}>
              <Popup>
                <strong>{m.title}</strong>
                {m.subtitle ? (
                  <>
                    <br />
                    {m.subtitle}
                  </>
                ) : null}
              </Popup>
            </Marker>
          ))}
        <FitBounds center={center} radiusKm={radiusKm} markers={markers} />
      </MapContainer>
    </div>
  );
}
