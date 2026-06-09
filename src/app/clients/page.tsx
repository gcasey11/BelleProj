"use client";

import Link from "next/link";
import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { parseCsv, serializeCsv } from "@/lib/clients/csv";
import { createId, isValidPostcode, type Client } from "@/lib/clients/types";
import { useClients } from "@/lib/clients/useClients";
import { fetchGeocode } from "@/lib/geocode/client";

type SaveState =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "error"; message: string };

function downloadBlob(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function ClientsPage() {
  const { clients, hydrated, add, update, remove, replaceAll, mergeByName } =
    useClients();
  const [name, setName] = useState("");
  const [postcode, setPostcode] = useState("");
  const [save, setSave] = useState<SaveState>({ kind: "idle" });
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const sorted = useMemo(
    () => [...clients].sort((a, b) => a.name.localeCompare(b.name)),
    [clients],
  );

  const handleAdd = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const trimmedName = name.trim();
      const trimmedPostcode = postcode.trim();
      if (!trimmedName || !trimmedPostcode) {
        setSave({ kind: "error", message: "Name and postcode are required" });
        return;
      }
      if (!isValidPostcode(trimmedPostcode)) {
        setSave({ kind: "error", message: "Postcode must be 4 digits" });
        return;
      }
      setSave({ kind: "saving" });
      const result = await fetchGeocode(trimmedPostcode, { mode: "postcode" });
      if (!result.ok) {
        const message =
          result.status === 404
            ? `Could not find postcode "${trimmedPostcode}"`
            : `Geocoding failed: ${result.error}`;
        setSave({ kind: "error", message });
        return;
      }
      const created = add({ name: trimmedName, postcode: trimmedPostcode });
      if (created) {
        update(created.id, {
          lat: result.hit.lat,
          lng: result.hit.lng,
          suburb: result.hit.suburb,
          geocodedAt: Date.now(),
        });
      }
      setName("");
      setPostcode("");
      setSave({ kind: "idle" });
    },
    [name, postcode, add, update],
  );

  const handleExport = useCallback(() => {
    const csv = serializeCsv(clients);
    downloadBlob("clients.csv", csv, "text/csv");
  }, [clients]);

  const handleImport = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = ""; // allow re-importing the same file later
      if (!file) return;
      const text = await file.text();
      const { rows, errors } = parseCsv(text);
      if (errors.length > 0 && rows.length === 0) {
        alert(`CSV import failed:\n${errors.join("\n")}`);
        return;
      }
      const summary = `Import ${rows.length} row${rows.length === 1 ? "" : "s"} from ${file.name}.${
        errors.length > 0 ? `\n\n${errors.length} row(s) skipped.` : ""
      }\n\nReplace existing list (OK) or merge (Cancel)?`;
      const replace = window.confirm(summary);
      if (replace) {
        const next: Client[] = rows.map((r) => ({
          id: createId(),
          name: r.name,
          postcode: r.postcode,
          ...(r.suburb ? { suburb: r.suburb } : {}),
          ...(typeof r.lat === "number" && typeof r.lng === "number"
            ? { lat: r.lat, lng: r.lng, geocodedAt: r.geocodedAt }
            : {}),
        }));
        replaceAll(next);
      } else {
        const { added, skipped } = mergeByName(rows);
        if (skipped > 0) {
          alert(`Merged: ${added} added, ${skipped} duplicates skipped`);
        }
      }
    },
    [mergeByName, replaceAll],
  );

  const handleDelete = useCallback(
    (id: string, displayName: string) => {
      if (window.confirm(`Delete "${displayName}"?`)) remove(id);
    },
    [remove],
  );

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-6 py-10">
      <header className="flex flex-col gap-2">
        <nav className="text-sm">
          <Link href="/" className="text-blue-600 hover:underline">
            ← Home
          </Link>
          <span className="mx-2 text-zinc-400">·</span>
          <Link href="/search" className="text-blue-600 hover:underline">
            Radius search
          </Link>
        </nav>
        <h1 className="text-2xl font-semibold">Clients</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Stored locally in your browser. {clients.length}{" "}
          {clients.length === 1 ? "client" : "clients"}.
        </p>
      </header>

      <section className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
        <h2 className="mb-3 text-lg font-medium">Add a client</h2>
        <form
          onSubmit={handleAdd}
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <label className="flex flex-1 flex-col gap-1 text-sm">
            <span>Name</span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </label>
          <label className="flex flex-1 flex-col gap-1 text-sm">
            <span>Postcode (4 digits)</span>
            <input
              required
              value={postcode}
              onChange={(e) =>
                setPostcode(e.target.value.replace(/\D/g, "").slice(0, 4))
              }
              inputMode="numeric"
              pattern="\d{4}"
              maxLength={4}
              placeholder="e.g. 2031"
              className="rounded border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </label>
          <button
            type="submit"
            disabled={save.kind === "saving"}
            className="rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900"
          >
            {save.kind === "saving" ? "Verifying…" : "Add"}
          </button>
        </form>
        {save.kind === "error" && (
          <p className="mt-2 text-sm text-red-600 dark:text-red-400">
            {save.message}
          </p>
        )}
      </section>

      <section className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleExport}
          disabled={clients.length === 0}
          className="rounded border border-zinc-300 px-3 py-1.5 text-sm disabled:opacity-50 dark:border-zinc-700"
        >
          Export CSV
        </button>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="rounded border border-zinc-300 px-3 py-1.5 text-sm dark:border-zinc-700"
        >
          Import CSV…
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,text/csv"
          onChange={handleImport}
          className="hidden"
        />
        <span className="text-xs text-zinc-500">
          CSV header: <code>name,postcode</code>
        </span>
      </section>

      <section>
        {!hydrated ? (
          <p className="text-sm text-zinc-500">Loading…</p>
        ) : sorted.length === 0 ? (
          <p className="text-sm text-zinc-500">
            No clients yet. Add one above or import a CSV.
          </p>
        ) : (
          <>
            <ClientWarnings clients={sorted} />
            <ul className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
              {sorted.map((c) => (
                <ClientRow
                  key={c.id}
                  client={c}
                  onUpdate={(patch) => update(c.id, patch)}
                  onDelete={() => handleDelete(c.id, c.name)}
                />
              ))}
            </ul>
          </>
        )}
      </section>

      <footer className="mt-auto text-xs text-zinc-500">
        Geocoding by Nominatim · © OpenStreetMap contributors
      </footer>
    </main>
  );
}

function ClientRow({
  client,
  onUpdate,
  onDelete,
}: {
  client: Client;
  onUpdate: (patch: Partial<Omit<Client, "id">>) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(client.name);
  const [postcode, setPostcode] = useState(client.postcode);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const save = useCallback(async () => {
    const trimmedName = name.trim();
    const trimmedPostcode = postcode.trim();
    if (!trimmedName || !trimmedPostcode) {
      setError("Name and postcode are required");
      return;
    }
    if (!isValidPostcode(trimmedPostcode)) {
      setError("Postcode must be 4 digits");
      return;
    }
    const patch: Partial<Omit<Client, "id">> = { name: trimmedName };
    if (trimmedPostcode !== client.postcode) {
      setBusy(true);
      const result = await fetchGeocode(trimmedPostcode, { mode: "postcode" });
      setBusy(false);
      if (!result.ok) {
        setError(
          result.status === 404
            ? `Could not find postcode "${trimmedPostcode}"`
            : `Geocoding failed: ${result.error}`,
        );
        return;
      }
      patch.postcode = trimmedPostcode;
      patch.lat = result.hit.lat;
      patch.lng = result.hit.lng;
      patch.suburb = result.hit.suburb;
      patch.geocodedAt = Date.now();
    }
    onUpdate(patch);
    setEditing(false);
    setError(null);
  }, [name, postcode, client.postcode, onUpdate]);

  if (!editing) {
    return (
      <li className="flex items-center justify-between gap-4 px-4 py-3">
        <div className="min-w-0">
          <p className="truncate font-medium">{client.name}</p>
          <p className="truncate text-sm text-zinc-500">
            {client.postcode || "—"}
            {client.suburb ? (
              <span className="text-zinc-400"> · {client.suburb}</span>
            ) : null}
          </p>
          <ClientBadges client={client} />
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => {
              setEditing(true);
              setName(client.name);
              setPostcode(client.postcode);
              setError(null);
            }}
            className="rounded border border-zinc-300 px-2 py-1 text-xs dark:border-zinc-700"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="rounded border border-red-300 px-2 py-1 text-xs text-red-600 dark:border-red-900 dark:text-red-400"
          >
            Delete
          </button>
        </div>
      </li>
    );
  }

  return (
    <li className="flex flex-col gap-2 px-4 py-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 rounded border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
        <input
          value={postcode}
          onChange={(e) =>
            setPostcode(e.target.value.replace(/\D/g, "").slice(0, 4))
          }
          inputMode="numeric"
          pattern="\d{4}"
          maxLength={4}
          className="flex-1 rounded border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-700 dark:bg-zinc-900"
        />
      </div>
      {error && (
        <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
      )}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={save}
          disabled={busy}
          className="rounded bg-zinc-900 px-3 py-1 text-xs text-white disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {busy ? "Verifying…" : "Save"}
        </button>
        <button
          type="button"
          onClick={() => {
            setEditing(false);
            setError(null);
          }}
          className="rounded border border-zinc-300 px-3 py-1 text-xs dark:border-zinc-700"
        >
          Cancel
        </button>
      </div>
    </li>
  );
}

function clientIssues(c: Client): {
  invalidPostcode: boolean;
  missingCoords: boolean;
} {
  const invalidPostcode = !isValidPostcode(c.postcode);
  const missingCoords =
    typeof c.lat !== "number" ||
    typeof c.lng !== "number" ||
    !Number.isFinite(c.lat) ||
    !Number.isFinite(c.lng);
  return { invalidPostcode, missingCoords };
}

function ClientBadges({ client }: { client: Client }) {
  const { invalidPostcode, missingCoords } = clientIssues(client);
  if (!invalidPostcode && !missingCoords) return null;
  return (
    <div className="mt-1 flex flex-wrap gap-1">
      {invalidPostcode && (
        <span className="rounded bg-red-100 px-1.5 py-0.5 text-[11px] font-medium text-red-700 dark:bg-red-950 dark:text-red-300">
          Invalid postcode
        </span>
      )}
      {missingCoords && !invalidPostcode && (
        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-300">
          Not geocoded
        </span>
      )}
    </div>
  );
}

function ClientWarnings({ clients }: { clients: Client[] }) {
  const counts = clients.reduce(
    (acc, c) => {
      const { invalidPostcode, missingCoords } = clientIssues(c);
      if (invalidPostcode) acc.invalidPostcode++;
      else if (missingCoords) acc.missingCoords++;
      return acc;
    },
    { invalidPostcode: 0, missingCoords: 0 },
  );
  if (counts.invalidPostcode === 0 && counts.missingCoords === 0) return null;
  return (
    <div className="mb-3 flex flex-col gap-1 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm dark:border-amber-900 dark:bg-amber-950/40">
      {counts.invalidPostcode > 0 && (
        <p className="text-red-700 dark:text-red-300">
          <strong>{counts.invalidPostcode}</strong> client
          {counts.invalidPostcode === 1 ? " has" : "s have"} an invalid postcode
          and will be excluded from searches.
        </p>
      )}
      {counts.missingCoords > 0 && (
        <p className="text-amber-800 dark:text-amber-200">
          <strong>{counts.missingCoords}</strong> client
          {counts.missingCoords === 1 ? " has" : "s have"} no coordinates yet.
          They&rsquo;ll be geocoded the next time you run a search.
        </p>
      )}
    </div>
  );
}
