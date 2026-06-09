import { NextResponse, type NextRequest } from "next/server";
import { geocodeFreeText, geocodePostcode } from "@/lib/geocode/nominatim";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const mode = searchParams.get("mode") === "postcode" ? "postcode" : "free";
  if (!q) {
    return NextResponse.json({ error: "missing query" }, { status: 400 });
  }
  try {
    const hit =
      mode === "postcode" ? await geocodePostcode(q) : await geocodeFreeText(q);
    if (!hit) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }
    return NextResponse.json(hit, {
      headers: {
        "Cache-Control": "public, max-age=86400, s-maxage=86400",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "upstream error";
    console.error("geocode upstream error", err);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
