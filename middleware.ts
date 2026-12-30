import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { botFrom } from "@/lib/bots";

/** Counts bots for /visitors. They rarely run scripts, so the in-page tracker never sees them. */
export function middleware(req: NextRequest, event: NextFetchEvent) {
  const live = process.env.VERCEL_ENV === "production" || process.env.TRACK_LOCAL === "1";
  const base = process.env.SUPABASE_URL, key = process.env.SUPABASE_ANON_KEY, secret = process.env.GUESTBOOK_SECRET;
  const path = req.nextUrl.pathname;
  const bot = live && base && key && secret ? botFrom(req.headers.get("user-agent") ?? "", path) : null;
  if (bot) {
    // After the response, so nothing waits for it and a database problem can't break a page.
    event.waitUntil(
      fetch(`${base}/rest/v1/rpc/vs_bot`, {
        method: "POST",
        headers: { apikey: key!, "Content-Type": "application/json" },
        body: JSON.stringify({ p_secret: secret, p_name: bot.name, p_kind: bot.kind, p_path: path.slice(0, 80), p_country: req.headers.get("x-vercel-ip-country") }),
      }).then(() => {}, () => {}),
    );
  }
  return NextResponse.next();
}

// Pages and made-up addresses only: not the site's own files, images or API.
export const config = { matcher: ["/((?!_next/|api/|image/|brand/|docs/|favicon.ico|icon.svg|apple-icon).*)"] };
