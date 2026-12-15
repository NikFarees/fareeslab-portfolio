import { createHash } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { BOTTOM_MAX, NAME_MAX, NOTE_MAX, TOP_MAX, isInk, isShape, presetById, withCountry } from "@/lib/guestbook";
import { moderate } from "@/lib/moderation";

export const dynamic = "force-dynamic";

const BASE = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_ANON_KEY;
const TAG = "guestbook";

const headers = () => ({ apikey: KEY ?? "", "Content-Type": "application/json" });
const noStore = { "Cache-Control": "private, no-store" };

function country(req: NextRequest) {
  const c = req.headers.get("x-vercel-ip-country")?.toUpperCase() ?? "";
  return /^[A-Z]{2}$/.test(c) ? c : null;
}

/** A daily-rotating hash of the visitor's IP, only used for rate limits. The IP itself is never stored. */
function ipHash(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.ip || "";
  if (!ip) return null;
  const day = new Date().toISOString().slice(0, 10);
  return createHash("sha256").update(`${process.env.GUESTBOOK_SALT ?? ""}|${day}|${ip}`).digest("hex").slice(0, 32);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A finite number clamped to a range, or null. */
function num(v: unknown, min: number, max: number, int = false) {
  if (typeof v !== "number" || !Number.isFinite(v)) return null;
  const n = Math.min(max, Math.max(min, v));
  return int ? Math.round(n) : Math.round(n * 10) / 10;
}

/** Strip control characters and squash whitespace. */
const clean = (s: unknown, max: number) =>
  typeof s === "string" ? s.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "";

export async function GET(req: NextRequest) {
  if (!BASE || !KEY) return NextResponse.json({ error: "Guestbook is not set up" }, { status: 503, headers: noStore });
  try {
    // Shared by every visitor for up to a minute; a new stamp or note clears it.
    const n = Number(req.nextUrl.searchParams.get("page"));
    const page = Number.isInteger(n) && n >= 1 && n <= 100000 ? `?p_page=${n}` : "";
    const res = await fetch(`${BASE}/rest/v1/rpc/guestbook_page${page}`, { headers: headers(), next: { revalidate: 60, tags: [TAG] } });
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    return NextResponse.json({ ...data, country: country(req) }, { headers: noStore });
  } catch {
    return NextResponse.json({ error: "Guestbook is unavailable" }, { status: 503, headers: noStore });
  }
}

export async function POST(req: NextRequest) {
  if (!BASE || !KEY) return NextResponse.json({ ok: false }, { status: 503 });

  // Only accept posts from this site.
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return NextResponse.json({ ok: false }, { status: 403 });

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ ok: false }, { status: 400 });

  const secret = process.env.GUESTBOOK_SECRET;
  if (!secret && body.type !== "undo") return NextResponse.json({ ok: false }, { status: 503 });

  const call = async (fn: string, args: Record<string, unknown>) => {
    const res = await fetch(`${BASE}/rest/v1/rpc/${fn}`, { method: "POST", headers: headers(), body: JSON.stringify(args), cache: "no-store" });
    return res.ok ? res.json() : null;
  };
  const refuse = (reason: string) => NextResponse.json({ ok: false, reason }, { status: 422 });

  // Three refused tries in a day and that IP is done for the day.
  const ip = ipHash(req);
  const STRIKES = 3;
  const blocked = () => NextResponse.json({ ok: false, reason: "blocked" }, { status: 403 });
  const strikeOut = async () => ip && (await call("gb_strike", { p_secret: secret, p_ip_hash: ip })) >= STRIKES;
  const strike = async (reason: string) => {
    const n = ip ? Number(await call("gb_strike", { p_secret: secret, p_ip_hash: ip, p_add: true })) : 0;
    return n >= STRIKES ? blocked() : NextResponse.json({ ok: false, reason, left: Math.max(0, STRIKES - n) }, { status: 422 });
  };

  try {
    if ((body.type === "stamp" || body.type === "note") && (await strikeOut())) return blocked();

    if (body.type === "stamp") {
      if (!isShape(body.shape) || !isInk(body.color)) return NextResponse.json({ ok: false }, { status: 400 });
      const top = clean(body.top, TOP_MAX);
      const bottom = clean(body.bottom, BOTTOM_MAX);
      if (!top) return NextResponse.json({ ok: false }, { status: 400 });
      const cc = country(req);
      const preset = typeof body.preset === "string" ? presetById(body.preset) : undefined;
      // Preset words need no check; anything typed by the visitor does.
      const isPreset = !!preset && preset.top === top && withCountry(preset.bottom, cc) === bottom;
      if (!isPreset) {
        const m = await moderate(`${top} / ${bottom}`, "text for a rubber stamp (two short lines)");
        if (m.verdict === "block") return strike(m.reason ?? "rude");
        if (m.verdict === "review" && m.ai) return refuse("unsure");
      }
      const out = await call("gb_place", {
        p_secret: secret, p_kind: isPreset ? preset!.id : "custom", p_shape: body.shape, p_color: body.color, p_top: top, p_bottom: bottom,
        p_country: cc, p_ip_hash: ip, p_x: num(body.x, 0, 100), p_y: num(body.y, 0, 100), p_rot: num(body.rot, -30, 30, true),
      });
      // { id, token } back to this visitor only, so they can undo within a few minutes.
      if (!out?.id) return NextResponse.json({ ok: false }, { status: 429 });
      revalidateTag(TAG);
      return NextResponse.json({ ok: true, id: out.id, token: out.token });
    }

    if (body.type === "undo" && Number.isInteger(body.id) && typeof body.token === "string" && UUID.test(body.token)) {
      const ok = (await call("remove_stamp", { p_id: body.id, p_token: body.token })) === true;
      if (ok) revalidateTag(TAG);
      return NextResponse.json({ ok }, { status: ok ? 200 : 410 });
    }

    if (body.type === "note") {
      // Bots fill the hidden field; tell them it worked and drop it.
      if (body.website) return NextResponse.json({ ok: true, posted: false });
      const name = clean(body.name, NAME_MAX);
      const text = clean(body.body, NOTE_MAX);
      if (!name || !text) return NextResponse.json({ ok: false }, { status: 400 });
      // Notes only come with a stamp: the visitor's own, proven by its undo token.
      const pinned = Number.isInteger(body.stamp) && typeof body.token === "string" && UUID.test(body.token);
      if (!pinned) return NextResponse.json({ ok: false, reason: "nostamp" }, { status: 400 });
      const m = await moderate(`${name}: ${text}`, "guestbook note (a first name, then one line)");
      if (m.verdict === "block") return strike(m.reason ?? "rude");
      // Passed the word filter: post it, unless Gemini read it and wasn't sure.
      const posted = m.verdict === "allow" || !m.ai;
      const ok = (await call("gb_note", {
        p_secret: secret, p_name: name, p_body: text, p_country: country(req), p_ip_hash: ip, p_approved: posted,
        // Pinned to the visitor's own stamp; the database checks the undo token.
        p_stamp_id: body.stamp, p_token: body.token,
      })) === true;
      if (ok && posted) revalidateTag(TAG);
      return NextResponse.json({ ok, posted }, { status: ok ? 200 : 429 });
    }

    return NextResponse.json({ ok: false }, { status: 400 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
