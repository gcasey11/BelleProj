// Browser-side wrapper around the /api/geocode Route Handler.

export interface GeocodeHit {
  lat: number;
  lng: number;
  displayName: string;
  suburb?: string;
}

export type GeocodeResult =
  | { ok: true; hit: GeocodeHit }
  | { ok: false; status: number; error: string };

export async function fetchGeocode(
  query: string,
  opts: { mode?: "postcode" | "free"; signal?: AbortSignal } = {},
): Promise<GeocodeResult> {
  const q = query.trim();
  if (!q) return { ok: false, status: 400, error: "missing query" };
  const url = new URL("/api/geocode", window.location.origin);
  url.searchParams.set("q", q);
  if (opts.mode) url.searchParams.set("mode", opts.mode);
  let res: Response;
  try {
    res = await fetch(url, { signal: opts.signal });
  } catch (err) {
    return {
      ok: false,
      status: 0,
      error: (err as Error).message || "network error",
    };
  }
  if (res.ok) {
    const hit = (await res.json()) as GeocodeHit;
    return { ok: true, hit };
  }
  let error = `HTTP ${res.status}`;
  try {
    const body = (await res.json()) as { error?: string };
    if (body?.error) error = body.error;
  } catch {
    /* ignore */
  }
  return { ok: false, status: res.status, error };
}
