/** Server-only helpers for visit tracking and the private /visitors page. */
import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

/** The one GitHub account allowed in. The number never changes, even if the username does. */
export const OWNER_GITHUB_ID = 111117410;

const dev = process.env.NODE_ENV !== "production";
// __Host- makes browsers insist on HTTPS and refuse copies set by a subdomain.
export const SESSION_COOKIE = dev ? "visitors" : "__Host-visitors";
export const LOGIN_COOKIE = dev ? "visitors-login" : "__Host-visitors-login";
export const SESSION_SECONDS = 12 * 60 * 60;
export const LOGIN_SECONDS = 10 * 60;
export const cookieOptions = (maxAge: number) => ({ httpOnly: true, secure: !dev, sameSite: "lax" as const, path: "/", maxAge });

/** GitHub sends people back here. Fixed in production, so a forged Host header can't change it. */
export const originOf = (req: NextRequest) => (dev ? req.nextUrl.origin : "https://www.fareeslab.dev");

export type LoginConfig = { clientId: string; clientSecret: string; sessionSecret: string };
export function loginConfig(): LoginConfig | null {
  const clientId = process.env.VISITORS_GITHUB_CLIENT_ID;
  const clientSecret = process.env.VISITORS_GITHUB_CLIENT_SECRET;
  const sessionSecret = process.env.VISITORS_SESSION_SECRET;
  if (!clientId || !clientSecret || !sessionSecret || sessionSecret.length < 32) return null;
  return { clientId, clientSecret, sessionSecret };
}

export const random = () => randomBytes(32).toString("base64url");
export const sha256url = (s: string) => createHash("sha256").update(s).digest("base64url");
export function same(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Sign a small value with an expiry. `use` keeps a login cookie from passing as a session. */
export function seal(use: "session" | "login", data: object, seconds: number, secret: string) {
  const body = Buffer.from(JSON.stringify({ ...data, exp: Date.now() + seconds * 1000 })).toString("base64url");
  return `${body}.${createHmac("sha256", secret).update(`${use}.${body}`).digest("base64url")}`;
}
export function unseal(use: "session" | "login", token: string | undefined, secret: string): Record<string, unknown> | null {
  const [body, mac, extra] = (token ?? "").split(".");
  if (!body || !mac || extra !== undefined) return null;
  if (!same(mac, createHmac("sha256", secret).update(`${use}.${body}`).digest("base64url"))) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString());
    return typeof data.exp === "number" && data.exp > Date.now() ? data : null;
  } catch {
    return null;
  }
}

/** Is this session cookie the owner's, unexpired and signed by us? */
export function isOwner(token: string | undefined) {
  const c = loginConfig();
  return !!c && unseal("session", token, c.sessionSecret)?.id === OWNER_GITHUB_ID;
}

/** An anonymous code for an address. It changes at midnight in Kuala Lumpur; the address itself is never stored. */
export function hashed(use: string, req: NextRequest, extra = "") {
  const salt = process.env.GUESTBOOK_SALT;
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.ip || "";
  if (!salt || !ip) return null;
  const day = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kuala_Lumpur" });
  return createHmac("sha256", salt).update(`${use}|${day}|${ip}|${extra}`).digest("hex");
}

/** Call one of the vs_ database functions. They only answer to the server's secret. */
export async function db<T>(fn: "vs_track" | "vs_login_ok" | "vs_visits" | "vs_bot_log" | "vs_logins" | "vs_login_event", args: Record<string, unknown>): Promise<T | null> {
  const base = process.env.SUPABASE_URL, key = process.env.SUPABASE_ANON_KEY, secret = process.env.GUESTBOOK_SECRET;
  if (!base || !key || !secret) return null;
  try {
    const res = await fetch(`${base}/rest/v1/rpc/${fn}`, {
      method: "POST", cache: "no-store",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ p_secret: secret, ...args }),
    });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export function browserOf(ua: string) {
  if (/Edg\//.test(ua)) return "Edge";
  if (/OPR\//.test(ua)) return "Opera";
  if (/SamsungBrowser/.test(ua)) return "Samsung";
  if (/Firefox|FxiOS/.test(ua)) return "Firefox";
  if (/Chrome|CriOS/.test(ua)) return "Chrome";
  if (/Safari/.test(ua)) return "Safari";
  return "Other";
}
export const deviceOf = (ua: string) => (/iPad|Tablet|Android(?!.*Mobile)/.test(ua) ? "Tablet" : /Mobi|iPhone/.test(ua) ? "Phone" : "Desktop");

export function cityOf(req: NextRequest) {
  try { return decodeURIComponent(req.headers.get("x-vercel-ip-city") ?? "").slice(0, 60); } catch { return ""; }
}

/** Keep a record of a try at signing in: what happened, from where, and never the address itself. */
export async function logLogin(req: NextRequest, outcome: "started" | "ok" | "denied" | "blocked" | "forged" | "failed", account = "") {
  if (process.env.VERCEL_ENV !== "production" && process.env.TRACK_LOCAL !== "1") return;
  const ua = req.headers.get("user-agent") ?? "";
  await db("vs_login_event", {
    p_outcome: outcome, p_who: hashed("login", req)?.slice(0, 8) ?? "00000000", p_account: account,
    p_country: req.headers.get("x-vercel-ip-country")?.toUpperCase() ?? null, p_city: cityOf(req),
    p_device: ua ? `${deviceOf(ua)}, ${browserOf(ua)}` : "No name given",
  });
}
