export interface Client {
  id: string;
  name: string;
  postcode: string;
  suburb?: string;
  lat?: number;
  lng?: number;
  geocodedAt?: number;
}

export interface ClientInput {
  name: string;
  postcode: string;
  suburb?: string;
  lat?: number;
  lng?: number;
  geocodedAt?: number;
}

export function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

const POSTCODE_RE = /^\d{4}$/;

export function isValidPostcode(value: string): boolean {
  return POSTCODE_RE.test(value.trim());
}

function validCoord(lat: unknown, lng: unknown): lat is number {
  return (
    typeof lat === "number" &&
    typeof lng === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

export function normalizeInput(input: ClientInput): ClientInput | null {
  const name = input.name.trim();
  const postcode = input.postcode.trim();
  if (!name || !postcode) return null;
  if (!isValidPostcode(postcode)) return null;
  const out: ClientInput = { name, postcode };
  const suburb = input.suburb?.trim();
  if (suburb) out.suburb = suburb;
  if (validCoord(input.lat, input.lng)) {
    out.lat = input.lat;
    out.lng = input.lng;
    if (
      typeof input.geocodedAt === "number" &&
      Number.isFinite(input.geocodedAt)
    ) {
      out.geocodedAt = input.geocodedAt;
    }
  }
  return out;
}
