import { NextResponse, type NextRequest } from "next/server";
import { LOGIN_COOKIE, OWNER_GITHUB_ID, SESSION_COOKIE, SESSION_SECONDS, cookieOptions, loginConfig, originOf, same, seal, unseal } from "@/lib/visitors";

export const dynamic = "force-dynamic";

/** GitHub sends the visitor back here. Only the owner's account gets a session. */
export async function GET(req: NextRequest) {
  const origin = originOf(req);
  const finish = (query = "") => {
    const res = NextResponse.redirect(`${origin}/visitors${query}`);
    res.headers.set("Cache-Control", "no-store");
    res.cookies.set(LOGIN_COOKIE, "", cookieOptions(0)); // one use only
    return res;
  };
  const config = loginConfig();
  if (!config) return finish("?error=setup");

  // The state must match the one this browser started with, or someone else started this sign-in.
  const started = unseal("login", req.cookies.get(LOGIN_COOKIE)?.value, config.sessionSecret);
  const state = req.nextUrl.searchParams.get("state"), code = req.nextUrl.searchParams.get("code");
  if (!started || !state || !code || !same(state, String(started.state))) return finish("?error=failed");

  try {
    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(8000),
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: config.clientId, client_secret: config.clientSecret, code,
        redirect_uri: `${origin}/api/visitors/callback`, code_verifier: started.verifier,
      }),
    });
    const token = (await tokenRes.json())?.access_token;
    if (typeof token !== "string") return finish("?error=failed");
    const userRes = await fetch("https://api.github.com/user", {
      cache: "no-store", signal: AbortSignal.timeout(8000),
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "User-Agent": "fareeslab-portfolio" },
    });
    if (!userRes.ok) return finish("?error=failed");
    if ((await userRes.json())?.id !== OWNER_GITHUB_ID) return finish("?error=denied");
  } catch {
    return finish("?error=failed");
  }

  const res = finish();
  res.cookies.set(SESSION_COOKIE, seal("session", { id: OWNER_GITHUB_ID }, SESSION_SECONDS, config.sessionSecret), cookieOptions(SESSION_SECONDS));
  return res;
}
