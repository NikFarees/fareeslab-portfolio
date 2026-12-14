import { createHash } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { NAME_MAX, NOTE_MAX, isStampKind } from "@/lib/guestbook";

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

/** Strip control characters and squash whitespace. */
const clean = (s: unknown, max: number) =>
  typeof s === "string" ? s.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "";

export async function GET(req: NextRequest) {
  if (!BASE || !KEY) return NextResponse.json({ error: "Guestbook is not set up" }, { status: 503, headers: noStore });
  try {
    // Shared by every visitor for up to a minute; a new stamp or note clears it.
    const res = await fetch(`${BASE}/rest/v1/rpc/guestbook`, { headers: headers(), next: { revalidate: 60, tags: [TAG] } });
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

  let fn: string;
  let args: Record<string, unknown>;
  if (body.type === "stamp" && isStampKind(body.kind)) {
    fn = "add_stamp";
    args = { p_kind: body.kind, p_country: country(req), p_ip_hash: ipHash(req) };
  } else if (body.type === "note") {
    // Bots fill the hidden field; tell them it worked and drop it.
    if (body.website) return NextResponse.json({ ok: true });
    const name = clean(body.name, NAME_MAX);
    const text = clean(body.body, NOTE_MAX);
    if (!name || !text) return NextResponse.json({ ok: false }, { status: 400 });
    fn = "add_note";
    args = { p_name: name, p_body: text, p_country: country(req), p_ip_hash: ipHash(req) };
  } else {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  try {
    const res = await fetch(`${BASE}/rest/v1/rpc/${fn}`, { method: "POST", headers: headers(), body: JSON.stringify(args), cache: "no-store" });
    const ok = res.ok && (await res.json()) === true;
    if (ok && fn === "add_stamp") revalidateTag(TAG);
    return NextResponse.json({ ok }, { status: ok ? 200 : 429 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
