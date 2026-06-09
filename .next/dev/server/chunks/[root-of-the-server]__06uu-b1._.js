module.exports = [
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[project]/Documents/GitHub/BelleProj/src/lib/geocode/cache.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Tiny LRU cache for geocoder responses. Required by Nominatim usage policy.
__turbopack_context__.s([
    "LruCache",
    ()=>LruCache
]);
class LruCache {
    max;
    ttlMs;
    map = new Map();
    constructor(max, ttlMs){
        this.max = max;
        this.ttlMs = ttlMs;
    }
    get(key) {
        const entry = this.map.get(key);
        if (!entry) return undefined;
        if (entry.expiresAt < Date.now()) {
            this.map.delete(key);
            return undefined;
        }
        // Refresh recency.
        this.map.delete(key);
        this.map.set(key, entry);
        return entry.value;
    }
    set(key, value) {
        if (this.map.has(key)) this.map.delete(key);
        this.map.set(key, {
            value,
            expiresAt: Date.now() + this.ttlMs
        });
        while(this.map.size > this.max){
            const oldest = this.map.keys().next().value;
            if (oldest === undefined) break;
            this.map.delete(oldest);
        }
    }
}
}),
"[project]/Documents/GitHub/BelleProj/src/lib/geocode/throttle.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "throttled",
    ()=>throttled
]);
// Single-thread, ≥1 req/sec gate. Required by Nominatim usage policy.
//
// Module-level state. In Next.js Route Handlers each lambda instance gets its
// own copy of this gate; that's fine for a single-developer app. For multi-
// instance deployments switch to a distributed limiter.
const MIN_INTERVAL_MS = 1100; // 1.1s buffer above the 1 req/sec ceiling.
let chain = Promise.resolve();
let lastRunAt = 0;
function throttled(task) {
    const run = chain.then(async ()=>{
        const wait = Math.max(0, lastRunAt + MIN_INTERVAL_MS - Date.now());
        if (wait > 0) await new Promise((r)=>setTimeout(r, wait));
        lastRunAt = Date.now();
    });
    // Keep chain advancing even if the task throws.
    chain = run.then(()=>undefined, ()=>undefined);
    return run.then(task);
}
}),
"[project]/Documents/GitHub/BelleProj/src/lib/geocode/nominatim.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Server-only Nominatim client.
//
// Compliance notes (https://operations.osmfoundation.org/policies/nominatim/):
// - Custom User-Agent identifying the app + a contact.
// - ≤ 1 request per second (handled by ./throttle).
// - Results cached (./cache).
// - No client-side autocomplete (we only call this from a Route Handler).
// - Attribution shown in the UI ("© OpenStreetMap contributors").
__turbopack_context__.s([
    "geocodeFreeText",
    ()=>geocodeFreeText,
    "geocodePostcode",
    ()=>geocodePostcode
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$geocode$2f$cache$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Documents/GitHub/BelleProj/src/lib/geocode/cache.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$geocode$2f$throttle$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Documents/GitHub/BelleProj/src/lib/geocode/throttle.ts [app-route] (ecmascript)");
;
;
;
// NSW-wide bounding box.
// Nominatim viewbox order: left,top,right,bottom (lon_min, lat_max, lon_max, lat_min).
const NSW_VIEWBOX = "140.999,-28.157,153.638,-37.505";
const cache = new __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$geocode$2f$cache$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["LruCache"](500, 1000 * 60 * 60 * 24);
const PLACEHOLDER_CONTACTS = new Set([
    "dev@example.com",
    "you@example.com",
    "example@example.com"
]);
function userAgent() {
    const contact = process.env.GEOCODE_CONTACT?.trim() ?? "";
    if (!contact || PLACEHOLDER_CONTACTS.has(contact.toLowerCase())) {
        throw new Error("GEOCODE_CONTACT env var is missing or set to a placeholder. " + "Set it to a real email/URL in .env.local (Nominatim rejects stock User-Agents).");
    }
    return `BelleProj/0.1 (+${contact})`;
}
function normalize(query) {
    return query.trim().toLowerCase().replace(/\s+/g, " ");
}
async function fetchNominatim(query, opts = {}) {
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
            "Accept-Language": "en"
        },
        cache: "no-store"
    });
    if (!res.ok) {
        throw new Error(`Nominatim ${res.status}`);
    }
    const data = await res.json();
    return Array.isArray(data) ? data : [];
}
function pickSuburb(addr) {
    if (!addr) return undefined;
    return addr.suburb ?? addr.neighbourhood ?? addr.village ?? addr.town ?? addr.hamlet ?? addr.locality ?? addr.city ?? addr.municipality;
}
function toHit(r) {
    const lat = Number(r.lat);
    const lng = Number(r.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    const hit = {
        lat,
        lng,
        displayName: r.display_name
    };
    const suburb = pickSuburb(r.address);
    if (suburb) hit.suburb = suburb;
    return hit;
}
async function geocodePostcodeFresh(postcode) {
    const p = postcode.trim();
    if (!/^\d{4}$/.test(p)) return null;
    // Pass 1: structured postalcode query, AU-wide. Nominatim resolves these to
    // a centroid feature (class=place, type=postcode).
    let results = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$geocode$2f$throttle$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["throttled"])(()=>fetchNominatim("", {
            postalcode: p,
            country: "Australia",
            bounded: false,
            limit: 3
        }));
    // Pass 2: fall back to a free-text query — some postcodes don't have a
    // dedicated centroid in OSM but resolve via address search.
    if (results.length === 0) {
        results = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$geocode$2f$throttle$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["throttled"])(()=>fetchNominatim(`${p}, NSW, Australia`, {
                bounded: false,
                limit: 1
            }));
    }
    if (results.length === 0) return null;
    return toHit(results[0]);
}
async function geocodeFreeTextFresh(query) {
    const q = query.trim();
    if (!q) return null;
    const hasRegion = /sydney|nsw|new south wales|australia/i.test(q);
    const full = hasRegion ? q : `${q}, NSW, Australia`;
    const results = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$geocode$2f$throttle$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["throttled"])(()=>fetchNominatim(full, {
            limit: 1
        }));
    if (results.length === 0) return null;
    return toHit(results[0]);
}
async function withCache(cacheKey, fn) {
    const key = normalize(cacheKey);
    if (!key) return null;
    const cached = cache.get(key);
    if (cached !== undefined) return cached;
    const hit = await fn();
    cache.set(key, hit);
    return hit;
}
function geocodePostcode(postcode) {
    return withCache(`postcode:${postcode}`, ()=>geocodePostcodeFresh(postcode));
}
function geocodeFreeText(query) {
    return withCache(`free:${query}`, ()=>geocodeFreeTextFresh(query));
}
}),
"[project]/Documents/GitHub/BelleProj/src/app/api/geocode/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET,
    "runtime",
    ()=>runtime
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Documents/GitHub/BelleProj/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$geocode$2f$nominatim$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/Documents/GitHub/BelleProj/src/lib/geocode/nominatim.ts [app-route] (ecmascript)");
;
;
const runtime = "nodejs";
async function GET(request) {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() ?? "";
    const mode = searchParams.get("mode") === "postcode" ? "postcode" : "free";
    if (!q) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "missing query"
        }, {
            status: 400
        });
    }
    try {
        const hit = mode === "postcode" ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$geocode$2f$nominatim$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["geocodePostcode"])(q) : await (0, __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$src$2f$lib$2f$geocode$2f$nominatim$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["geocodeFreeText"])(q);
        if (!hit) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: "not found"
            }, {
                status: 404
            });
        }
        return __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(hit, {
            headers: {
                "Cache-Control": "public, max-age=86400, s-maxage=86400"
            }
        });
    } catch (err) {
        const message = err instanceof Error ? err.message : "upstream error";
        console.error("geocode upstream error", err);
        return __TURBOPACK__imported__module__$5b$project$5d2f$Documents$2f$GitHub$2f$BelleProj$2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: message
        }, {
            status: 502
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__06uu-b1._.js.map