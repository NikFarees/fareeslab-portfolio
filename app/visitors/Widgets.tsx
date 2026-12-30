"use client";

import type { ReactNode } from "react";
import type { BotRow, Action, Dim, Titles, Visit } from "./data";
import { ACTION_GROUPS, WEEKDAYS, actionsFrom, nameOf, projectsFrom, shortDay, tally, whenName } from "./data";
import Icon, { actionIcon, iconFor, type IconName } from "./Icon";

export type Ctx = {
  /** Visits left after every filter, all visits in the period, and visits left after every filter but one. */
  shown: Visit[]; every: Visit[]; but: (dim: Dim) => Visit[];
  /** The days or hours the period covers, oldest first. */
  keys: string[]; hourly: boolean; titles: Titles; now: number;
  has: (dim: Dim, value: string) => boolean; picked: (dim: Dim) => boolean; toggle: (dim: Dim, value: string) => void;
  open: (v: Visit) => void; act: (a: Action) => void;
};
export const visits = (n: number) => `${n.toLocaleString("en")} ${n === 1 ? "visit" : "visits"}`;
export const [RESUME, CV] = ACTION_GROUPS[1].always;
const percent = (n: number, of: number) => `${Math.round((n / Math.max(1, of)) * 100)}%`;
const count = (list: Visit[], dim: Dim, value: string, hourly: boolean) => tally(list, dim, hourly).find(([v]) => v === value)?.[1] ?? 0;
/** The class of a mark when something of its kind is picked: it, or one of the others. */
const dimmed = (c: Ctx, dim: Dim, value: string) => (c.picked(dim) && !c.has(dim, value) ? "dim" : undefined);

export function Panel({ title, side, className = "", children }: { title: string; side?: ReactNode; className?: string; children: ReactNode }) {
  return <section className={`vs-panel ${className}`}><div className="vs-head"><h2>{title}</h2>{side}</div>{children}</section>;
}

/** A list row with its share drawn as a line underneath. */
export function Row({ name, n, share, note, on, pick, icon }: { icon?: IconName; name: string; n: number; share: number; note?: string; on?: boolean; pick?: () => void }) {
  const inner = <><i style={{ width: `${share * 100}%` }} />{icon && <Icon name={icon} />}<span>{name}</span>{note && <small>{note}</small>}<b>{n.toLocaleString("en")}</b></>;
  return <li>{pick ? <button type="button" aria-pressed={on} onClick={pick}>{inner}</button> : <div>{inner}</div>}</li>;
}

/* ---------- the things worth counting most ---------- */

const KEYS: [string, string][] = [
  [RESUME, "Resume downloads"], [CV, "Full CV downloads"], ["copy_email", "Copied your email"], ["button_email", "Pressed \"Email me\""],
  ["click_linkedin.com/in/nikfarees", "Opened LinkedIn"], ["click_github.com/NikFarees", "Opened GitHub"],
];
export function KeyNumbers(c: Ctx) {
  const all = actionsFrom(c.shown);
  return (
    <ul className="vs-keys">
      {KEYS.map(([key, name]) => {
        const a = all.get(key);
        const by = new Map<string, number>();
        a?.visits.forEach(({ v, times }) => { const [k] = tally([v], "when", c.hourly)[0]; by.set(k, (by.get(k) ?? 0) + times); });
        const top = Math.max(1, ...Array.from(by.values()));
        return (
          <li key={key}>
            <button type="button" disabled={!a} onClick={() => a && c.act(a)}>
              <Icon name={actionIcon(key)} /><b>{a?.times ?? 0}</b><span>{name}</span>
              <span className="vs-mini" aria-hidden="true">
                {c.keys.map((k) => <i key={k} title={`${whenName(k)}: ${by.get(k) ?? 0}`} style={{ height: `${((by.get(k) ?? 0) / top) * 100}%` }} />)}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- how far into the site people got ---------- */

export function Funnel(c: Ctx) {
  const total = c.shown.length;
  const steps: [string, string, Dim | null, string][] = [
    ["Visited", "Opened your site", null, "/"], ["Work", "Saw your work", "section", "work"], ["Contact", "Reached contact", "section", "contact"],
    ["Reached out", "Copied your email or opened a link", "did", "reach"], ["Resume", "Downloaded your resume", "action", RESUME], ["CV", "Downloaded your full CV", "action", CV],
  ];
  return (
    <Panel title="How far they got" className="wide">
      <ul className="vs-steps">
        {steps.map(([short, long, dim, value]) => {
          const n = dim ? count(c.shown, dim, value, c.hourly) : total;
          const inner = <><span className="vs-col"><i style={{ height: percent(n, total) }} /></span><b>{n}</b><small>{percent(n, total)}</small><Icon name={iconFor(dim ?? "page", value)} /><span>{short}</span></>;
          return (
            <li key={short}>
              {dim ? <button type="button" title={long} disabled={!n} aria-pressed={c.has(dim, value)} aria-label={`${long}: ${n}, ${percent(n, total)}`} onClick={() => c.toggle(dim, value)}>{inner}</button>
                : <div title={long}>{inner}</div>}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

/* ---------- where they came from ---------- */

export function Sources(c: Ctx) {
  // Colours follow the whole period, so filtering never repaints a source.
  const named = tally(c.every, "source", c.hourly).slice(0, 4).map(([v]) => v);
  const rows = tally(c.but("source"), "source", c.hourly);
  const total = rows.reduce((a, [, n]) => a + n, 0);
  const parts = named.map((v, i) => ({ v, slot: `s${i + 1}`, name: nameOf("source", v, c.titles), n: rows.find(([r]) => r === v)?.[1] ?? 0 }));
  const rest = rows.filter(([v]) => !named.includes(v));
  let at = 0;
  const arc = (n: number) => {
    const share = (n / Math.max(1, total)) * 100, gap = share < 100 ? Math.min(1, share / 2) : 0;
    const out = { strokeDasharray: `${share - gap} ${100 - share + gap}`, strokeDashoffset: -at };
    at += share;
    return out;
  };
  const others = rest.reduce((a, [, n]) => a + n, 0);
  return (
    <Panel title="Where they came from">
      <div className="vs-donut">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <g transform="rotate(-90 60 60)">
            {parts.map((p) => p.n > 0 && <circle key={p.v} cx="60" cy="60" r="47" pathLength="100" className={`${p.slot} ${dimmed(c, "source", p.v) ?? ""}`} style={arc(p.n)} onClick={() => c.toggle("source", p.v)}><title>{`${p.name}: ${p.n}`}</title></circle>)}
            {others > 0 && <circle cx="60" cy="60" r="47" pathLength="100" className="s0" style={arc(others)} />}
          </g>
          <text x="60" y="62">{total}</text><text x="60" y="77" className="sub">{total === 1 ? "visit" : "visits"}</text>
        </svg>
        <ul>
          {[...parts.map((p) => [p.v, p.n, p.slot, p.name] as const), ...rest.slice(0, 4).map(([v, n]) => [v, n, "s0", nameOf("source", v, c.titles)] as const)].map(([v, n, slot, name]) => (
            <li key={v}><button type="button" disabled={!n} aria-pressed={c.has("source", v)} onClick={() => c.toggle("source", v)}><i className={slot} /><span>{name}</span><small>{percent(n, total)}</small><b>{n}</b></button></li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}

/* ---------- projects ---------- */

const PARTS = [["turned", "Turned to it in the passport"], ["opened", "Opened the case study"], ["pictures", "Looked through pictures"]] as const;
export function Projects(c: Ctx) {
  const rows = projectsFrom(c.but("project")).slice(0, 6);
  const top = Math.max(1, ...rows.map((r) => r.total));
  return (
    <Panel title="Projects they looked at" className="wide">
      {rows.length === 0 ? <p className="vs-none">Nobody has looked at a project yet. Passport pages, case studies and pictures count here.</p> : (
        <>
          <ul className="vs-stack">
            {rows.map((r) => (
              <li key={r.slug}>
                <button type="button" aria-pressed={c.has("project", r.slug)} className={dimmed(c, "project", r.slug)} onClick={() => c.toggle("project", r.slug)}>
                  <span>{nameOf("project", r.slug, c.titles)}</span><b>{r.total}</b>
                  <span className="vs-seg">{PARTS.map(([k, name], i) => r[k] > 0 && <i key={k} className={`s${i + 1}`} title={`${name}: ${r[k]}`} style={{ width: `${(r[k] / top) * 100}%` }}>{r[k]}</i>)}</span>
                </button>
              </li>
            ))}
          </ul>
          <ul className="vs-legend">{PARTS.map(([k, name], i) => <li key={k}><i className={`s${i + 1}`} />{name}</li>)}</ul>
        </>
      )}
    </Panel>
  );
}

/* ---------- when: weekday by three-hour block ---------- */

export function Clock(c: Ctx) {
  const n = new Map(tally(c.but("slot"), "slot", c.hourly));
  const top = Math.max(1, ...Array.from(n.values()));
  return (
    <Panel title="When they visit" className="wide" side={<span className="vs-scale">Fewer<i /><i /><i /><i />More</span>}>
      <div className="vs-heat" role="group" aria-label="Visits by weekday and time">
        {WEEKDAYS.map((day, d) => (
          <div key={day}><small>{day.slice(0, 3)}</small>
            {Array.from({ length: 8 }, (_, b) => {
              const v = `${d}-${b}`, k = n.get(v) ?? 0;
              return (
                <button key={b} type="button" disabled={!k} aria-pressed={c.has("slot", v)} className={k / top > .5 ? "deep" : undefined} aria-label={`${nameOf("slot", v, c.titles)}: ${visits(k)}`}
                  title={`${nameOf("slot", v, c.titles)}: ${visits(k)}`} style={k ? { background: `color-mix(in srgb, #7E1F33 ${Math.round(14 + (k / top) * 86)}%, #FFFAEE)` } : undefined} onClick={() => c.toggle("slot", v)}>{k || ""}</button>
              );
            })}
          </div>
        ))}
        <div aria-hidden="true"><small />{["12am", "3am", "6am", "9am", "12pm", "3pm", "6pm", "9pm"].map((t) => <small key={t}>{t}</small>)}</div>
      </div>
    </Panel>
  );
}

/* ---------- places, sized by how many ---------- */

type Tile = { v: string; n: number; x: number; y: number; w: number; h: number };
/** Halve the list by weight, and the box with it, until every item has its own piece. */
function tiles(items: [string, number][], x: number, y: number, w: number, h: number): Tile[] {
  if (items.length === 1) return [{ v: items[0][0], n: items[0][1], x, y, w, h }];
  const total = items.reduce((a, [, n]) => a + n, 0);
  let cut = 1, sum = items[0][1];
  while (cut < items.length - 1 && sum + items[cut][1] / 2 < total / 2) sum += items[cut++][1];
  const f = sum / total, a = items.slice(0, cut), b = items.slice(cut);
  return w >= h ? [...tiles(a, x, y, w * f, h), ...tiles(b, x + w * f, y, w * (1 - f), h)] : [...tiles(a, x, y, w, h * f), ...tiles(b, x, y + h * f, w, h * (1 - f))];
}
const WIDE = 170; // the box is drawn 1.7 times as wide as it is tall
export function Places({ title, rows, on, pick, dim, none }: { title: string; rows: [string, number][]; on?: (v: string) => boolean; pick?: (v: string) => void; dim?: (v: string) => string | undefined; none: string }) {
  const top = rows.slice(0, 8), more = rows.length - top.length, max = Math.max(1, ...top.map(([, n]) => n));
  return (
    <Panel title={title} side={more > 0 && <span className="vs-side">and {more} more</span>}>
      {top.length === 0 ? <p className="vs-none">{none}</p> : (
        <div className="vs-map">
          {tiles(top, 0, 0, WIDE, 100).map(({ v, n, x, y, w, h }) => {
            const name = nameOf("country", v, {}), small = w < 34 || h < 26, tiny = h < 22;
            const props = {
              style: { left: `${(x / WIDE) * 100}%`, top: `${y}%`, width: `${(w / WIDE) * 100}%`, height: `${h}%` }, title: `${name}: ${n}`,
              className: `${n / max > .75 ? "a" : n / max > .4 ? "b" : n / max > .18 ? "c" : "d"}${tiny ? " tiny" : ""} ${dim?.(v) ?? ""}`,
              children: <span><b>{small ? v || "?" : name}</b>{tiny && w < 26 ? "" : n}</span>,
            };
            return pick ? <button key={v} type="button" aria-label={`${name}: ${n}`} aria-pressed={on?.(v)} onClick={() => pick(v)} {...props} /> : <div key={v} {...props} />;
          })}
        </div>
      )}
    </Panel>
  );
}

/* ---------- phone or computer ---------- */

export function Devices(c: Ctx) {
  const rows = tally(c.but("device"), "device", c.hourly), total = rows.reduce((a, [, n]) => a + n, 0);
  return (
    <Panel title="Phone or computer">
      <div className="vs-split">
        {rows.map(([v, n]) => (
          <button key={v} type="button" style={{ flexGrow: n }} aria-pressed={c.has("device", v)} className={dimmed(c, "device", v)} onClick={() => c.toggle("device", v)}>
            <Icon name={iconFor("device", v)} /><b>{percent(n, total)}</b><span>{nameOf("device", v, c.titles)}</span>
          </button>
        ))}
      </div>
    </Panel>
  );
}

/* ---------- bots by day ---------- */

const GROUPS = [["Search, previews and tools", "g1"], ["AI", "g2"], ["Looking for weak spots", "g3"]] as const;
export function BotChart({ rows, keys, day, pick }: { rows: BotRow[]; keys: string[]; day: string | null; pick: (d: string) => void }) {
  const by = new Map(keys.map((k) => [k, [0, 0, 0]]));
  rows.forEach((r) => { const d = by.get(r.day); if (d) d[r.kind === "scanner" ? 2 : r.kind === "ai" ? 1 : 0] += r.n; });
  const top = Math.max(1, ...Array.from(by.values(), (d) => d[0] + d[1] + d[2]));
  const every = Math.ceil(keys.length / 6);
  return (
    <figure className="vs-chart">
      <div className="vs-bars" role="group" aria-label="Bot requests by day">
        {keys.map((k, i) => {
          const d = by.get(k)!, sum = d[0] + d[1] + d[2];
          return (
            <button key={k} type="button" disabled={!sum} aria-pressed={day === k} className={day && day !== k ? "dim" : undefined} onClick={() => pick(k)}
              aria-label={`${shortDay(k)}: ${sum}. ${GROUPS.map(([name], g) => `${name} ${d[g]}`).join(", ")}`}>
              <span className="vs-tip">{shortDay(k)}{GROUPS.map(([name, cls], g) => <span key={cls}><i className={cls} />{name}: {d[g]}</span>)}</span>
              <span className="vs-pile" style={{ height: `${(sum / top) * 100}%` }}>
                {(keys.length <= 7 || sum === top) && sum > 0 && <b>{sum}</b>}
                {[2, 1, 0].map((g) => d[g] > 0 && <i key={g} className={GROUPS[g][1]} style={{ flexGrow: d[g] }} />)}
              </span>
              {(keys.length - 1 - i) % every === 0 && <small>{shortDay(k)}</small>}
            </button>
          );
        })}
      </div>
      <figcaption><ul className="vs-legend">{GROUPS.map(([name, cls]) => <li key={cls}><i className={cls} />{name}</li>)}</ul></figcaption>
    </figure>
  );
}
