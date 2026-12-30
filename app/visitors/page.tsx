import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./visitors.css";
import SkipMe from "./SkipMe";
import { BOT_KINDS } from "@/lib/bots";
import { site } from "@/data/site";
import { SESSION_COOKIE, db, isOwner, type BotReport, type Report } from "@/lib/visitors";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Visitors", description: "Private page.", robots: { index: false, follow: false } };

const RANGES = [[1, "Today"], [7, "7 days"], [30, "30 days"]] as const;
const ERRORS: Record<string, string> = {
  denied: "That GitHub account can't open this page.",
  limit: "Too many sign-in tries. Wait an hour, then try again.",
  setup: "Sign-in isn't set up yet.",
  failed: "Sign-in didn't finish. Try again.",
};
const SECTIONS: Record<string, string> = { work: "Work", achievements: "Achievements", journey: "Experience", contact: "Contact", guestbook: "Guestbook" };
const TZ = "Asia/Kuala_Lumpur";

const countryNames = new Intl.DisplayNames(["en"], { type: "region" });
const country = (c: string | null) => { try { return c ? countryNames.of(c) ?? c : "Unknown"; } catch { return c ?? "Unknown"; } };
const link = (l: string | null) => l === "click_email" ? "Email" : l === "click_phone" ? "Phone" : (l ?? "").replace(/^(click|download|open)_/, (_, k) => (k === "click" ? "" : k === "download" ? "Download: " : "Project: "));
const section = (s: string | null) => SECTIONS[s ?? ""] ?? s ?? "";
const shortDay = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const time = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: TZ });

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

  const days = RANGES.find(([d]) => String(d) === searchParams.days)?.[0] ?? 7;
  const [r, bots] = await Promise.all([db<Report>("vs_report", { p_days: days }), db<BotReport>("vs_bots", { p_days: days })]);
  return (
    <main className="vs">
      <SkipMe />
      <header className="vs-top">
        <h1>Visitors</h1>
        <div className="vs-tools">
          {site.clarityId && <a href={`https://clarity.microsoft.com/projects/view/${site.clarityId}/dashboard`} target="_blank" rel="noopener noreferrer">Clarity recordings</a>}
          <a href="/">View site</a>
          <form action="/api/visitors/logout" method="post"><button type="submit">Sign out</button></form>
        </div>
      </header>
      <nav className="vs-ranges" aria-label="Period">
        {RANGES.map(([d, name]) => <a key={d} href={`/visitors?days=${d}`} aria-current={d === days ? "page" : undefined}>{name}</a>)}
      </nav>
      {r ? <Dashboard r={r} bots={bots} /> : <p className="vs-error" role="alert">Couldn&apos;t load the numbers. Refresh to try again.</p>}
    </main>
  );
}

function Dashboard({ r, bots }: { r: Report; bots: BotReport | null }) {
  const top = Math.max(1, ...r.days.map((d) => d.visitors));
  const every = Math.ceil(r.days.length / 7);
  return (
    <>
      <dl className="vs-tiles">
        {([["Visitors", r.visitors], ["Page views", r.views], ["Link clicks", r.clicks], ["Downloads", r.downloads], ["Bot requests", bots?.total ?? null]] as const).map(([name, n]) => (
          <div key={name}><dt>{name}</dt><dd>{n === null ? "–" : n.toLocaleString("en")}</dd></div>
        ))}
      </dl>

      {r.days.length > 1 && (
        <section className="vs-card">
          <h2>Visitors per day</h2>
          <div className="vs-chart">
            <span className="vs-max">{top}</span>
            <ol>
              {r.days.map((d, i) => (
                <li key={d.day} tabIndex={0} aria-label={`${shortDay(d.day)}: ${d.visitors} visitors, ${d.views} page views`}>
                  <span className="vs-bar" style={{ height: `${(d.visitors / top) * 100}%` }} />
                  <span className="vs-tip"><b>{d.visitors}</b> visitors, {d.views} views<br />{shortDay(d.day)}</span>
                  {(r.days.length - 1 - i) % every === 0 && <small>{shortDay(d.day)}</small>}
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <div className="vs-grid">
        <List title="Links clicked" rows={r.links.map((x) => [link(x.name), x.n])} empty="No clicks yet." />
        <List title="Sections seen" note="visitors" rows={r.sections.map((x) => [section(x.name), x.n])} />
        <List title="Pages" note="views" rows={r.pages.map((x) => [x.name === "/" ? "Home" : x.name ?? "", x.n])} />
        <List title="Came from" note="visitors" rows={r.referrers.map((x) => [x.name ?? "Direct or unknown", x.n])} />
        <List title="Countries" note="visitors" rows={r.countries.map((x) => [country(x.name), x.n])} />
        <List title="Cities" note="visitors, approximate" rows={r.cities.map((x) => [x.name ?? "", x.n])} />
        <List title="Devices" note="visitors" rows={r.devices.map((x) => [x.name ?? "", x.n])} />
      </div>

      <section className="vs-card">
        <h2>Recent visits</h2>
        {r.recent.length === 0 && <p className="vs-empty">No visits yet.</p>}
        <ul className="vs-visits">
          {r.recent.map((v) => (
            <li key={`${v.visitor}${v.first}`}>
              <details>
                <summary>
                  <b>{[v.city, country(v.country)].filter(Boolean).join(", ")}</b>
                  <span>{v.device}, {v.browser}{v.referrer ? `, from ${v.referrer}` : ""}</span>
                  <time dateTime={v.last}>{time(v.last)}</time>
                </summary>
                <ol>
                  {v.steps.map((s, i) => (
                    <li key={i}>
                      <time dateTime={s.at}>{new Date(s.at).toLocaleTimeString("en-GB", { timeZone: TZ })}</time>
                      {s.kind === "view" ? `Opened ${s.path === "/" ? "Home" : s.path}` : s.kind === "section" ? `Saw ${section(s.label)}` : `Clicked ${link(s.label)}`}
                    </li>
                  ))}
                </ol>
              </details>
            </li>
          ))}
        </ul>
      </section>
      <h2 className="vs-h">Bots <small>not counted as visitors</small></h2>
      {bots ? (
        <div className="vs-grid">
          <List title="Kinds of bot" note="requests" rows={bots.kinds.map((x) => [BOT_KINDS[x.name] ?? x.name, x.n])} empty="No bots yet." />
          <List title="Which bots" note="requests" rows={bots.names.map((x) => [x.kind === "scanner" ? `${x.name}, scanning` : x.name, x.n])} empty="No bots yet." />
          <List title="Weak spots they tried" note="requests" rows={bots.probes.map((x) => [x.name ?? "", x.n])} empty="Nobody has tried." />
        </div>
      ) : <p className="vs-error" role="alert">Couldn&apos;t load the bots. Refresh to try again.</p>}
      <p className="vs-foot">Bots are named by what they call themselves, and one that poses as a normal browser can be missed.</p>
      <p className="vs-foot">Times are Kuala Lumpur time. Someone who returns on another day counts again. Kept for 90 days.</p>
    </>
  );
}

function List({ title, note, rows, empty = "Nothing yet." }: { title: string; note?: string; rows: [string, number][]; empty?: string }) {
  const top = Math.max(1, ...rows.map(([, n]) => n));
  return (
    <section className="vs-card">
      <h2>{title}{note && <small>{note}</small>}</h2>
      {rows.length === 0 ? <p className="vs-empty">{empty}</p> : (
        <ul className="vs-list">
          {rows.map(([name, n], i) => <li key={i}><span title={name}>{name}</span><b>{n.toLocaleString("en")}</b><i style={{ width: `${(n / top) * 100}%` }} /></li>)}
        </ul>
      )}
    </section>
  );
}
