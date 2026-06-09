"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  type Client,
  type ClientInput,
  createId,
  normalizeInput,
} from "./types";

const STORAGE_KEY = "belleproj:clients:v2";
const EVENT_NAME = "belleproj:clients:changed";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function read(): Client[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (c): c is Client =>
        !!c &&
        typeof c === "object" &&
        typeof (c as Client).id === "string" &&
        typeof (c as Client).name === "string" &&
        typeof (c as Client).postcode === "string",
    );
  } catch {
    return [];
  }
}

function write(next: Client[]): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent(EVENT_NAME));
}

function subscribe(onChange: () => void): () => void {
  if (!isBrowser()) return () => {};
  const handler = () => onChange();
  window.addEventListener(EVENT_NAME, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(EVENT_NAME, handler);
    window.removeEventListener("storage", handler);
  };
}

// Stable snapshot caching: localStorage reads return new array references each
// call, which breaks useSyncExternalStore's identity check. Re-read only on
// version bump.
let cachedSnapshot: Client[] = [];
let cachedSerialized: string | null = null;

function getSnapshot(): Client[] {
  if (!isBrowser()) return cachedSnapshot;
  const raw = window.localStorage.getItem(STORAGE_KEY) ?? "";
  if (raw === cachedSerialized) return cachedSnapshot;
  cachedSerialized = raw;
  cachedSnapshot = read();
  return cachedSnapshot;
}

const EMPTY: Client[] = [];
function getServerSnapshot(): Client[] {
  return EMPTY;
}

export interface UseClientsApi {
  clients: Client[];
  hydrated: boolean;
  add: (input: ClientInput) => Client | null;
  update: (id: string, patch: Partial<Omit<Client, "id">>) => void;
  remove: (id: string) => void;
  replaceAll: (next: Client[]) => void;
  mergeByName: (inputs: ClientInput[]) => { added: number; skipped: number };
}

export function useClients(): UseClientsApi {
  const clients = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  // `clients === EMPTY` on the very first render before hydration; after
  // hydration getSnapshot returns the cached array which is never EMPTY (even
  // when empty, it's a fresh `[]`). Detect via reference identity.
  const hydrated = isBrowser() && clients !== EMPTY;

  const add = useCallback((input: ClientInput): Client | null => {
    const normalized = normalizeInput(input);
    if (!normalized) return null;
    const next: Client = { id: createId(), ...normalized };
    const current = read();
    write([...current, next]);
    return next;
  }, []);

  const update = useCallback(
    (id: string, patch: Partial<Omit<Client, "id">>) => {
      const current = read();
      const idx = current.findIndex((c) => c.id === id);
      if (idx === -1) return;
      const merged: Client = { ...current[idx], ...patch };
      const next = [...current];
      next[idx] = merged;
      write(next);
    },
    [],
  );

  const remove = useCallback((id: string) => {
    const current = read();
    write(current.filter((c) => c.id !== id));
  }, []);

  const replaceAll = useCallback((next: Client[]) => {
    write(next);
  }, []);

  const mergeByName = useCallback(
    (inputs: ClientInput[]): { added: number; skipped: number } => {
      const current = read();
      const existing = new Set(
        current.map((c) => `${c.name.toLowerCase()}|${c.postcode}`),
      );
      let added = 0;
      let skipped = 0;
      const next = [...current];
      for (const input of inputs) {
        const normalized = normalizeInput(input);
        if (!normalized) {
          skipped++;
          continue;
        }
        const key = `${normalized.name.toLowerCase()}|${normalized.postcode}`;
        if (existing.has(key)) {
          skipped++;
          continue;
        }
        existing.add(key);
        next.push({ id: createId(), ...normalized });
        added++;
      }
      write(next);
      return { added, skipped };
    },
    [],
  );

  return { clients, hydrated, add, update, remove, replaceAll, mergeByName };
}
