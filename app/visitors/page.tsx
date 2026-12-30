import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import "./visitors.css";
import Dashboard from "./Dashboard";
import type { BotData, LoginData, VisitData } from "./data";
import { projects } from "@/data/projects";
import { proofs } from "@/data/traveler";
import { site } from "@/data/site";
import { SESSION_COOKIE, db, isOwner } from "@/lib/visitors";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Visitors", description: "Private page.", robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#561020", viewportFit: "cover" };

const ERRORS: Record<string, string> = {
  denied: "That GitHub account can't open this page.",
  limit: "Too many sign-in tries. Wait an hour, then try again.",
  setup: "Sign-in isn't set up yet.",
  failed: "Sign-in didn't finish. Try again.",
};

type Search = { days?: string | string[]; error?: string | string[] };

export default async function Visitors({ searchParams }: { searchParams: Search }) {
  // Checked here, before any data is read. There is no separate data address to attack.
  if (!isOwner(cookies().get(SESSION_COOKIE)?.value)) {
    const error = typeof searchParams.error === "string" ? ERRORS[searchParams.error] : undefined;
    return (
      <main className="vs vs-login">
        <h1>Visitors</h1>
        <p>This page is private.</p>
        {error && <p className="vs-error" role="alert">{error}</p>}
        <a className="vs-btn" href="/api/visitors/login">Sign in with GitHub</a>
        <a className="vs-back" href="/">Back to the site</a>
      </main>
    );
  }

  const days = [1, 7, 30].find((d) => String(d) === searchParams.days) ?? 7;
  const [data, bots, logins] = await Promise.all([db<VisitData>("vs_visits", { p_days: days }), db<BotData>("vs_bot_log", { p_days: days }), db<LoginData>("vs_logins", { p_days: days })]);
  return (
    <Dashboard days={days} now={Date.now()} data={data} bots={bots} logins={logins}
      titles={{ ...Object.fromEntries(projects.map((p) => [p.slug, p.title])), ...Object.fromEntries(Object.entries(proofs).map(([k, p]) => [`proof:${k}`, p.title])) }}
      clarity={site.clarityId && `https://clarity.microsoft.com/projects/view/${site.clarityId}/dashboard`} />
  );
}
