"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useCallback, useMemo, useState, type FormEvent } from "react";
import { useClients } from "@/lib/clients/useClients";
import type { Client } from "@/lib/clients/types";
import { distanceKm } from "@/lib/geo/haversine";
import { fetchGeocode, type GeocodeHit } from "@/lib/geocode/client";
import type { MarkerPoint } from "@/components/SearchMap";

const SearchMap = dynamic(() => import("@/components/SearchMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[480px] items-center justify-center rounded-lg border border-zinc-200 text-sm text-zinc-500 dark:border-zinc-800">
      Loading map…
    </div>
  ),
});

interface Hit {
  client: Client;
  lat: number;
  lng: number;
  suburb?: string;
  distanceKm: number;
}

type ResultsState =
  | { kind: "idle" }
  | { kind: "searching"; progress?: string }
  | { kind: "error"; message: string }
  | {
      kind: "done";
      center: GeocodeHit;
      radiusKm: number;
      hits: Hit[];
      missing: number;
    };

export default function SearchPage() {
  const { clients, hydrated, update } = useClients();
  const [location, setLocation] = useState("");
  const [radius, setRadius] = useState("5");
  const [state, setState] = useState<ResultsState>({ kind: "idle" });

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const trimmed = location.trim();
      const radiusKm = Number(radius);
      if (!trimmed) {
        setState({ kind: "error", message: "Enter a location" });
        return;
      }
      if (!Number.isFinite(radiusKm) || radiusKm <= 0) {
        setState({
          kind: "error",
          message: "Radius must be a positive number",
        });
        return;
      }

      setState({ kind: "searching", progress: "Locating center…" });
      const centerResult = await fetchGeocode(trimmed, { mode: "free" });
      if (!centerResult.ok) {
        setState({
          kind: "error",
          message:
            centerResult.status === 404
              ? `Could not find "${trimmed}"`
              : `Geocoding failed: ${centerResult.error}`,
        });
        return;
      }
      const center = centerResult.hit;

      // Geocode any clients missing coords. Sequential to respect the server
      // throttle (≤1 req/sec on the upstream).
      const missingClients = clients.filter(
        (c) => typeof c.lat !== "number" || typeof c.lng !== "number",
      );
      let unresolved = 0;
      const resolved = new Map<
        string,
        { lat: number; lng: number; suburb?: string }
      >();
      for (const c of clients) {
        if (typeof c.lat === "number" && typeof c.lng === "number") {
          resolved.set(c.id, { lat: c.lat, lng: c.lng, suburb: c.suburb });
        }
      }
      for (let i = 0; i < missingClients.length; i++) {
        const c = missingClients[i];
        setState({
          kind: "searching",
          progress: `Geocoding ${i + 1} of ${missingClients.length}: postcode ${c.postcode}…`,
        });
        const result = await fetchGeocode(c.postcode, { mode: "postcode" });
        if (result.ok) {
          resolved.set(c.id, {
            lat: result.hit.lat,
            lng: result.hit.lng,
            suburb: result.hit.suburb,
          });
          update(c.id, {
            lat: result.hit.lat,
            lng: result.hit.lng,
            suburb: result.hit.suburb,
            geocodedAt: Date.now(),
          });
        } else {
          unresolved++;
        }
      }

      const hits: Hit[] = [];
      for (const c of clients) {
        const coords = resolved.get(c.id);
        if (!coords) continue;
        const d = distanceKm(
          { lat: center.lat, lng: center.lng },
          { lat: coords.lat, lng: coords.lng },
        );
        if (d <= radiusKm)
          hits.push({
            client: c,
            lat: coords.lat,
            lng: coords.lng,
            suburb: coords.suburb ?? c.suburb,
            distanceKm: d,
          });
      }
      hits.sort((a, b) => a.distanceKm - b.distanceKm);

      setState({ kind: "done", center, radiusKm, hits, missing: unresolved });
    },
    [clients, location, radius, update],
  );

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-6 py-10">
      <header className="flex flex-col gap-2">
        <nav className="text-sm">
          <Link href="/" className="text-blue-600 hover:underline">
            ← Home
          </Link>
          <span className="mx-2 text-zinc-400">·</span>
          <Link href="/clients" className="text-blue-600 hover:underline">
            Manage clients
          </Link>
        </nav>
        <h1 className="text-2xl font-semibold">Radius search</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Find clients within a given distance of a NSW location.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 rounded-lg border border-zinc-200 p-4 sm:flex-row sm:items-end dark:border-zinc-800"
      >
        <label className="flex flex-1 flex-col gap-1 text-sm">
          <span>Location (suburb, postcode, or address)</span>
          <input
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Sydney CBD, Newcastle, Wollongong"
            className="rounded border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </label>
        <label className="flex w-full flex-col gap-1 text-sm sm:w-32">
          <span>Radius (km)</span>
          <input
            required
            type="number"
            min="0.1"
            step="0.1"
            value={radius}
            onChange={(e) => setRadius(e.target.value)}
            className="rounded border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </label>
        <button
          type="submit"
          disabled={state.kind === "searching" || !hydrated}
          className="rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {state.kind === "searching" ? "Searching…" : "Search"}
        </button>
      </form>

      {state.kind === "searching" && (
        <p className="text-sm text-zinc-500">
          {state.progress ?? "Searching…"}
        </p>
      )}
      {state.kind === "error" && (
        <p className="text-sm text-red-600 dark:text-red-400">
          {state.message}
        </p>
      )}
      {state.kind === "done" && <ResultsView state={state} />}

      <footer className="mt-auto text-xs text-zinc-500">
        Geocoding by Nominatim · © OpenStreetMap contributors
      </footer>
    </main>
  );
}

function ResultsView({
  state,
}: {
  state: {
    kind: "done";
    center: GeocodeHit;
    radiusKm: number;
    hits: Hit[];
    missing: number;
  };
}) {
  const markers: MarkerPoint[] = useMemo(
    () =>
      state.hits.map((h) => ({
        id: h.client.id,
        lat: h.lat,
        lng: h.lng,
        title: h.client.name,
        subtitle: [h.suburb, h.client.postcode, `${h.distanceKm.toFixed(1)} km`]
          .filter(Boolean)
          .join(" — "),
      })),
    [state.hits],
  );

  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
      <div className="flex flex-col gap-3">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Center:{" "}
          <strong className="text-zinc-900 dark:text-zinc-100">
            {state.center.displayName}
          </strong>
        </p>
        <p className="text-sm">
          {state.hits.length === 0
            ? `No clients within ${state.radiusKm} km.`
            : `${state.hits.length} client${state.hits.length === 1 ? "" : "s"} within ${state.radiusKm} km:`}
        </p>
        {state.missing > 0 && (
          <p className="text-xs text-amber-600 dark:text-amber-400">
            {state.missing} client{state.missing === 1 ? "" : "s"} could not be
            geocoded and were excluded.
          </p>
        )}
        {state.hits.length > 0 && (
          <ol className="divide-y divide-zinc-200 overflow-hidden rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {state.hits.map((h) => (
              <li
                key={h.client.id}
                className="flex items-center justify-between px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{h.client.name}</p>
                  <p className="truncate text-sm text-zinc-500">
                    {h.suburb ? (
                      <>
                        {h.suburb}
                        <span className="text-zinc-400">
                          {" · "}
                          {h.client.postcode}
                        </span>
                      </>
                    ) : (
                      h.client.postcode
                    )}
                  </p>
                </div>
                <span className="shrink-0 text-sm tabular-nums text-zinc-700 dark:text-zinc-300">
                  {h.distanceKm.toFixed(1)} km
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
      <div className="min-w-0">
        <SearchMap
          center={{ lat: state.center.lat, lng: state.center.lng }}
          centerLabel={state.center.displayName}
          radiusKm={state.radiusKm}
          markers={markers}
        />
      </div>
    </section>
  );
}
