import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, cookieOptions, originOf } from "@/lib/visitors";

export async function POST(req: NextRequest) {
  const origin = originOf(req);
  if (req.headers.get("origin") !== origin) return new NextResponse(null, { status: 403 });
  const res = NextResponse.redirect(`${origin}/visitors`, 303);
  res.cookies.set(SESSION_COOKIE, "", cookieOptions(0));
  return res;
}
