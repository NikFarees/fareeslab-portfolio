import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Called once a day by a Vercel cron (vercel.json). A free Supabase project pauses
 * after a week with no queries, which would switch the guestbook off.
 */
export async function GET() {
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!base || !key) return NextResponse.json({ ok: false }, { status: 503 });
  const res = await fetch(`${base}/rest/v1/rpc/guestbook_page`, { headers: { apikey: key }, cache: "no-store" });
  return NextResponse.json({ ok: res.ok }, { status: res.ok ? 200 : 502 });
}
