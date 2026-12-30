import { NextResponse, type NextRequest } from "next/server";
import { LOGIN_COOKIE, LOGIN_SECONDS, cookieOptions, db, hashed, logLogin, loginConfig, originOf, random, seal, sha256url } from "@/lib/visitors";

export const dynamic = "force-dynamic";

/** Start a GitHub sign-in. It asks for no permissions, only who is signing in. */
export async function GET(req: NextRequest) {
  const origin = originOf(req);
  const back = (why: string) => NextResponse.redirect(`${origin}/visitors?error=${why}`);
  const config = loginConfig();
  if (!config) return back("setup");
  const ip = hashed("login", req);
  // If the limit can't be checked, nobody gets to try.
  if ((await db<boolean>("vs_login_ok", { p_ip_hash: ip?.slice(0, 32) ?? null })) !== true) {
    await logLogin(req, "blocked");
    return back("limit");
  }
  await logLogin(req, "started");

  const state = random(), verifier = random();
  const url = new URL("https://github.com/login/oauth/authorize");
  url.search = new URLSearchParams({
    client_id: config.clientId, redirect_uri: `${origin}/api/visitors/callback`, state, allow_signup: "false",
    code_challenge: sha256url(verifier), code_challenge_method: "S256",
  }).toString();
  const res = NextResponse.redirect(url);
  res.headers.set("Cache-Control", "no-store");
  res.cookies.set(LOGIN_COOKIE, seal("login", { state, verifier }, LOGIN_SECONDS, config.sessionSecret), cookieOptions(LOGIN_SECONDS));
  return res;
}
