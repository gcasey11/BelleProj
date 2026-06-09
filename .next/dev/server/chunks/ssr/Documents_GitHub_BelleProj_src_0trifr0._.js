module.exports = [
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
"[project]/Documents/GitHub/BelleProj/src/lib/geo/haversine.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "distanceKm",
    ()=>distanceKm
]);
const EARTH_RADIUS_KM = 6371;
function toRadians(deg) {
    return deg * Math.PI / 180;
}
function distanceKm(a, b) {
    const dLat = toRadians(b.lat - a.lat);
    const dLng = toRadians(b.lng - a.lng);
    const lat1 = toRadians(a.lat);
    const lat2 = toRadians(b.lat);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
    return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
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
"[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>SearchPage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Documents/GitHub/BelleProj/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Documents/GitHub/BelleProj/node_modules/next/dist/client/app-dir/link.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Documents/GitHub/BelleProj/node_modules/next/dist/shared/lib/app-dynamic.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Documents/GitHub/BelleProj/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$clients$2f$useClients$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Documents/GitHub/BelleProj/src/lib/clients/useClients.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$geo$2f$haversine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Documents/GitHub/BelleProj/src/lib/geo/haversine.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$geocode$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Documents/GitHub/BelleProj/src/lib/geocode/client.ts [app-ssr] (ecmascript)");
;
"use client";
;
;
;
;
;
;
;
const SearchMap = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"])(async ()=>{}, {
    loadableGenerated: {
        modules: [
            "[project]/Documents/GitHub/BelleProj/src/components/SearchMap.tsx [app-client] (ecmascript, next/dynamic entry)"
        ]
    },
    ssr: false,
    loading: ()=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "flex h-[480px] items-center justify-center rounded-lg border border-zinc-200 text-sm text-zinc-500 dark:border-zinc-800",
            children: "Loading map…"
        }, void 0, false, {
            fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
            lineNumber: 15,
            columnNumber: 5
        }, ("TURBOPACK compile-time value", void 0))
});
function SearchPage() {
    const { clients, hydrated, update } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$clients$2f$useClients$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useClients"])();
    const [location, setLocation] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [radius, setRadius] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("5");
    const [state, setState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({
        kind: "idle"
    });
    const handleSubmit = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (event)=>{
        event.preventDefault();
        const trimmed = location.trim();
        const radiusKm = Number(radius);
        if (!trimmed) {
            setState({
                kind: "error",
                message: "Enter a location"
            });
            return;
        }
        if (!Number.isFinite(radiusKm) || radiusKm <= 0) {
            setState({
                kind: "error",
                message: "Radius must be a positive number"
            });
            return;
        }
        setState({
            kind: "searching",
            progress: "Locating center…"
        });
        const centerResult = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$geocode$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["fetchGeocode"])(trimmed, {
            mode: "free"
        });
        if (!centerResult.ok) {
            setState({
                kind: "error",
                message: centerResult.status === 404 ? `Could not find "${trimmed}"` : `Geocoding failed: ${centerResult.error}`
            });
            return;
        }
        const center = centerResult.hit;
        // Geocode any clients missing coords. Sequential to respect the server
        // throttle (≤1 req/sec on the upstream).
        const missingClients = clients.filter((c)=>typeof c.lat !== "number" || typeof c.lng !== "number");
        let unresolved = 0;
        const resolved = new Map();
        for (const c of clients){
            if (typeof c.lat === "number" && typeof c.lng === "number") {
                resolved.set(c.id, {
                    lat: c.lat,
                    lng: c.lng,
                    suburb: c.suburb
                });
            }
        }
        for(let i = 0; i < missingClients.length; i++){
            const c = missingClients[i];
            setState({
                kind: "searching",
                progress: `Geocoding ${i + 1} of ${missingClients.length}: postcode ${c.postcode}…`
            });
            const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$geocode$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["fetchGeocode"])(c.postcode, {
                mode: "postcode"
            });
            if (result.ok) {
                resolved.set(c.id, {
                    lat: result.hit.lat,
                    lng: result.hit.lng,
                    suburb: result.hit.suburb
                });
                update(c.id, {
                    lat: result.hit.lat,
                    lng: result.hit.lng,
                    suburb: result.hit.suburb,
                    geocodedAt: Date.now()
                });
            } else {
                unresolved++;
            }
        }
        const hits = [];
        for (const c of clients){
            const coords = resolved.get(c.id);
            if (!coords) continue;
            const d = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$geo$2f$haversine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["distanceKm"])({
                lat: center.lat,
                lng: center.lng
            }, {
                lat: coords.lat,
                lng: coords.lng
            });
            if (d <= radiusKm) hits.push({
                client: c,
                lat: coords.lat,
                lng: coords.lng,
                suburb: coords.suburb ?? c.suburb,
                distanceKm: d
            });
        }
        hits.sort((a, b)=>a.distanceKm - b.distanceKm);
        setState({
            kind: "done",
            center,
            radiusKm,
            hits,
            missing: unresolved
        });
    }, [
        clients,
        location,
        radius,
        update
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
        className: "mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-6 py-10",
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
                                fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                                lineNumber: 145,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "mx-2 text-zinc-400",
                                children: "·"
                            }, void 0, false, {
                                fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                                lineNumber: 148,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                href: "/clients",
                                className: "text-blue-600 hover:underline",
                                children: "Manage clients"
                            }, void 0, false, {
                                fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                                lineNumber: 149,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                        lineNumber: 144,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                        className: "text-2xl font-semibold",
                        children: "Radius search"
                    }, void 0, false, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                        lineNumber: 153,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-sm text-zinc-600 dark:text-zinc-400",
                        children: "Find clients within a given distance of a NSW location."
                    }, void 0, false, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                        lineNumber: 154,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                lineNumber: 143,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                onSubmit: handleSubmit,
                className: "flex flex-col gap-3 rounded-lg border border-zinc-200 p-4 sm:flex-row sm:items-end dark:border-zinc-800",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        className: "flex flex-1 flex-col gap-1 text-sm",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "Location (suburb, postcode, or address)"
                            }, void 0, false, {
                                fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                                lineNumber: 164,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                required: true,
                                value: location,
                                onChange: (e)=>setLocation(e.target.value),
                                placeholder: "e.g. Sydney CBD, Newcastle, Wollongong",
                                className: "rounded border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                            }, void 0, false, {
                                fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                                lineNumber: 165,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                        lineNumber: 163,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        className: "flex w-full flex-col gap-1 text-sm sm:w-32",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "Radius (km)"
                            }, void 0, false, {
                                fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                                lineNumber: 174,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                required: true,
                                type: "number",
                                min: "0.1",
                                step: "0.1",
                                value: radius,
                                onChange: (e)=>setRadius(e.target.value),
                                className: "rounded border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                            }, void 0, false, {
                                fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                                lineNumber: 175,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                        lineNumber: 173,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "submit",
                        disabled: state.kind === "searching" || !hydrated,
                        className: "rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900",
                        children: state.kind === "searching" ? "Searching…" : "Search"
                    }, void 0, false, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                        lineNumber: 185,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                lineNumber: 159,
                columnNumber: 7
            }, this),
            state.kind === "searching" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "text-sm text-zinc-500",
                children: state.progress ?? "Searching…"
            }, void 0, false, {
                fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                lineNumber: 195,
                columnNumber: 9
            }, this),
            state.kind === "error" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                className: "text-sm text-red-600 dark:text-red-400",
                children: state.message
            }, void 0, false, {
                fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                lineNumber: 200,
                columnNumber: 9
            }, this),
            state.kind === "done" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(ResultsView, {
                state: state
            }, void 0, false, {
                fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                lineNumber: 204,
                columnNumber: 33
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("footer", {
                className: "mt-auto text-xs text-zinc-500",
                children: "Geocoding by Nominatim · © OpenStreetMap contributors"
            }, void 0, false, {
                fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                lineNumber: 206,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
        lineNumber: 142,
        columnNumber: 5
    }, this);
}
function ResultsView({ state }) {
    const markers = (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useMemo"])(()=>state.hits.map((h)=>({
                id: h.client.id,
                lat: h.lat,
                lng: h.lng,
                title: h.client.name,
                subtitle: [
                    h.suburb,
                    h.client.postcode,
                    `${h.distanceKm.toFixed(1)} km`
                ].filter(Boolean).join(" — ")
            })), [
        state.hits
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-col gap-3",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-sm text-zinc-600 dark:text-zinc-400",
                        children: [
                            "Center:",
                            " ",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                className: "text-zinc-900 dark:text-zinc-100",
                                children: state.center.displayName
                            }, void 0, false, {
                                fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                                lineNumber: 243,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                        lineNumber: 241,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-sm",
                        children: state.hits.length === 0 ? `No clients within ${state.radiusKm} km.` : `${state.hits.length} client${state.hits.length === 1 ? "" : "s"} within ${state.radiusKm} km:`
                    }, void 0, false, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                        lineNumber: 247,
                        columnNumber: 9
                    }, this),
                    state.missing > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-xs text-amber-600 dark:text-amber-400",
                        children: [
                            state.missing,
                            " client",
                            state.missing === 1 ? "" : "s",
                            " could not be geocoded and were excluded."
                        ]
                    }, void 0, true, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                        lineNumber: 253,
                        columnNumber: 11
                    }, this),
                    state.hits.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("ol", {
                        className: "divide-y divide-zinc-200 overflow-hidden rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800",
                        children: state.hits.map((h)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                className: "flex items-center justify-between px-4 py-3",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "min-w-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "truncate font-medium",
                                                children: h.client.name
                                            }, void 0, false, {
                                                fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                                                lineNumber: 266,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "truncate text-sm text-zinc-500",
                                                children: h.suburb ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                                                    children: [
                                                        h.suburb,
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-zinc-400",
                                                            children: [
                                                                " · ",
                                                                h.client.postcode
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                                                            lineNumber: 271,
                                                            columnNumber: 25
                                                        }, this)
                                                    ]
                                                }, void 0, true) : h.client.postcode
                                            }, void 0, false, {
                                                fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                                                lineNumber: 267,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                                        lineNumber: 265,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "shrink-0 text-sm tabular-nums text-zinc-700 dark:text-zinc-300",
                                        children: [
                                            h.distanceKm.toFixed(1),
                                            " km"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                                        lineNumber: 281,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, h.client.id, true, {
                                fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                                lineNumber: 261,
                                columnNumber: 15
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                        lineNumber: 259,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                lineNumber: 240,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "min-w-0",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(SearchMap, {
                    center: {
                        lat: state.center.lat,
                        lng: state.center.lng
                    },
                    centerLabel: state.center.displayName,
                    radiusKm: state.radiusKm,
                    markers: markers
                }, void 0, false, {
                    fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                    lineNumber: 290,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
                lineNumber: 289,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/Documents/GitHub/BelleProj/src/app/search/page.tsx",
        lineNumber: 239,
        columnNumber: 5
    }, this);
}
}),
];

//# sourceMappingURL=Documents_GitHub_BelleProj_src_0trifr0._.js.map