import type { Client, ClientInput } from "./types";

const HEADER = [
  "name",
  "postcode",
  "suburb",
  "lat",
  "lng",
  "geocoded_at",
] as const;

function escapeField(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function formatCoord(n: number | undefined): string {
  return typeof n === "number" && Number.isFinite(n) ? n.toFixed(6) : "";
}

function formatTimestamp(ms: number | undefined): string {
  if (typeof ms !== "number" || !Number.isFinite(ms)) return "";
  try {
    return new Date(ms).toISOString();
  } catch {
    return "";
  }
}

export function serializeCsv(
  clients: ReadonlyArray<
    Pick<Client, "name" | "postcode" | "suburb" | "lat" | "lng" | "geocodedAt">
  >,
): string {
  const lines = [HEADER.join(",")];
  for (const c of clients) {
    lines.push(
      [
        escapeField(c.name),
        escapeField(c.postcode),
        escapeField(c.suburb ?? ""),
        formatCoord(c.lat),
        formatCoord(c.lng),
        escapeField(formatTimestamp(c.geocodedAt)),
      ].join(","),
    );
  }
  return `${lines.join("\n")}\n`;
}

// RFC 4180 minimal parser. Returns rows of string arrays.
function parseRows(input: string): string[][] {
  const rows: string[][] = [];
  let field = "";
  let row: string[] = [];
  let inQuotes = false;
  let i = 0;
  const len = input.length;

  const pushField = () => {
    row.push(field);
    field = "";
  };
  const pushRow = () => {
    rows.push(row);
    row = [];
  };

  while (i < len) {
    const ch = input[i];
    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i++;
        continue;
      }
      field += ch;
      i++;
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
      i++;
      continue;
    }
    if (ch === ",") {
      pushField();
      i++;
      continue;
    }
    if (ch === "\r") {
      // Handle CRLF or stray CR by treating as newline.
      pushField();
      pushRow();
      if (input[i + 1] === "\n") i += 2;
      else i++;
      continue;
    }
    if (ch === "\n") {
      pushField();
      pushRow();
      i++;
      continue;
    }
    field += ch;
    i++;
  }
  // Flush trailing field/row only if there is something to flush.
  if (field.length > 0 || row.length > 0) {
    pushField();
    pushRow();
  }
  return rows;
}

export interface ParseResult {
  rows: ClientInput[];
  errors: string[];
}

function parseOptionalNumber(value: string | undefined): number | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : undefined;
}

function parseOptionalTimestamp(value: string | undefined): number | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  // Accept ISO strings or numeric ms epochs.
  const asNumber = Number(trimmed);
  if (Number.isFinite(asNumber) && trimmed !== "") return asNumber;
  const ms = Date.parse(trimmed);
  return Number.isFinite(ms) ? ms : undefined;
}

export function parseCsv(input: string): ParseResult {
  const errors: string[] = [];
  const rows = parseRows(input).filter(
    (r) => !(r.length === 1 && r[0].trim() === ""),
  );
  if (rows.length === 0) {
    return { rows: [], errors: ["CSV is empty"] };
  }
  const header = rows[0].map((h) => h.trim().toLowerCase());
  const nameIdx = header.indexOf("name");
  const postcodeIdx = header.indexOf("postcode");
  if (nameIdx === -1 || postcodeIdx === -1) {
    errors.push('CSV header must include "name" and "postcode" columns');
    return { rows: [], errors };
  }
  const latIdx = header.indexOf("lat");
  const lngIdx = header.indexOf("lng");
  const suburbIdx = header.indexOf("suburb");
  const geocodedAtIdx = header.indexOf("geocoded_at");
  const out: ClientInput[] = [];
  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const name = (row[nameIdx] ?? "").trim();
    const postcode = (row[postcodeIdx] ?? "").trim();
    if (!name && !postcode) continue;
    if (!name || !postcode) {
      errors.push(`Row ${r + 1}: missing ${!name ? "name" : "postcode"}`);
      continue;
    }
    if (!/^\d{4}$/.test(postcode)) {
      errors.push(`Row ${r + 1}: postcode "${postcode}" is not 4 digits`);
      continue;
    }
    const lat = latIdx === -1 ? undefined : parseOptionalNumber(row[latIdx]);
    const lng = lngIdx === -1 ? undefined : parseOptionalNumber(row[lngIdx]);
    const suburb =
      suburbIdx === -1 ? undefined : (row[suburbIdx] ?? "").trim() || undefined;
    const item: ClientInput = { name, postcode };
    if (suburb) item.suburb = suburb;
    if (lat !== undefined && lng !== undefined) {
      item.lat = lat;
      item.lng = lng;
      const ts =
        geocodedAtIdx === -1
          ? undefined
          : parseOptionalTimestamp(row[geocodedAtIdx]);
      if (ts !== undefined) item.geocodedAt = ts;
    }
    out.push(item);
  }
  return { rows: out, errors };
}
