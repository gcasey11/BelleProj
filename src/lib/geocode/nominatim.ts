// Server-only Nominatim client.
//
// Compliance notes (https://operations.osmfoundation.org/policies/nominatim/):
// - Custom User-Agent identifying the app + a contact.
// - ≤ 1 request per second (handled by ./throttle).
// - Results cached (./cache).
// - No client-side autocomplete (we only call this from a Route Handler).
// - Attribution shown in the UI ("© OpenStreetMap contributors").

import "server-only";

import { LruCache } from "./cache";
import { throttled } from "./throttle";

export interface GeocodeHit {
  lat: number;
  lng: number;
  displayName: string;
  suburb?: string;
}

// NSW-wide bounding box.
// Nominatim viewbox order: left,top,right,bottom (lon_min, lat_max, lon_max, lat_min).
const NSW_VIEWBOX = "140.999,-28.157,153.638,-37.505";

const cache = new LruCache<GeocodeHit | null>(500, 1000 * 60 * 60 * 24);

const PLACEHOLDER_CONTACTS = new Set([
  "dev@example.com",
  "you@example.com",
  "example@example.com",
]);

function userAgent(): string {
  const contact = process.env.GEOCODE_CONTACT?.trim() ?? "";
  if (!contact || PLACEHOLDER_CONTACTS.has(contact.toLowerCase())) {
    throw new Error(
      "GEOCODE_CONTACT env var is missing or set to a placeholder. " +
        "Set it to a real email/URL in .env.local (Nominatim rejects stock User-Agents).",
    );
  }
  return `BelleProj/0.1 (+${contact})`;
}

function normalize(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, " ");
}

interface NominatimAddress {
  suburb?: string;
  neighbourhood?: string;
  village?: string;
  town?: string;
  city?: string;
  hamlet?: string;
  locality?: string;
  municipality?: string;
}

interface NominatimResult {
  lat: string;
  lon: string;
  display_name: string;
  class?: string;
  type?: string;
  addresstype?: string;
  address?: NominatimAddress;
}

interface FetchOptions {
  settlement?: boolean;
  bounded?: boolean;
  limit?: number;
  postalcode?: string;
  country?: string;
}

async function fetchNominatim(
  query: string,
  opts: FetchOptions = {},
): Promise<NominatimResult[]> {
  const url = new URL("https://nominatim.openstreetmap.org/search");
  if (opts.postalcode) {
    url.searchParams.set("postalcode", opts.postalcode);
    if (opts.country) url.searchParams.set("country", opts.country);
  } else {
    url.searchParams.set("q", query);
  }
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", String(opts.limit ?? 1));
  url.searchParams.set("countrycodes", "au");
  url.searchParams.set("viewbox", NSW_VIEWBOX);
  url.searchParams.set("bounded", opts.bounded === false ? "0" : "1");
  url.searchParams.set("addressdetails", "1");
  if (opts.settlement) url.searchParams.set("featuretype", "settlement");

  const res = await fetch(url, {
    headers: {
      "User-Agent": userAgent(),
      Accept: "application/json",
      "Accept-Language": "en",
    },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Nominatim ${res.status}`);
  }
  const data = (await res.json()) as NominatimResult[];
  return Array.isArray(data) ? data : [];
}

function pickSuburb(addr: NominatimAddress | undefined): string | undefined {
  if (!addr) return undefined;
  return (
    addr.suburb ??
    addr.neighbourhood ??
    addr.village ??
    addr.town ??
    addr.hamlet ??
    addr.locality ??
    addr.city ??
    addr.municipality
  );
}

function toHit(r: NominatimResult): GeocodeHit | null {
  const lat = Number(r.lat);
  const lng = Number(r.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const hit: GeocodeHit = { lat, lng, displayName: r.display_name };
  const suburb = pickSuburb(r.address);
  if (suburb) hit.suburb = suburb;
  return hit;
}

async function geocodePostcodeFresh(
  postcode: string,
): Promise<GeocodeHit | null> {
  const p = postcode.trim();
  if (!/^\d{4}$/.test(p)) return null;
  // Pass 1: structured postalcode query, AU-wide. Nominatim resolves these to
  // a centroid feature (class=place, type=postcode).
  let results = await throttled(() =>
    fetchNominatim("", {
      postalcode: p,
      country: "Australia",
      bounded: false,
      limit: 3,
    }),
  );
  // Pass 2: fall back to a free-text query — some postcodes don't have a
  // dedicated centroid in OSM but resolve via address search.
  if (results.length === 0) {
    results = await throttled(() =>
      fetchNominatim(`${p}, NSW, Australia`, { bounded: false, limit: 1 }),
    );
  }
  if (results.length === 0) return null;
  return toHit(results[0]);
}

async function geocodeFreeTextFresh(query: string): Promise<GeocodeHit | null> {
  const q = query.trim();
  if (!q) return null;
  const hasRegion = /sydney|nsw|new south wales|australia/i.test(q);
  const full = hasRegion ? q : `${q}, NSW, Australia`;
  const results = await throttled(() => fetchNominatim(full, { limit: 1 }));
  if (results.length === 0) return null;
  return toHit(results[0]);
}

async function withCache(
  cacheKey: string,
  fn: () => Promise<GeocodeHit | null>,
): Promise<GeocodeHit | null> {
  const key = normalize(cacheKey);
  if (!key) return null;
  const cached = cache.get(key);
  if (cached !== undefined) return cached;
  const hit = await fn();
  cache.set(key, hit);
  return hit;
}

export function geocodePostcode(postcode: string): Promise<GeocodeHit | null> {
  return withCache(`postcode:${postcode}`, () =>
    geocodePostcodeFresh(postcode),
  );
}

export function geocodeFreeText(query: string): Promise<GeocodeHit | null> {
  return withCache(`free:${query}`, () => geocodeFreeTextFresh(query));
}
