"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { BOT_ABOUT, BOT_KINDS, KIND_ABOUT, type BotKind } from "@/lib/bots";
import { SKIP_KEY } from "@/lib/track";
import Icon, { KIND_ICONS, OUTCOME_ICONS, TARGET_ICONS, actionIcon, iconFor, stepIcon, type IconName } from "./Icon";
import Sheet from "./Sheet";
import { BotChart, CV, Clock, Devices, Funnel, KeyNumbers, Panel, Places, Projects, RESUME, Row, Sources, visits, type Ctx } from "./Widgets";
import {
  ACTION_GROUPS, KIND_ORDER, OUTCOMES, actionName, actionsFrom, ago, botsFrom, clock, countryName, dayKey, longDay, matches, nameOf, placeOf, shortDay, stayed, stepText, sum, tally, targetsFrom, whenName,
  type Action, type Bot, type BotData, type Dim, type Filter, type Login, type LoginData, type Target, type Titles, type Visit, type VisitData,
} from "./data";

const RANGES = [[1, "Today"], [7, "7 days"], [30, "30 days"]] as const;
const VIEWS = ["overview", "actions", "visits", "bots"] as const;
type View = (typeof VIEWS)[number];
const VIEW_NAMES: Record<View, string> = { overview: "Overview", actions: "Actions", visits: "Visits", bots: "Bots" };
const ICONS: Record<View, IconName> = { overview: "chart", actions: "tap", visits: "person", bots: "bot" };

type Props = { days: number; now: number; data: VisitData | null; bots: BotData | null; logins: LoginData | null; titles: Titles; clarity: string };

export default function Dashboard({ days, now, data, bots, logins, titles, clarity }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [view, setView] = useState<View>("overview");
  const [filters, setFilters] = useState<Filter[]>([]);
  const [visit, setVisit] = useState<Visit | null>(null);
  const [bot, setBot] = useState<Bot | null>(null);
  const [action, setAction] = useState<Action | null>(null);
  const [target, setTarget] = useState<Target | null>(null);
  const [outcome, setOutcome] = useState<Login["outcome"] | null>(null);
  const [botDay, setBotDay] = useState<string | null>(null);
  const hourly = days === 1;

  useEffect(() => {
    // Opening this page marks the browser as the owner's, so its visits stop counting.
    try { localStorage.setItem(SKIP_KEY, "1"); } catch { /* private mode */ }
    const h = location.hash.slice(1) as View;
    if (VIEWS.includes(h)) setView(h);
    // Coming back to the page after a while brings the numbers up to date.
    let left = 0;
    const onSee = () => {
      if (document.hidden) left = Date.now();
      else if (left && Date.now() - left > 60_000) start(() => router.refresh());
    };
    document.addEventListener("visibilitychange", onSee);
    return () => document.removeEventListener("visibilitychange", onSee);
  }, [router]);

  const go = (v: View) => {
    setView(v);
    history.replaceState(history.state, "", `#${v}`);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const period = (d: number) => {
    // A chosen day or hour means nothing in another period.
    setFilters((f) => f.filter((x) => x.dim !== "when" && x.dim !== "slot"));
    setBotDay(null);
    start(() => router.push(`/visitors?days=${d}#${view}`, { scroll: false }));
  };
  const has = (dim: Dim, value: string) => filters.some((f) => f.dim === dim && f.value === value);
  const toggle = (dim: Dim, value: string) =>
    setFilters((all) => (all.some((f) => f.dim === dim && f.value === value) ? all.filter((f) => f.dim !== dim) : [...all.filter((f) => f.dim !== dim), { dim, value }]));

  const all = data?.visits;
  const shown = useMemo(() => (all ?? []).filter((v) => matches(v, filters, hourly)), [all, filters, hourly]);
  const today = dayKey(now);
  const keys = hourly
    ? Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"))
    : Array.from({ length: days }, (_, i) => new Date(Date.parse(`${today}T00:00:00Z`) - (days - 1 - i) * 86_400_000).toISOString().slice(0, 10));
  const botRows = useMemo(() => (bots?.rows ?? []).filter((r) => !botDay || r.day === botDay), [bots, botDay]);
  const botList = useMemo(() => botsFrom(botRows), [botRows]);
  const ctx: Ctx = {
    shown, every: all ?? [], but: (dim) => (all ?? []).filter((v) => matches(v, filters.filter((f) => f.dim !== dim), hourly)),
    keys, hourly, titles, now, has, toggle, picked: (dim) => filters.some((f) => f.dim === dim), open: setVisit, act: setAction,
  };

  return (
    <main className="vs" data-view={view} aria-busy={pending}>
      <div className="vs-band">
        <div className="vs-wrap">
          <header className="vs-bar">
            <h1>Visitors</h1>
            <nav className="vs-tabs" aria-label="Views">
              {VIEWS.map((v) => (
                <button key={v} type="button" aria-current={view === v ? "page" : undefined} onClick={() => go(v)}>
                  <Icon name={ICONS[v]} />{VIEW_NAMES[v]}
                </button>
              ))}
            </nav>
            <div className="vs-tools">
              {clarity && <a href={clarity} target="_blank" rel="noopener noreferrer">Recordings</a>}
              <a href="/">View site</a>
              <form action="/api/visitors/logout" method="post"><button type="submit">Sign out</button></form>
            </div>
          </header>
          <div className="vs-ranges" role="group" aria-label="Period">
            {RANGES.map(([d, name]) => <button key={d} type="button" aria-pressed={d === days} onClick={() => d !== days && period(d)}>{name}</button>)}
          </div>
          {view === "bots" ? (
            <div className="vs-top">
              <BotTalk span={botDay ? `on ${shortDay(botDay)}` : spanOf(days)} total={bots && (botDay ? botRows.reduce((a, r) => a + r.n, 0) : bots.total)} logins={botDay ? null : logins} list={botList} open={setBot} />
              {bots && !hourly && <BotChart rows={bots.rows} keys={keys} day={botDay} pick={(d) => setBotDay(d === botDay ? null : d)} />}
            </div>
          ) : data && (
            <div className="vs-top">
              <Talk {...ctx} days={days} data={data} filtered={filters.length > 0} go={go} />
              <Chart {...ctx} began={data.began} />
            </div>
          )}
        </div>
      </div>

      <div className="vs-wrap vs-page">
        {view !== "bots" && filters.length > 0 && (
          <div className="vs-filters" role="group" aria-label="Showing only">
            <span>Showing only</span>
            {filters.map((f) => (
              <button key={f.dim} type="button" onClick={() => toggle(f.dim, f.value)} aria-label={`Stop filtering by ${nameOf(f.dim, f.value, titles)}`}>
                {nameOf(f.dim, f.value, titles)}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" /></svg>
              </button>
            ))}
            {filters.length > 1 && <button type="button" className="vs-plain" onClick={() => setFilters([])}>Clear all</button>}
          </div>
        )}
        {view === "bots" && botDay && (
          <div className="vs-filters"><span>Showing only</span><button type="button" onClick={() => setBotDay(null)} aria-label={`Stop showing only ${shortDay(botDay)}`}>{shortDay(botDay)}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" /></svg></button></div>
        )}
        {view !== "bots" && !data && <Failed what="visits" retry={() => start(() => router.refresh())} />}
        {view === "overview" && data && <Overview {...ctx} go={go} />}
        {view === "actions" && data && <Actions {...ctx} />}
        {view === "visits" && data && <Visits {...ctx} capped={data.total > data.visits.length} clear={filters.length ? () => setFilters([]) : null} />}
        {view === "bots" && (bots ? <><Attacks rows={botRows} logins={logins} now={now} openTarget={setTarget} openOutcome={setOutcome} /><Bots list={botList} now={now} open={setBot} /></> : <Failed what="bots" retry={() => start(() => router.refresh())} />)}
        <p className="vs-foot">
          {view === "bots"
            ? "Bots are named by what they call themselves. One that poses as a normal browser is counted as a visit instead, or missed."
            : "One visit is one person on one day, in Kuala Lumpur time. Somebody who returns the next day is a new visit. Kept for 90 days."}
        </p>
      </div>

      {visit && <VisitSheet v={visit} {...ctx} close={() => setVisit(null)} />}
      {action && <ActionSheet a={action} {...ctx} close={() => setAction(null)} />}
      {target && <TargetSheet t={target} now={now} close={() => setTarget(null)} />}
      {outcome && logins && <LoginSheet outcome={outcome} logins={logins} now={now} close={() => setOutcome(null)} />}
      {bot && <BotSheet bot={bot} now={now} close={() => setBot(null)} />}
    </main>
  );
}


function Failed({ what, retry }: { what: string; retry: () => void }) {
  return <p className="vs-failed" role="alert">The {what} didn&apos;t load. <button type="button" onClick={retry}>Try again</button></p>;
}

/* ---------- the top: what happened, in a sentence ---------- */

const spanOf = (days: number) => (days === 1 ? "today" : `in the last ${days} days`);

function Talk({ shown, hourly, titles, toggle, has, days, data, filtered, go }: Ctx & { days: number; data: VisitData; filtered: boolean; go: (v: View) => void }) {
  const n = filtered ? shown.length : data.total;
  // Only compare once visits were being counted for the whole earlier period.
  const fair = !filtered && !!data.began && Date.parse(data.began) < Date.parse(`${dayKey(Date.now() - (days * 2 - 1) * 86_400_000)}T00:00:00+08:00`);
  const diff = n - data.before;
  const source = tally(shown, "source", hourly).find(([s]) => s);
  const count = (dim: Dim, value: string) => tally(shown, dim, hourly).find(([v]) => v === value)?.[1] ?? 0;
  const reach = count("did", "reach"), resume = count("action", RESUME), cv = count("action", CV);
  const say = (dim: Dim, value: string, text: string) => <button type="button" aria-pressed={has(dim, value)} onClick={() => toggle(dim, value)}>{text}</button>;
  return (
    <div className="vs-talk" aria-live="polite">
      <p className="vs-lead">
        {n === 0 ? (filtered ? "No visits match." : `Nobody has visited ${spanOf(days)}${days === 1 ? " yet" : ""}.`) : (
          <><button type="button" onClick={() => go("visits")}>{visits(n)}</button> {filtered ? `out of ${data.total.toLocaleString("en")} ` : ""}{spanOf(days)}
            {fair && (diff === 0 ? ", same as before" : `, ${Math.abs(diff)} ${diff > 0 ? "more" : "fewer"} than ${days === 1 ? "yesterday by now" : `the ${days} days before`}`)}.</>
        )}
      </p>
      {n > 0 && (
        <p>
          {source && <>{say("source", source[0], nameOf("source", source[0], titles))} sent {source[1]}. </>}
          {reach ? <>{say("did", "reach", `${reach} reached out`)} by copying your email or opening a link. </> : "Nobody has copied your email or opened a link. "}
          {resume || cv ? <>{resume > 0 && say("action", RESUME, `${resume} downloaded your resume`)}{resume > 0 && cv > 0 && ", "}{cv > 0 && say("action", CV, `${cv} downloaded your full CV`)}.</> : "Nobody took your resume or CV."}
        </p>
      )}
    </div>
  );
}

function Chart({ began: start, but, picked: isPicked, keys, hourly, has, toggle, titles }: Ctx & { began: string | null }) {
  // The chart ignores its own filter, so the other days stay there to pick.
  const counts = new Map(tally(but("when"), "when", hourly));
  const top = Math.max(1, ...keys.map((k) => counts.get(k) ?? 0));
  const began = start ? dayKey(start) : keys[keys.length - 1];
  const late = !hourly && keys[0] < began;
  const every = hourly ? 6 : Math.ceil(keys.length / 6);
  const picked = isPicked("when");
  return (
    <figure className="vs-chart">
      <div className="vs-bars" role="group" aria-label={hourly ? "Visits by hour" : "Visits by day"}>
        {keys.map((k, i) => {
          const n = counts.get(k) ?? 0;
          const off = late && k < began;
          return (
            <button key={k} type="button" disabled={n === 0} aria-pressed={has("when", k)} className={picked && !has("when", k) ? "dim" : undefined}
              aria-label={`${whenName(k)}: ${off ? "not counted yet" : visits(n)}`} onClick={() => toggle("when", k)}>
              <span className="vs-tip">{nameOf("when", k, titles)}: {off ? "not counted yet" : visits(n)}</span>
              <i style={{ height: `${(n / top) * 100}%` }}>{n > 0 && (keys.length <= 7 || n === top) && <b>{n}</b>}</i>
              {(hourly ? i % every === 0 : (keys.length - 1 - i) % every === 0) && <small>{whenName(k)}</small>}
            </button>
          );
        })}
      </div>
      <figcaption>{late ? `Counting started on ${shortDay(began)}. ` : ""}Pick a bar to see only that {hourly ? "hour" : "day"}.</figcaption>
    </figure>
  );
}

/* ---------- overview ---------- */

function Overview(c: Ctx & { go: (v: View) => void }) {
  const { shown, hourly } = c;
  if (!shown.length) return <Empty />;
  return (
    <>
      <KeyNumbers {...c} />
      <div className="vs-grid">
        <Funnel {...c} />
        <Sources {...c} />
        <Projects {...c} />
        <Panel title="Latest visits" side={<button type="button" className="vs-plain" onClick={() => c.go("visits")}>See all {shown.length}</button>}>
          <ul className="vs-people">{shown.slice(0, 5).map((v) => <Person key={v.id + v.at} v={v} {...c} />)}</ul>
        </Panel>
        {!hourly && <Clock {...c} />}
        <Places title="Countries" rows={tally(c.but("country"), "country", hourly)} none="No countries known yet." on={(v) => c.has("country", v)} pick={(v) => c.toggle("country", v)}
          dim={(v) => (c.picked("country") && !c.has("country", v) ? "dim" : undefined)} />
        <Breakdown {...c} title="Look closer" dims={[["section", "Sections"], ["page", "Pages"], ["city", "Cities"], ["browser", "Browsers"]]}
          empty={{ section: "Nobody has scrolled to a section yet.", city: "No cities known for these visits." }} />
        <Devices {...c} />
      </div>
    </>
  );
  function Empty() {
    return (
      <div className="vs-empty">
        <h2>Nothing to show here</h2>
        <p>Share your link and check back. When somebody opens the site, you&apos;ll see where they came from, what they read and what they clicked.</p>
      </div>
    );
  }
}

const FEW = 6;
function Breakdown({ title, dims, empty, shown, hourly, titles, has, toggle }: Ctx & { title: string; dims: [Dim, string][]; empty: Partial<Record<Dim, string>> }) {
  const [dim, setDim] = useState(dims[0][0]);
  const [more, setMore] = useState(false);
  const rows = tally(shown, dim, hourly);
  const top = Math.max(1, rows[0]?.[1] ?? 1);
  return (
    <Panel title={title} className="wide">
      <div className="vs-switch" role="group" aria-label={title}>
        {dims.map(([d, name]) => <button key={d} type="button" aria-pressed={d === dim} onClick={() => { setDim(d); setMore(false); }}>{name}</button>)}
      </div>
      {rows.length === 0 ? <p className="vs-none">{empty[dim]}</p> : (
        <ul className="vs-rows">
          {rows.slice(0, more ? undefined : FEW).map(([v, n]) => <Row key={v} icon={iconFor(dim, v)} name={nameOf(dim, v, titles)} n={n} share={n / top} on={has(dim, v)} pick={() => toggle(dim, v)} />)}
        </ul>
      )}
      {rows.length > FEW && <button type="button" className="vs-plain vs-more" onClick={() => setMore(!more)}>{more ? "Show fewer" : `Show all ${rows.length}`}</button>}
    </Panel>
  );
}

/* ---------- actions: everything that got clicked, by how many, and by whom ---------- */

function Actions(c: Ctx) {
  const all = actionsFrom(c.shown);
  const taken = new Set<string>();
  const groups = ACTION_GROUPS.map((g) => {
    const keys = new Set([...g.always, ...Array.from(all.keys()).filter((k) => !taken.has(k) && g.test.test(k))]);
    keys.forEach((k) => taken.add(k));
    const rows = Array.from(keys, (k) => all.get(k) ?? { key: k, times: 0, visits: [], parts: [] }).sort((a, b) => b.times - a.times);
    return { ...g, rows, top: Math.max(1, ...rows.map((r) => r.times)) };
  }).filter((g) => g.rows.length);
  return (
    <>
      <p className="vs-hint">How many times each thing was clicked or opened. Pick one to see who did it and from where.</p>
      <div className="vs-grid halves">
        {groups.map((g) => <ActionGroup key={g.title} {...g} {...c} />)}
      </div>
    </>
  );
}

function ActionGroup({ title, rows, top, titles, act }: { title: string; rows: Action[]; top: number } & Ctx) {
  const [more, setMore] = useState(false);
  return (
    <Panel title={title}>
      <ul className="vs-rows">
        {rows.slice(0, more ? undefined : 8).map((a) => (
          <Row key={a.key} icon={actionIcon(a.key)} name={actionName(a.key, titles)} n={a.times} share={a.times / top}
            note={a.times > a.visits.length ? `by ${a.visits.length}` : undefined} pick={a.times ? () => act(a) : undefined} />
        ))}
      </ul>
      {rows.length > 8 && <button type="button" className="vs-plain vs-more" onClick={() => setMore(!more)}>{more ? "Show fewer" : `Show all ${rows.length}`}</button>}
    </Panel>
  );
}

function ActionSheet({ a, close, ...c }: { a: Action; close: () => void } & Ctx) {
  const places = tally(a.visits.map((x) => x.v), "country", c.hourly);
  return (
    <Sheet title={actionName(a.key, c.titles)} onClose={close}>
      <p className="vs-sum">{a.times === 1 ? "Once" : `${a.times} times`}, in {visits(a.visits.length)}.</p>
      {a.parts.length > 1 && (
        <><h3>Which ones</h3><ul className="vs-rows">{a.parts.map(([l, n]) => <Row key={l} name={actionName(l, c.titles)} n={n} share={n / a.parts[0][1]} />)}</ul></>
      )}
      <h3>From where</h3>
      <ul className="vs-rows">{places.map(([p, n]) => <Row key={p} name={nameOf("country", p, c.titles)} n={n} share={n / places[0][1]} />)}</ul>
      <div className="vs-head vs-who"><h3>Who</h3>
        {!c.has("action", a.key) && <button type="button" className="vs-plain" onClick={() => { c.toggle("action", a.key); close(); }}>Show only these visits</button>}
      </div>
      <ul className="vs-people">
        {a.visits.slice(0, 100).map(({ v, times }) => (
          <Person key={v.id + v.at} v={v} {...c} open={(x) => { close(); c.open(x); }} note={times > 1 ? `${times} times` : v.ref ? `From ${nameOf("source", tally([v], "source", c.hourly)[0][0], c.titles)}` : "Once"} />
        ))}
      </ul>
    </Sheet>
  );
}

/* ---------- visits ---------- */

const REACHED = /^(download|copy|button|click)_/;
/** The most telling thing they did, for a one-line summary. */
function highlight(v: Visit, titles: Titles) {
  const last = (test: (s: Visit["steps"][number]) => boolean) => [...v.steps].reverse().find(test);
  const s = last((x) => x[1] === "click" && !!x[2]?.startsWith("download_")) ?? last((x) => x[1] === "click" && REACHED.test(x[2] ?? "")) ?? last((x) => x[1] === "click") ?? last((x) => x[1] === "view" && x[2] !== "/") ?? last((x) => x[1] === "section");
  return s ? stepText(s, titles) : "Only opened the home page";
}

function Person({ v, now, titles, open, note }: { v: Visit; note?: string } & Ctx) {
  const acted = v.steps.some((s) => s[1] === "click" && REACHED.test(s[2] ?? ""));
  return (
    <li>
      <button type="button" onClick={() => open(v)}>
        <b>{placeOf(v)}</b><time dateTime={v.at}>{ago(v.at, now)}</time>
        <span className={acted && !note ? "acted" : undefined}>{note ?? highlight(v, titles)}</span>
        <small><Icon name={iconFor("device", v.device ?? "")} />{nameOf("device", v.device ?? "", titles)}, {stayed(v)}</small>
      </button>
    </li>
  );
}

function Visits({ capped, clear, ...c }: Ctx & { capped: boolean; clear: (() => void) | null }) {
  const [count, setCount] = useState(40);
  const [picked, setPicked] = useState<Visit | null>(null);
  if (!c.shown.length) {
    return <div className="vs-empty"><h2>No visits to list</h2>{clear ? <button type="button" className="vs-plain" onClick={clear}>Show every visit</button> : <p>They appear here the moment somebody opens the site.</p>}</div>;
  }
  const byDay = new Map<string, Visit[]>();
  c.shown.slice(0, count).forEach((v) => { const d = dayKey(v.at); byDay.set(d, [...(byDay.get(d) ?? []), v]); });
  const now = c.shown.find((v) => v === picked) ?? c.shown[0];
  // Beside the list there is room for the details; on smaller screens they slide up instead.
  const choose = (v: Visit) => (matchMedia("(min-width: 1100px)").matches ? setPicked(v) : c.open(v));
  return (
    <>
      <Quick {...c} />
      <div className="vs-visits">
        <div>
          {Array.from(byDay, ([day, list]) => (
            <Panel key={day} title={day === dayKey(c.now) ? "Today" : longDay(day)} side={<span className="vs-side">{visits(list.length)}</span>}>
              <ul className="vs-log">{list.map((v) => <LogRow key={v.id + v.at} v={v} titles={c.titles} on={v === now} pick={() => choose(v)} />)}</ul>
            </Panel>
          ))}
          {c.shown.length > count && <button type="button" className="vs-plain vs-more" onClick={() => setCount(count + 40)}>Show more</button>}
          {capped && <p className="vs-none">Only the latest 1,000 visits are listed. Pick a shorter period to see the rest.</p>}
        </div>
        <aside className="vs-panel" aria-label="Chosen visit" aria-live="polite">
          <h2>{placeOf(now)}</h2>
          <VisitBody v={now} {...c} />
        </aside>
      </div>
    </>
  );
}

/** The questions asked most, one press each. */
function Quick(c: Ctx) {
  const items: [string, Dim, string][] = [["Reached out", "did", "reach"], ["Took your resume", "action", RESUME], ["Took your full CV", "action", CV], ["Came from LinkedIn", "source", "LinkedIn"], ["On a phone", "device", "Phone"]];
  return (
    <div className="vs-quick" role="group" aria-label="Show only">
      {items.map(([name, dim, value]) => {
        const n = tally(c.but(dim), dim, c.hourly).find(([v]) => v === value)?.[1] ?? 0;
        return <button key={name} type="button" disabled={!n} aria-pressed={c.has(dim, value)} onClick={() => c.toggle(dim, value)}><Icon name={iconFor(dim, value)} />{name}<b>{n}</b></button>;
      })}
    </div>
  );
}

const TRAIL = 9;
/** One visit: when, from where, and everything they did as a row of signs. */
function LogRow({ v, titles, on, pick }: { v: Visit; titles: Titles; on: boolean; pick: () => void }) {
  const steps = v.steps.slice(1), source = nameOf("source", tally([v], "source", false)[0][0], titles);
  return (
    <li>
      <button type="button" aria-current={on ? "true" : undefined} onClick={pick}>
        <time dateTime={v.at}>{clock(v.at)}</time>
        <span className="vs-who-is"><b>{placeOf(v)}</b><small><Icon name={iconFor("device", v.device ?? "")} />{source === "Direct or unknown" ? "Direct" : `From ${source}`}, {stayed(v)}</small></span>
        <span className="vs-did"><em>{highlight(v, titles)}</em>
          <span className="vs-signs" aria-hidden="true">
            {steps.slice(0, TRAIL).map((s, i) => <span key={i} className={s[1] === "click" && REACHED.test(s[2] ?? "") ? "hot" : undefined} title={stepText(s, titles)}><Icon name={stepIcon(s)} /></span>)}
            {steps.length > TRAIL && <small>+{steps.length - TRAIL}</small>}
          </span>
        </span>
      </button>
    </li>
  );
}

function VisitSheet({ v, close, ...c }: { v: Visit; close: () => void } & Ctx) {
  return <Sheet title={placeOf(v)} onClose={close}><VisitBody v={v} {...c} done={close} /></Sheet>;
}

function VisitBody({ v, titles, hourly, has, toggle, done }: { v: Visit; done?: () => void } & Ctx) {
  const facts: [Dim, string, string][] = [
    ["source", "Came from", tally([v], "source", hourly)[0][0]], ["country", "Country", v.country ?? ""],
    ...(v.city ? [["city", "City", v.city] as [Dim, string, string]] : []), ["device", "Device", v.device ?? ""], ["browser", "Browser", v.browser ?? ""],
  ];
  return (
    <>
      <p className="vs-sum">{longDay(dayKey(v.at))}, {clock(v.at)}. Stayed for {stayed(v) === "a quick look" ? stayed(v) : `at least ${stayed(v)}`}.</p>
      <h3>What they did</h3>
      <ol className="vs-trail">
        {v.steps.map((s, i) => (
          <li key={i} className={s[1]}>
            <Icon name={stepIcon(s)} /><span>{stepText(s, titles)}</span>
            <time>{i === 0 ? clock(v.at) : `+${s[0] < 60 ? `${s[0]}s` : `${Math.floor(s[0] / 60)}m ${s[0] % 60}s`}`}</time>
          </li>
        ))}
      </ol>
      <h3>More visits like this</h3>
      <ul className="vs-facts">
        {facts.map(([dim, label, value]) => (
          <li key={dim}><button type="button" aria-pressed={has(dim, value)} onClick={() => { if (!has(dim, value)) toggle(dim, value); done?.(); }}><small>{label}</small>{nameOf(dim, value, titles)}</button></li>
        ))}
      </ul>
    </>
  );
}

/* ---------- break-in attempts ---------- */

function Attacks({ rows, logins, now, openTarget, openOutcome }: {
  rows: BotData["rows"]; logins: LoginData | null; now: number; openTarget: (t: Target) => void; openOutcome: (o: Login["outcome"]) => void;
}) {
  const targets = targetsFrom(rows);
  const count = (o: Login["outcome"]) => logins?.counts[o] ?? 0;
  const top = Math.max(1, ...OUTCOMES.map(([o]) => count(o)));
  return (
    <div className="vs-grid thirds">
      <Panel title="Tries to sign in here">
        <p className="vs-hint">This page has no password to guess. Only your GitHub account gets in.</p>
        {logins ? (
          <ul className="vs-rows">{OUTCOMES.map(([o, name]) => <Row key={o} icon={OUTCOME_ICONS[o]} name={name} n={count(o)} share={count(o) / top} pick={count(o) ? () => openOutcome(o) : undefined} />)}</ul>
        ) : <p className="vs-none">Sign-in tries didn&apos;t load. Refresh to try again.</p>}
      </Panel>
      <Panel title="Weak spots they looked for">
        <p className="vs-hint">Bots asking for pages your site doesn&apos;t have. They got &ldquo;not found&rdquo;.</p>
        {targets.length ? (
          <ul className="vs-rows">{targets.map((t) => <Row key={t.name} icon={TARGET_ICONS[t.name]} name={t.name} n={t.n} share={t.n / targets[0].n} note={ago(t.last, now)} pick={() => openTarget(t)} />)}</ul>
        ) : <p className="vs-none">Nobody has tried in this period.</p>}
      </Panel>
      <Places title="Where bots come from" rows={sum(rows, "country")} none="No bots in this period." />
    </div>
  );
}

const rowsOf = (list: [string, number][], name: (v: string) => string = (v) => v) =>
  <ul className="vs-rows">{list.slice(0, 60).map(([v, n]) => <Row key={v} name={name(v)} n={n} share={n / Math.max(...list.map((x) => x[1]))} />)}</ul>;
const from = (c: string) => (c ? countryName(c) : "Unknown");

function TargetSheet({ t, now, close }: { t: Target; now: number; close: () => void }) {
  return (
    <Sheet title={t.name} onClose={close}>
      <p className="vs-sum">{t.about}</p>
      <p className="vs-sum">{t.n === 1 ? "Tried once" : `Tried ${t.n.toLocaleString("en")} times`}, last {ago(t.last, now)}.</p>
      <h3>What they asked for</h3>{rowsOf(t.paths)}
      <h3>Who</h3>{rowsOf(t.bots)}
      <h3>From where</h3>{rowsOf(t.places, from)}
    </Sheet>
  );
}

function LoginSheet({ outcome, logins, now, close }: { outcome: Login["outcome"]; logins: LoginData; now: number; close: () => void }) {
  const [, name, about] = OUTCOMES.find(([o]) => o === outcome)!;
  const list = logins.latest.filter((l) => l.outcome === outcome);
  return (
    <Sheet title={name} onClose={close}>
      <p className="vs-sum">{about}</p>
      <h3>Who and where</h3>
      <ul className="vs-people vs-static">
        {list.map((l, i) => (
          <li key={i}><div><b>{placeOf(l)}</b><time dateTime={l.at}>{ago(l.at, now)}</time><span>{l.account ? `GitHub account ${l.account}` : `Address code ${l.who}`}</span><small>{l.device}</small></div></li>
        ))}
      </ul>
      {(logins.counts[outcome] ?? 0) > list.length && <p className="vs-none">Only the latest ones are listed.</p>}
      <p className="vs-none">The same address code on the same day means the same connection.</p>
    </Sheet>
  );
}

/* ---------- bots ---------- */

function BotTalk({ span, total, logins, list, open }: { span: string; total: number | null; logins: LoginData | null; list: Bot[]; open: (b: Bot) => void }) {
  if (total === null) return null;
  const sum = (k: BotKind) => list.filter((b) => b.kind === k).reduce((a, b) => a + b.n, 0);
  const scans = sum("scanner"), finds = sum("search"), shares = sum("preview");
  const top = list[0];
  const tries = (["denied", "blocked", "forged"] as const).reduce((a, o) => a + (logins?.counts[o] ?? 0), 0);
  return (
    <div className="vs-talk">
      <p className="vs-lead">{total === 0 ? `No bots ${span}.` : `Bots asked for ${total.toLocaleString("en")} ${total === 1 ? "page" : "pages"} ${span}.`}</p>
      {top && (
        <p>
          <button type="button" onClick={() => open(top)}>{top.name}</button> asked the most.{" "}
          {scans > 0 ? `${scans} ${scans === 1 ? "was" : "were"} looking for weak spots.` : "None were looking for weak spots."} {tries > 0 ? `${tries} ${tries === 1 ? "try" : "tries"} to get into this page ${tries === 1 ? "was" : "were"} refused.` : logins ? "Nobody tried to force their way into this page." : ""}
          {finds > 0 && ` Search engines read ${finds}.`}{shares > 0 && ` Your link was previewed in an app ${shares === 1 ? "once" : `${shares} times`}.`}
        </p>
      )}
    </div>
  );
}

function Bots({ list, now, open }: { list: Bot[]; now: number; open: (b: Bot) => void }) {
  const kinds = KIND_ORDER.map((k) => [k, list.filter((b) => b.kind === k)] as const).filter(([, l]) => l.length)
    .sort((a, b) => b[1].reduce((x, y) => x + y.n, 0) - a[1].reduce((x, y) => x + y.n, 0));
  const top = Math.max(1, ...list.map((b) => b.n));
  if (!kinds.length) return <div className="vs-empty"><h2>Quiet so far</h2><p>Search engines, AI crawlers, link previews and scanners show here, each with what it is and what it looked at.</p></div>;
  return (
    <div className="vs-kinds">
      {kinds.map(([kind, bots]) => (
        <section key={kind}>
          <div>
            <h2><Icon name={KIND_ICONS[kind]} />{BOT_KINDS[kind]}</h2>
            <p>{KIND_ABOUT[kind]}</p>
          </div>
          <ul className="vs-rows">
            {bots.map((b) => <Row key={b.key} name={b.name} n={b.n} share={b.n / top} note={ago(b.last, now)} pick={() => open(b)} />)}
          </ul>
        </section>
      ))}
    </div>
  );
}

function BotSheet({ bot, now, close }: { bot: Bot; now: number; close: () => void }) {
  const topDay = Math.max(...bot.days.map((d) => d[1]));
  const scan = bot.kind === "scanner";
  return (
    <Sheet title={bot.name} onClose={close}>
      <p className="vs-sum">{(!scan && BOT_ABOUT[bot.name]) || KIND_ABOUT[bot.kind]}</p>
      <p className="vs-sum">{BOT_KINDS[bot.kind]}. {bot.n.toLocaleString("en")} {bot.n === 1 ? "request" : "requests"}, last one {ago(bot.last, now)}.</p>
      <h3>{scan ? "What it tried to open" : "What it read"}</h3>
      {rowsOf(bot.paths, (p) => (p === "/" ? "Home" : p))}
      <h3>From where</h3>{rowsOf(bot.places, from)}
      {bot.days.length > 1 && <><h3>When it came</h3><ul className="vs-rows">{bot.days.map(([d, n]) => <Row key={d} name={shortDay(d)} n={n} share={n / topDay} />)}</ul></>}
    </Sheet>
  );
}
