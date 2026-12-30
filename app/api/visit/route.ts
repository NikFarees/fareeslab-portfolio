import { NextResponse, type NextRequest } from "next/server";
import { db, hashed } from "@/lib/visitors";

export const dynamic = "force-dynamic";

const KINDS = ["view", "section", "click"];
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python/i;
const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, max) : "");

function browserOf(ua: string) {
  if (/Edg\//.test(ua)) return "Edge";
  if (/OPR\//.test(ua)) return "Opera";
  if (/SamsungBrowser/.test(ua)) return "Samsung";
  if (/Firefox|FxiOS/.test(ua)) return "Firefox";
  if (/Chrome|CriOS/.test(ua)) return "Chrome";
  if (/Safari/.test(ua)) return "Safari";
  return "Other";
}
const deviceOf = (ua: string) => (/iPad|Tablet|Android(?!.*Mobile)/.test(ua) ? "Tablet" : /Mobi|iPhone/.test(ua) ? "Phone" : "Desktop");

function cityOf(req: NextRequest) {
  try { return text(decodeURIComponent(req.headers.get("x-vercel-ip-city") ?? ""), 60); } catch { return ""; }
}

/** One visit event. Always answers the same, so it tells a prober nothing. */
export async function POST(req: NextRequest) {
  const done = new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  // Only the live site counts. Preview and local visits would mix into the real numbers.
  if (process.env.VERCEL_ENV !== "production" && process.env.TRACK_LOCAL !== "1") return done;

  const ua = req.headers.get("user-agent") ?? "";
  let host = "";
  try { host = new URL(req.headers.get("origin") ?? "").host; } catch { return done; }
  if (host !== req.headers.get("host") || !ua || BOT.test(ua)) return done;

  const raw = await req.text().catch(() => "");
  if (raw.length > 1000) return done;
  let b: Record<string, unknown>;
  try { b = JSON.parse(raw); } catch { return done; }
  const kind = text(b?.kind, 10), path = text(b?.path, 120);
  if (!KINDS.includes(kind) || !path.startsWith("/") || path.startsWith("/visitors")) return done;

  const ip = hashed("limit", req), visitor = hashed("visitor", req, ua)?.slice(0, 16);
  if (!ip || !visitor) return done;
  await db("vs_track", {
    p_ip_hash: ip.slice(0, 32), p_visitor: visitor, p_kind: kind, p_path: path, p_label: text(b.label, 120),
    p_country: req.headers.get("x-vercel-ip-country")?.toUpperCase() ?? null, p_city: cityOf(req),
    p_device: deviceOf(ua), p_browser: browserOf(ua), p_referrer: text(b.referrer, 100),
  });
  return done;
}
