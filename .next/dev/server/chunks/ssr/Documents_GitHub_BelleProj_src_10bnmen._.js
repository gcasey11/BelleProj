module.exports = [
"[project]/Documents/GitHub/BelleProj/src/lib/clients/csv.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "parseCsv",
    ()=>parseCsv,
    "serializeCsv",
    ()=>serializeCsv
]);
const HEADER = [
    "name",
    "postcode",
    "suburb",
    "lat",
    "lng",
    "geocoded_at"
];
function escapeField(value) {
    if (/[",\n\r]/.test(value)) {
        return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
}
function formatCoord(n) {
    return typeof n === "number" && Number.isFinite(n) ? n.toFixed(6) : "";
}
function formatTimestamp(ms) {
    if (typeof ms !== "number" || !Number.isFinite(ms)) return "";
    try {
        return new Date(ms).toISOString();
    } catch  {
        return "";
    }
}
function serializeCsv(clients) {
    const lines = [
        HEADER.join(",")
    ];
    for (const c of clients){
        lines.push([
            escapeField(c.name),
            escapeField(c.postcode),
            escapeField(c.suburb ?? ""),
            formatCoord(c.lat),
            formatCoord(c.lng),
            escapeField(formatTimestamp(c.geocodedAt))
        ].join(","));
    }
    return `${lines.join("\n")}\n`;
}
// RFC 4180 minimal parser. Returns rows of string arrays.
function parseRows(input) {
    const rows = [];
    let field = "";
    let row = [];
    let inQuotes = false;
    let i = 0;
    const len = input.length;
    const pushField = ()=>{
        row.push(field);
        field = "";
    };
    const pushRow = ()=>{
        rows.push(row);
        row = [];
    };
    while(i < len){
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
function parseOptionalNumber(value) {
    if (value === undefined) return undefined;
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : undefined;
}
function parseOptionalTimestamp(value) {
    if (value === undefined) return undefined;
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    // Accept ISO strings or numeric ms epochs.
    const asNumber = Number(trimmed);
    if (Number.isFinite(asNumber) && trimmed !== "") return asNumber;
    const ms = Date.parse(trimmed);
    return Number.isFinite(ms) ? ms : undefined;
}
function parseCsv(input) {
    const errors = [];
    const rows = parseRows(input).filter((r)=>!(r.length === 1 && r[0].trim() === ""));
    if (rows.length === 0) {
        return {
            rows: [],
            errors: [
                "CSV is empty"
            ]
        };
    }
    const header = rows[0].map((h)=>h.trim().toLowerCase());
    const nameIdx = header.indexOf("name");
    const postcodeIdx = header.indexOf("postcode");
    if (nameIdx === -1 || postcodeIdx === -1) {
        errors.push('CSV header must include "name" and "postcode" columns');
        return {
            rows: [],
            errors
        };
    }
    const latIdx = header.indexOf("lat");
    const lngIdx = header.indexOf("lng");
    const suburbIdx = header.indexOf("suburb");
    const geocodedAtIdx = header.indexOf("geocoded_at");
    const out = [];
    for(let r = 1; r < rows.length; r++){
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
        const suburb = suburbIdx === -1 ? undefined : (row[suburbIdx] ?? "").trim() || undefined;
        const item = {
            name,
            postcode
        };
        if (suburb) item.suburb = suburb;
        if (lat !== undefined && lng !== undefined) {
            item.lat = lat;
            item.lng = lng;
            const ts = geocodedAtIdx === -1 ? undefined : parseOptionalTimestamp(row[geocodedAtIdx]);
            if (ts !== undefined) item.geocodedAt = ts;
        }
        out.push(item);
    }
    return {
        rows: out,
        errors
    };
}
}),
"[project]/Documents/GitHub/BelleProj/src/lib/clients/types.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "createId",
    ()=>createId,
    "isValidPostcode",
    ()=>isValidPostcode,
    "normalizeInput",
    ()=>normalizeInput
]);
function createId() {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
        return crypto.randomUUID();
    }
    return `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}
const POSTCODE_RE = /^\d{4}$/;
function isValidPostcode(value) {
    return POSTCODE_RE.test(value.trim());
}
function validCoord(lat, lng) {
    return typeof lat === "number" && typeof lng === "number" && Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}
function normalizeInput(input) {
    const name = input.name.trim();
    const postcode = input.postcode.trim();
    if (!name || !postcode) return null;
    if (!isValidPostcode(postcode)) return null;
    const out = {
        name,
        postcode
    };
    const suburb = input.suburb?.trim();
    if (suburb) out.suburb = suburb;
    if (validCoord(input.lat, input.lng)) {
        out.lat = input.lat;
        out.lng = input.lng;
        if (typeof input.geocodedAt === "number" && Number.isFinite(input.geocodedAt)) {
            out.geocodedAt = input.geocodedAt;
        }
    }
    return out;
}
}),
"[project]/Documents/GitHub/BelleProj/src/lib/clients/useClients.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useClients",
    ()=>useClients
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Documents/GitHub/BelleProj/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$clients$2f$types$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Documents/GitHub/BelleProj/src/lib/clients/types.ts [app-ssr] (ecmascript)");
"use client";
;
;
const STORAGE_KEY = "belleproj:clients:v2";
const EVENT_NAME = "belleproj:clients:changed";
function isBrowser() {
    return ("TURBOPACK compile-time value", "undefined") !== "undefined";
}
function read() {
    if (!isBrowser()) return [];
    //TURBOPACK unreachable
    ;
}
function write(next) {
    if (!isBrowser()) return;
    //TURBOPACK unreachable
    ;
}
function subscribe(onChange) {
    if (!isBrowser()) return ()=>{};
    //TURBOPACK unreachable
    ;
    const handler = undefined;
}
// Stable snapshot caching: localStorage reads return new array references each
// call, which breaks useSyncExternalStore's identity check. Re-read only on
// version bump.
let cachedSnapshot = [];
let cachedSerialized = null;
function getSnapshot() {
    if (!isBrowser()) return cachedSnapshot;
    //TURBOPACK unreachable
    ;
    const raw = undefined;
}
const EMPTY = [];
function getServerSnapshot() {
    return EMPTY;
}
function useClients() {
    const clients = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useSyncExternalStore"])(subscribe, getSnapshot, getServerSnapshot);
    // `clients === EMPTY` on the very first render before hydration; after
    // hydration getSnapshot returns the cached array which is never EMPTY (even
    // when empty, it's a fresh `[]`). Detect via reference identity.
    const hydrated = isBrowser() && clients !== EMPTY;
    const add = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((input)=>{
        const normalized = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$clients$2f$types$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["normalizeInput"])(input);
        if (!normalized) return null;
        const next = {
            id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$clients$2f$types$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createId"])(),
            ...normalized
        };
        const current = read();
        write([
            ...current,
            next
        ]);
        return next;
    }, []);
    const update = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((id, patch)=>{
        const current = read();
        const idx = current.findIndex((c)=>c.id === id);
        if (idx === -1) return;
        const merged = {
            ...current[idx],
            ...patch
        };
        const next = [
            ...current
        ];
        next[idx] = merged;
        write(next);
    }, []);
    const remove = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((id)=>{
        const current = read();
        write(current.filter((c)=>c.id !== id));
    }, []);
    const replaceAll = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((next)=>{
        write(next);
    }, []);
    const mergeByName = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((inputs)=>{
        const current = read();
        const existing = new Set(current.map((c)=>`${c.name.toLowerCase()}|${c.postcode}`));
        let added = 0;
        let skipped = 0;
        const next = [
            ...current
        ];
        for (const input of inputs){
            const normalized = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$clients$2f$types$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["normalizeInput"])(input);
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
            next.push({
                id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$clients$2f$types$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createId"])(),
                ...normalized
            });
            added++;
        }
        write(next);
        return {
            added,
            skipped
        };
    }, []);
    return {
        clients,
        hydrated,
        add,
        update,
        remove,
        replaceAll,
        mergeByName
    };
}
}),
"[project]/Documents/GitHub/BelleProj/src/lib/geocode/client.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Browser-side wrapper around the /api/geocode Route Handler.
__turbopack_context__.s([
    "fetchGeocode",
    ()=>fetchGeocode
]);
async function fetchGeocode(query, opts = {}) {
    const q = query.trim();
    if (!q) return {
        ok: false,
        status: 400,
        error: "missing query"
    };
    const url = new URL("/api/geocode", window.location.origin);
    url.searchParams.set("q", q);
    if (opts.mode) url.searchParams.set("mode", opts.mode);
    let res;
    try {
        res = await fetch(url, {
            signal: opts.signal
        });
    } catch (err) {
        return {
            ok: false,
            status: 0,
            error: err.message || "network error"
        };
    }
    if (res.ok) {
        const hit = await res.json();
        return {
            ok: true,
            hit
        };
    }
    let error = `HTTP ${res.status}`;
    try {
        const body = await res.json();
        if (body?.error) error = body.error;
    } catch  {
    /* ignore */ }
    return {
        ok: false,
        status: res.status,
        error
    };
}
}),
"[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ClientsPage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Documents/GitHub/BelleProj/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Documents/GitHub/BelleProj/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Documents/GitHub/BelleProj/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$clients$2f$csv$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Documents/GitHub/BelleProj/src/lib/clients/csv.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$clients$2f$types$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Documents/GitHub/BelleProj/src/lib/clients/types.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$clients$2f$useClients$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Documents/GitHub/BelleProj/src/lib/clients/useClients.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$geocode$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Documents/GitHub/BelleProj/src/lib/geocode/client.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
;
;
function downloadBlob(filename, content, mime) {
    const blob = new Blob([
        content
    ], {
        type: mime
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}
function ClientsPage() {
    const { clients, hydrated, add, update, remove, replaceAll, mergeByName } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$clients$2f$useClients$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useClients"])();
    const [name, setName] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [postcode, setPostcode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [save, setSave] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({
        kind: "idle"
    });
    const fileInputRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const sorted = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>[
            ...clients
        ].sort((a, b)=>a.name.localeCompare(b.name)), [
        clients
    ]);
    const handleAdd = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (event)=>{
        event.preventDefault();
        const trimmedName = name.trim();
        const trimmedPostcode = postcode.trim();
        if (!trimmedName || !trimmedPostcode) {
            setSave({
                kind: "error",
                message: "Name and postcode are required"
            });
            return;
        }
        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$clients$2f$types$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isValidPostcode"])(trimmedPostcode)) {
            setSave({
                kind: "error",
                message: "Postcode must be 4 digits"
            });
            return;
        }
        setSave({
            kind: "saving"
        });
        const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$geocode$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["fetchGeocode"])(trimmedPostcode, {
            mode: "postcode"
        });
        if (!result.ok) {
            const message = result.status === 404 ? `Could not find postcode "${trimmedPostcode}"` : `Geocoding failed: ${result.error}`;
            setSave({
                kind: "error",
                message
            });
            return;
        }
        const created = add({
            name: trimmedName,
            postcode: trimmedPostcode
        });
        if (created) {
            update(created.id, {
                lat: result.hit.lat,
                lng: result.hit.lng,
                suburb: result.hit.suburb,
                geocodedAt: Date.now()
            });
        }
        setName("");
        setPostcode("");
        setSave({
            kind: "idle"
        });
    }, [
        name,
        postcode,
        add,
        update
    ]);
    const handleExport = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        const csv = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$clients$2f$csv$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serializeCsv"])(clients);
        downloadBlob("clients.csv", csv, "text/csv");
    }, [
        clients
    ]);
    const handleImport = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (event)=>{
        const file = event.target.files?.[0];
        event.target.value = ""; // allow re-importing the same file later
        if (!file) return;
        const text = await file.text();
        const { rows, errors } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$clients$2f$csv$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["parseCsv"])(text);
        if (errors.length > 0 && rows.length === 0) {
            alert(`CSV import failed:\n${errors.join("\n")}`);
            return;
        }
        const summary = `Import ${rows.length} row${rows.length === 1 ? "" : "s"} from ${file.name}.${errors.length > 0 ? `\n\n${errors.length} row(s) skipped.` : ""}\n\nReplace existing list (OK) or merge (Cancel)?`;
        const replace = window.confirm(summary);
        if (replace) {
            const next = rows.map((r)=>({
                    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$clients$2f$types$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createId"])(),
                    name: r.name,
                    postcode: r.postcode,
                    ...r.suburb ? {
                        suburb: r.suburb
                    } : {},
                    ...typeof r.lat === "number" && typeof r.lng === "number" ? {
                        lat: r.lat,
                        lng: r.lng,
                        geocodedAt: r.geocodedAt
                    } : {}
                }));
            replaceAll(next);
        } else {
            const { added, skipped } = mergeByName(rows);
            if (skipped > 0) {
                alert(`Merged: ${added} added, ${skipped} duplicates skipped`);
            }
        }
    }, [
        mergeByName,
        replaceAll
    ]);
    const handleDelete = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])((id, displayName)=>{
        if (window.confirm(`Delete "${displayName}"?`)) remove(id);
    }, [
        remove
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
        className: "mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-6 py-10",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                className: "flex flex-col gap-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                        className: "text-sm",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                href: "/",
                                className: "text-blue-600 hover:underline",
                                children: "← Home"
                            }, void 0, false, {
                                fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                                lineNumber: 138,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "mx-2 text-zinc-400",
                                children: "·"
                            }, void 0, false, {
                                fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                                lineNumber: 141,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                href: "/search",
                                className: "text-blue-600 hover:underline",
                                children: "Radius search"
                            }, void 0, false, {
                                fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                                lineNumber: 142,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                        lineNumber: 137,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                        className: "text-2xl font-semibold",
                        children: "Clients"
                    }, void 0, false, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                        lineNumber: 146,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-sm text-zinc-600 dark:text-zinc-400",
                        children: [
                            "Stored locally in your browser. ",
                            clients.length,
                            " ",
                            clients.length === 1 ? "client" : "clients",
                            "."
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                        lineNumber: 147,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                lineNumber: 136,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: "rounded-lg border border-zinc-200 p-4 dark:border-zinc-800",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                        className: "mb-3 text-lg font-medium",
                        children: "Add a client"
                    }, void 0, false, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                        lineNumber: 154,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                        onSubmit: handleAdd,
                        className: "flex flex-col gap-3 sm:flex-row sm:items-end",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "flex flex-1 flex-col gap-1 text-sm",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: "Name"
                                    }, void 0, false, {
                                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                                        lineNumber: 160,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        required: true,
                                        value: name,
                                        onChange: (e)=>setName(e.target.value),
                                        className: "rounded border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                                    }, void 0, false, {
                                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                                        lineNumber: 161,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                                lineNumber: 159,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "flex flex-1 flex-col gap-1 text-sm",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: "Postcode (4 digits)"
                                    }, void 0, false, {
                                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                                        lineNumber: 169,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        required: true,
                                        value: postcode,
                                        onChange: (e)=>setPostcode(e.target.value.replace(/\D/g, "").slice(0, 4)),
                                        inputMode: "numeric",
                                        pattern: "\\d{4}",
                                        maxLength: 4,
                                        placeholder: "e.g. 2031",
                                        className: "rounded border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                                    }, void 0, false, {
                                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                                        lineNumber: 170,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                                lineNumber: 168,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "submit",
                                disabled: save.kind === "saving",
                                className: "rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900",
                                children: save.kind === "saving" ? "Verifying…" : "Add"
                            }, void 0, false, {
                                fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                                lineNumber: 183,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                        lineNumber: 155,
                        columnNumber: 9
                    }, this),
                    save.kind === "error" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "mt-2 text-sm text-red-600 dark:text-red-400",
                        children: save.message
                    }, void 0, false, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                        lineNumber: 192,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                lineNumber: 153,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: "flex flex-wrap items-center gap-3",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        onClick: handleExport,
                        disabled: clients.length === 0,
                        className: "rounded border border-zinc-300 px-3 py-1.5 text-sm disabled:opacity-50 dark:border-zinc-700",
                        children: "Export CSV"
                    }, void 0, false, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                        lineNumber: 199,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        onClick: ()=>fileInputRef.current?.click(),
                        className: "rounded border border-zinc-300 px-3 py-1.5 text-sm dark:border-zinc-700",
                        children: "Import CSV…"
                    }, void 0, false, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                        lineNumber: 207,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                        ref: fileInputRef,
                        type: "file",
                        accept: ".csv,text/csv",
                        onChange: handleImport,
                        className: "hidden"
                    }, void 0, false, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                        lineNumber: 214,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "text-xs text-zinc-500",
                        children: [
                            "CSV header: ",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                                children: "name,postcode"
                            }, void 0, false, {
                                fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                                lineNumber: 222,
                                columnNumber: 23
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                        lineNumber: 221,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                lineNumber: 198,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                children: !hydrated ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "text-sm text-zinc-500",
                    children: "Loading…"
                }, void 0, false, {
                    fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                    lineNumber: 228,
                    columnNumber: 11
                }, this) : sorted.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "text-sm text-zinc-500",
                    children: "No clients yet. Add one above or import a CSV."
                }, void 0, false, {
                    fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                    lineNumber: 230,
                    columnNumber: 11
                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(ClientWarnings, {
                            clients: sorted
                        }, void 0, false, {
                            fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                            lineNumber: 235,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                            className: "divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800",
                            children: sorted.map((c)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(ClientRow, {
                                    client: c,
                                    onUpdate: (patch)=>update(c.id, patch),
                                    onDelete: ()=>handleDelete(c.id, c.name)
                                }, c.id, false, {
                                    fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                                    lineNumber: 238,
                                    columnNumber: 17
                                }, this))
                        }, void 0, false, {
                            fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                            lineNumber: 236,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true)
            }, void 0, false, {
                fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                lineNumber: 226,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("footer", {
                className: "mt-auto text-xs text-zinc-500",
                children: "Geocoding by Nominatim · © OpenStreetMap contributors"
            }, void 0, false, {
                fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                lineNumber: 250,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
        lineNumber: 135,
        columnNumber: 5
    }, this);
}
function ClientRow({ client, onUpdate, onDelete }) {
    const [editing, setEditing] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [name, setName] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(client.name);
    const [postcode, setPostcode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(client.postcode);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [busy, setBusy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const save = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        const trimmedName = name.trim();
        const trimmedPostcode = postcode.trim();
        if (!trimmedName || !trimmedPostcode) {
            setError("Name and postcode are required");
            return;
        }
        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$clients$2f$types$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isValidPostcode"])(trimmedPostcode)) {
            setError("Postcode must be 4 digits");
            return;
        }
        const patch = {
            name: trimmedName
        };
        if (trimmedPostcode !== client.postcode) {
            setBusy(true);
            const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$geocode$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["fetchGeocode"])(trimmedPostcode, {
                mode: "postcode"
            });
            setBusy(false);
            if (!result.ok) {
                setError(result.status === 404 ? `Could not find postcode "${trimmedPostcode}"` : `Geocoding failed: ${result.error}`);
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
    }, [
        name,
        postcode,
        client.postcode,
        onUpdate
    ]);
    if (!editing) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
            className: "flex items-center justify-between gap-4 px-4 py-3",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "min-w-0",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "truncate font-medium",
                            children: client.name
                        }, void 0, false, {
                            fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                            lineNumber: 311,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "truncate text-sm text-zinc-500",
                            children: [
                                client.postcode || "—",
                                client.suburb ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "text-zinc-400",
                                    children: [
                                        " · ",
                                        client.suburb
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                                    lineNumber: 315,
                                    columnNumber: 15
                                }, this) : null
                            ]
                        }, void 0, true, {
                            fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                            lineNumber: 312,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(ClientBadges, {
                            client: client
                        }, void 0, false, {
                            fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                            lineNumber: 318,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                    lineNumber: 310,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex shrink-0 gap-2",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            onClick: ()=>{
                                setEditing(true);
                                setName(client.name);
                                setPostcode(client.postcode);
                                setError(null);
                            },
                            className: "rounded border border-zinc-300 px-2 py-1 text-xs dark:border-zinc-700",
                            children: "Edit"
                        }, void 0, false, {
                            fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                            lineNumber: 321,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            onClick: onDelete,
                            className: "rounded border border-red-300 px-2 py-1 text-xs text-red-600 dark:border-red-900 dark:text-red-400",
                            children: "Delete"
                        }, void 0, false, {
                            fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                            lineNumber: 333,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                    lineNumber: 320,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
            lineNumber: 309,
            columnNumber: 7
        }, this);
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
        className: "flex flex-col gap-2 px-4 py-3",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-col gap-2 sm:flex-row",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                        value: name,
                        onChange: (e)=>setName(e.target.value),
                        className: "flex-1 rounded border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                    }, void 0, false, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                        lineNumber: 348,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                        value: postcode,
                        onChange: (e)=>setPostcode(e.target.value.replace(/\D/g, "").slice(0, 4)),
                        inputMode: "numeric",
                        pattern: "\\d{4}",
                        maxLength: 4,
                        className: "flex-1 rounded border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                    }, void 0, false, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                        lineNumber: 353,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                lineNumber: 347,
                columnNumber: 7
            }, this),
            error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "text-xs text-red-600 dark:text-red-400",
                children: error
            }, void 0, false, {
                fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                lineNumber: 365,
                columnNumber: 9
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex gap-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        onClick: save,
                        disabled: busy,
                        className: "rounded bg-zinc-900 px-3 py-1 text-xs text-white disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900",
                        children: busy ? "Verifying…" : "Save"
                    }, void 0, false, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                        lineNumber: 368,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        onClick: ()=>{
                            setEditing(false);
                            setError(null);
                        },
                        className: "rounded border border-zinc-300 px-3 py-1 text-xs dark:border-zinc-700",
                        children: "Cancel"
                    }, void 0, false, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                        lineNumber: 376,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                lineNumber: 367,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
        lineNumber: 346,
        columnNumber: 5
    }, this);
}
function clientIssues(c) {
    const invalidPostcode = !(0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$clients$2f$types$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isValidPostcode"])(c.postcode);
    const missingCoords = typeof c.lat !== "number" || typeof c.lng !== "number" || !Number.isFinite(c.lat) || !Number.isFinite(c.lng);
    return {
        invalidPostcode,
        missingCoords
    };
}
function ClientBadges({ client }) {
    const { invalidPostcode, missingCoords } = clientIssues(client);
    if (!invalidPostcode && !missingCoords) return null;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "mt-1 flex flex-wrap gap-1",
        children: [
            invalidPostcode && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "rounded bg-red-100 px-1.5 py-0.5 text-[11px] font-medium text-red-700 dark:bg-red-950 dark:text-red-300",
                children: "Invalid postcode"
            }, void 0, false, {
                fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                lineNumber: 410,
                columnNumber: 9
            }, this),
            missingCoords && !invalidPostcode && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-300",
                children: "Not geocoded"
            }, void 0, false, {
                fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                lineNumber: 415,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
        lineNumber: 408,
        columnNumber: 5
    }, this);
}
function ClientWarnings({ clients }) {
    const counts = clients.reduce((acc, c)=>{
        const { invalidPostcode, missingCoords } = clientIssues(c);
        if (invalidPostcode) acc.invalidPostcode++;
        else if (missingCoords) acc.missingCoords++;
        return acc;
    }, {
        invalidPostcode: 0,
        missingCoords: 0
    });
    if (counts.invalidPostcode === 0 && counts.missingCoords === 0) return null;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "mb-3 flex flex-col gap-1 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm dark:border-amber-900 dark:bg-amber-950/40",
        children: [
            counts.invalidPostcode > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "text-red-700 dark:text-red-300",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                        children: counts.invalidPostcode
                    }, void 0, false, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                        lineNumber: 438,
                        columnNumber: 11
                    }, this),
                    " client",
                    counts.invalidPostcode === 1 ? " has" : "s have",
                    " an invalid postcode and will be excluded from searches."
                ]
            }, void 0, true, {
                fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                lineNumber: 437,
                columnNumber: 9
            }, this),
            counts.missingCoords > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "text-amber-800 dark:text-amber-200",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                        children: counts.missingCoords
                    }, void 0, false, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                        lineNumber: 445,
                        columnNumber: 11
                    }, this),
                    " client",
                    counts.missingCoords === 1 ? " has" : "s have",
                    "no coordinates yet. They’ll be geocoded the next time you run a search."
                ]
            }, void 0, true, {
                fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
                lineNumber: 444,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Documents/GitHub/BelleProj/src/app/clients/page.tsx",
        lineNumber: 435,
        columnNumber: 5
    }, this);
}
}),
];

//# sourceMappingURL=Documents_GitHub_BelleProj_src_10bnmen._.js.map