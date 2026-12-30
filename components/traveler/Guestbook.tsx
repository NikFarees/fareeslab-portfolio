"use client";

import { useEffect, useMemo, useState, useSyncExternalStore, type FormEvent } from "react";
import {
  BOTTOM_MAX, INKS, INK_NAMES, NAME_MAX, NOTE_MAX, PER_PAGE, PRESETS, SHAPES, SHAPE_LABELS, TOP_MAX, UNDO_MINUTES,
  designOf, withCountry, type Design, type GuestbookData, type PlacedStamp, type Preset, type Shape,
} from "@/lib/guestbook";
import { track } from "@/lib/track";

/* ---------- one shared store, so the phone Home button and the book stay in step ---------- */

type Mine = { kind: string; id?: number; token?: string; at: number; design?: Picked; note?: { name: string; body: string } };
type Picked = Design & { preset?: string };
type State = {
  data: GuestbookData | null;
  failed: boolean;
  mine: Mine | null;
  picked: Picked | null; // the design being made, not yet pressed onto the page
  noteOpen: boolean;
  fresh: number | null; // id of the stamp that just landed, for the press animation
  msg: string;
  tab: "stamps" | "notes"; // which side of the visitors' page is showing
  noteFresh: boolean; // the newest note was just written here
  presets: Preset[]; // the gallery, in a new order on every visit
};
const EMPTY: State = { data: null, failed: false, mine: null, picked: null, noteOpen: false, fresh: null, msg: "", tab: "stamps", noteFresh: false, presets: PRESETS };
let state: State = EMPTY;
const subs = new Set<() => void>();
const set = (s: Partial<State>) => { state = { ...state, ...s }; subs.forEach((f) => f()); };
const subscribe = (f: () => void) => { subs.add(f); return () => subs.delete(f); };
let loading = false;
let busy = false; // one stamp or undo request at a time, so a double tap can't send two
let msgTimer: ReturnType<typeof setTimeout> | undefined;
const say = (msg: string, keep = false) => {
  clearTimeout(msgTimer);
  set({ msg });
  if (msg && !keep) msgTimer = setTimeout(() => set({ msg: "" }), 5000);
};

const REFUSED: Record<string, string> = {
  spam: "Please leave out links, emails and phone numbers.",
  rude: "Please use appropriate words.",
  unsure: "Please use appropriate words.",
  blocked: "Too many tries with bad words. Come back tomorrow.",
};
/** The refusal message, with a warning when the next bad try blocks them for the day. */
const refusal = (res: { reason?: string; left?: number }, status: number, fallback: string) => {
  const m = (res.reason && REFUSED[res.reason]) ?? (status === 429 ? fallback : "That didn't save. Try again in a bit.");
  return res.left === 1 ? `${m} One more try like that and you're blocked for today.` : m;
};

const today = () => new Date().toISOString().slice(0, 10);
const KEY = "gb:stamp";
const save = (m: Mine | null) => {
  try { m ? localStorage.setItem(KEY, JSON.stringify({ ...m, day: today() })) : localStorage.removeItem(KEY); } catch { /* private mode */ }
};
const post = (body: object) =>
  fetch("/api/guestbook", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
const total = (d: GuestbookData) => Object.values(d.counts).reduce((n, c) => n + c, 0);

function shuffled<T>(list: readonly T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function load() {
  if (loading || state.data) return;
  loading = true;
  // Shuffled here, not while rendering, so the server and the browser first draw the same order.
  set({ presets: shuffled(PRESETS) });
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved?.day === today() && typeof saved.kind === "string") set({ mine: { kind: saved.kind, id: saved.id, token: saved.token, at: saved.at ?? 0, design: saved.design, note: saved.note }, noteOpen: !saved.note });
  } catch { /* private mode */ }
  fetch("/api/guestbook")
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((data: GuestbookData) => set({ data }))
    .catch(() => set({ failed: true }));
}

/** Flip to another page of the book. Counts and notes come along fresh. */
async function goTo(page: number) {
  try {
    const r = await fetch(`/api/guestbook?page=${page}`);
    if (!r.ok) throw new Error();
    set({ data: await r.json() });
  } catch {
    say("Couldn't turn the page. Try again.");
  }
}

/** Start from a preset (or a blank design). New stamps go on the newest page, so flip there first. */
function pick(design: Picked) {
  const d = state.data;
  set({ picked: design, msg: "", tab: "stamps" });
  if (d && d.page !== d.pages) goTo(d.pages);
}
const edit = (change: Partial<Design>) => state.picked && set({ picked: { ...state.picked, ...change } });

/** Press the picked design onto the page. The book picks the spot, so stamps never pile up. */
async function place() {
  if (!state.data || !state.picked || state.mine || busy) return;
  busy = true;
  try { await placeNow(state.picked); } finally { busy = false; }
}

async function placeNow(design: Picked) {
  if (state.data && state.data.page !== state.data.pages) await goTo(state.data.pages);
  const d = state.data;
  if (!d) return;
  const top = design.top.trim();
  const bottom = design.bottom.trim();
  if (!top) return say("Give your stamp some words first.");
  // The next clear spot on this page, or the first on a fresh page. Saved for the record; the page lays itself out.
  const full = d.stamps.length >= PER_PAGE;
  const at = full ? layout([design.shape], d.pages + 1).desk[0] : layout([...d.stamps.map((s) => designOf(s).shape), design.shape], d.page).desk[d.stamps.length];
  const x = Math.round(at.x * 10) / 10, y = Math.round(at.y * 10) / 10, rot = Math.round(at.rot);
  const temp = -Date.now();
  const p = PRESETS.find((x) => x.id === design.preset);
  const kind = p && p.top === top && withCountry(p.bottom, d.country) === bottom ? p.id : "custom";
  const stamp: PlacedStamp = { id: temp, kind, shape: design.shape, color: design.color, top, bottom, country: d.country, x, y, rot };
  const before = d;
  // Own words are checked first, so they only appear once accepted. Presets go up straight away.
  if (kind === "custom") return placeChecked(design, stamp, top, bottom);
  set({
    picked: null, msg: "", fresh: temp, noteOpen: true,
    mine: { kind, at: Date.now() },
    // A full page means this stamp starts a fresh one.
    data: {
      ...d,
      counts: { ...d.counts, [kind]: (d.counts[kind] ?? 0) + 1 },
      ...(full ? { page: d.pages + 1, pages: d.pages + 1, stamps: [stamp] } : { stamps: [...d.stamps, stamp] }),
    },
  });
  try {
    const r = await post({ type: "stamp", preset: design.preset, shape: design.shape, color: design.color, top, bottom, x, y, rot });
    const res = await r.json().catch(() => ({}));
    if (!r.ok || !res.id) {
      // Put the design back so they can change the words.
      set({ data: before, mine: null, noteOpen: false, picked: design });
      return say(refusal(res, r.status, "That's enough stamps for today. Thanks!"), true);
    }
    const mine = { kind, id: res.id, token: res.token, at: Date.now(), design };
    save(mine);
    track("stamp");
    const cur = state.data!;
    set({ mine, fresh: res.id, data: { ...cur, stamps: cur.stamps.map((s) => (s.id === temp ? { ...s, id: res.id } : s)) } });
  } catch {
    set({ data: before, mine: null, noteOpen: false, picked: design });
    say("That didn't save. Try again in a bit.");
  }
}

async function placeChecked(design: Picked, stamp: PlacedStamp, top: string, bottom: string) {
  say("Checking your stamp…", true);
  try {
    const r = await post({ type: "stamp", preset: design.preset, shape: design.shape, color: design.color, top, bottom, x: stamp.x, y: stamp.y, rot: stamp.rot });
    const res = await r.json().catch(() => ({}));
    if (!r.ok || !res.id) {
      return say(refusal(res, r.status, "That's enough stamps for today. Thanks!"), true);
    }
    const d = state.data!;
    const placed = { ...stamp, id: res.id };
    const mine = { kind: "custom", id: res.id, token: res.token, at: Date.now(), design };
    save(mine);
    track("stamp");
    set({
      picked: null, fresh: res.id, noteOpen: true, mine,
      data: {
        ...d,
        counts: { ...d.counts, custom: (d.counts.custom ?? 0) + 1 },
        ...(d.stamps.length >= PER_PAGE ? { page: d.pages + 1, pages: d.pages + 1, stamps: [placed] } : { stamps: [...d.stamps, placed] }),
      },
    });
    say("");
  } catch {
    say("That didn't save. Try again in a bit.", true);
  }
}

async function undo() {
  const m = state.mine;
  const d = state.data;
  if (!m?.id || !m.token || !d || busy) return;
  busy = true;
  try {
    const r = await post({ type: "undo", id: m.id, token: m.token });
    if (!r.ok) throw new Error();
    save(null);
    const stamps = d.stamps.filter((s) => s.id !== m.id);
    set({
      // Back to the stamp they made, ready to move or change.
      mine: null, noteOpen: false, fresh: null, picked: m.design ?? null,
      data: { ...d, counts: { ...d.counts, [m.kind]: Math.max(0, (d.counts[m.kind] ?? 1) - 1) }, stamps },
    });
    say(m.design ? "Stamp lifted. Change it and press again." : "Stamp removed. Pick again.");
    // That was the only stamp on a fresh page: go back to the one before.
    if (!stamps.length && d.pages > 1 && d.page === d.pages) goTo(d.pages - 1);
  } catch {
    say("Too late to undo, it's dry now.");
  } finally {
    busy = false;
  }
}

const canUndo = (m: Mine | null) => !!m?.id && !!m.token && Date.now() - m.at < UNDO_MINUTES * 60_000;

function useGuestbook() {
  const s = useSyncExternalStore(subscribe, () => state, () => EMPTY);
  useEffect(load, []);
  return s;
}

/* ---------- the stamp itself, drawn in SVG so any shape, ink and words work ---------- */

function Outline({ shape }: { shape: Shape }) {
  switch (shape) {
    case "circle":
      return <><circle cx="60" cy="50" r="45" strokeWidth="3.2" /><circle cx="60" cy="50" r="39" strokeWidth="1.2" /></>;
    case "rect":
      return <><rect x="5" y="13" width="110" height="74" rx="7" strokeWidth="3.2" /><rect x="11" y="19" width="98" height="62" rx="3" strokeWidth="1.2" /></>;
    case "oval":
      return <><ellipse cx="60" cy="50" rx="56" ry="40" strokeWidth="3.2" /><ellipse cx="60" cy="50" rx="50" ry="34" strokeWidth="1.2" /></>;
    case "hex":
      return <><polygon points="4,50 31,8 89,8 116,50 89,92 31,92" strokeWidth="3.2" /><polygon points="12,50 35,15 85,15 108,50 85,85 35,85" strokeWidth="1.2" /></>;
    case "ticket":
      return (
        <>
          <path d="M6 14 H114 V38 A12 12 0 0 0 114 62 V86 H6 V62 A12 12 0 0 0 6 38 Z" strokeWidth="3.2" />
          <rect x="22" y="21" width="76" height="58" rx="2" strokeWidth="1.2" strokeDasharray="4 3" />
        </>
      );
    case "heart":
      return (
        <g strokeLinejoin="round">
          <path d="M60 94 C36 77 7 58 7 33 C7 17 19 7 33 7 C45 7 55 13 60 22 C65 13 75 7 87 7 C101 7 113 17 113 33 C113 58 84 77 60 94 Z" strokeWidth="3.2" />
          <path d="M60 86.5 C39 71.5 13 54 13 33 C13 20.5 22.5 13 33 13 C45 13 54 20 60 32 C66 20 75 13 87 13 C97.5 13 107 20.5 107 33 C107 54 81 71.5 60 86.5 Z" strokeWidth="1.2" />
        </g>
      );
    case "star":
      return (
        <g strokeLinejoin="round">
          <polygon points="60.0,3.8 80.4,26.7 108.5,39.0 93.0,65.5 90.0,96.1 60.0,89.5 30.0,96.1 27.0,65.5 11.5,39.0 39.6,26.7" strokeWidth="3.2" />
          <polygon points="60.0,9.8 78.0,30.0 102.8,40.9 89.1,64.3 86.5,91.2 60.0,85.4 33.5,91.2 30.9,64.3 17.2,40.9 42.0,30.0" strokeWidth="1.2" />
        </g>
      );
    case "bubble":
      return (
        <g strokeLinejoin="round">
          <path d="M22 9 H98 A16 16 0 0 1 114 25 V58 A16 16 0 0 1 98 74 H52 L30 92 V74 H22 A16 16 0 0 1 6 58 V25 A16 16 0 0 1 22 9 Z" strokeWidth="3.2" />
          <rect x="12" y="15" width="96" height="53" rx="10" strokeWidth="1.2" />
        </g>
      );
  }
}

/** Width the words can use inside each shape. */
const ROOM: Record<Shape, number> = { circle: 60, rect: 84, oval: 76, hex: 66, ticket: 62, heart: 66, star: 50, bubble: 84 };
/** How far the words move up or down to sit in the widest part of the shape. */
const SHIFT: Partial<Record<Shape, number>> = { heart: -5, bubble: -10 };

function Stamp({ design, className = "" }: { design: Design; className?: string }) {
  const room = ROOM[design.shape];
  const top = design.top || " ";
  const topSize = Math.min(21, room / (0.54 * Math.max(top.length, 1)));
  const bottomSize = Math.min(11, room / (0.56 * Math.max(design.bottom.length, 1)));
  const color = INKS[design.color];
  const shift = SHIFT[design.shape] ?? 0;
  return (
    <svg className={`gb-stamp ${className}`} viewBox="0 0 120 100" aria-hidden="true">
      <g fill="none" stroke={color}><Outline shape={design.shape} /></g>
      <g fill={color} textAnchor="middle">
        <text x="60" y={(design.bottom ? 51 : 57) + shift} fontSize={topSize} style={{ fontFamily: "var(--font-gloock), Georgia, serif" }}>{top}</text>
        {design.bottom && (
          <text x="60" y={66 + shift} fontSize={bottomSize} style={{ fontFamily: "var(--font-elite), monospace" }}>{design.bottom}</text>
        )}
      </g>
    </svg>
  );
}

/* ---------- where stamps sit: scattered, tilted, never on top of each other ---------- */

/** A steady 0..1 number from a seed, so a stamp keeps its spot and tilt on every visit. */
function noise(seed: number) {
  let x = (seed ^ 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

/**
 * Stamps are scattered like a passport page: each one gets a random tilt and spot, tried until
 * it clears every stamp already there (checked as tilted boxes, so outlines never cross).
 * Each pick only looks at the stamps before it, so a new stamp never moves the old ones, and
 * every visitor sees the same page. Desktop and phones have different page shapes, so each gets
 * its own layout and the CSS picks one. Sizes are percent of the stamp area's width and must
 * match .gb-zone's aspect-ratio in guestbook.css.
 */
const LAYOUTS = { desk: { h: 76, size: 15 }, phone: { h: 115, size: 19 } } as const;
const MAX_TILT = 18;
const GAP = 0.8; // breathing room between stamps
const CHOICES = 6; // of this many clear spots, take the one furthest from the others
/** Each outline's size in the stamp's 120 x 100 drawing, stroke included. */
const BOX: Record<Shape, [number, number]> = { circle: [93, 93], rect: [113, 77], oval: [115, 83], hex: [115, 87], ticket: [111, 75], heart: [110, 91], star: [101, 96], bubble: [112, 87] };

type Box = { x: number; y: number; w: number; h: number; r: number };
type Spot = { x: number; y: number; rot: number; size: number };

const corners = (b: Box) => {
  const c = Math.cos(b.r), s = Math.sin(b.r);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [b.x + (u * b.w / 2) * c - (v * b.h / 2) * s, b.y + (u * b.w / 2) * s + (v * b.h / 2) * c]);
};
/** Do two tilted boxes come within GAP of each other? (separating axis test) */
function hits(a: Box, b: Box) {
  if (Math.hypot(a.x - b.x, a.y - b.y) > (Math.hypot(a.w, a.h) + Math.hypot(b.w, b.h)) / 2 + GAP) return false;
  const ca = corners(a), cb = corners(b);
  for (const ang of [a.r, a.r + Math.PI / 2, b.r, b.r + Math.PI / 2]) {
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const pa = ca.map(([x, y]) => x * ux + y * uy), pb = cb.map(([x, y]) => x * ux + y * uy);
    if (Math.max(...pa) + GAP <= Math.min(...pb) || Math.max(...pb) + GAP <= Math.min(...pa)) return false;
  }
  return true;
}
const reach = (w: number, h: number, r: number) =>
  [w * Math.abs(Math.cos(r)) + h * Math.abs(Math.sin(r)), w * Math.abs(Math.sin(r)) + h * Math.abs(Math.cos(r))];

function scatter(shapes: Shape[], page: number, { h: H, size }: { h: number; size: number }): Spot[] {
  const placed: Box[] = [];
  const spots: Spot[] = [];
  shapes.forEach((shape, i) => {
    const seed = (page * 64 + i) * 7919;
    const tilt = ((noise(seed) * 2 - 1) * MAX_TILT * Math.PI) / 180;
    let best: Box | null = null;
    let scale = 1;
    const clear = (b: Box) => !placed.some((o) => hits(b, o));
    // Random tries first; the clear spot furthest from its neighbours keeps the page evenly spread.
    {
      const w = (BOX[shape][0] / 120) * size, h = (BOX[shape][1] / 120) * size;
      const [bw, bh] = reach(w, h, tilt);
      let far = -1, found = 0;
      for (let t = 0; t < 400 && found < CHOICES; t++) {
        const b = { x: bw / 2 + noise(seed + t * 2 + 1) * (100 - bw), y: bh / 2 + noise(seed + t * 2 + 2) * (H - bh), w, h, r: tilt };
        if (!clear(b)) continue;
        found++;
        const d = Math.min(Infinity, ...placed.map((o) => Math.hypot(o.x - b.x, o.y - b.y)));
        if (d > far) { far = d; best = b; }
      }
    }
    // A crowded page: sweep for any gap, straightening and then shrinking the stamp if it must.
    for (scale = 1; !best && scale > 0.4; scale -= 0.1) {
      const w = (BOX[shape][0] / 120) * size * scale, h = (BOX[shape][1] / 120) * size * scale;
      sweep: for (const r of [tilt, tilt / 2, 0]) {
        const [bw, bh] = reach(w, h, r);
        for (let y = bh / 2; y <= H - bh / 2; y += 0.5)
          for (let x = bw / 2; x <= 100 - bw / 2; x += 0.5) {
            const b = { x, y, w, h, r };
            if (clear(b)) { best = b; break sweep; }
          }
      }
      if (best) break;
    }
    const b = best ?? { x: 50, y: H / 2, w: 0, h: 0, r: 0 };
    placed.push(b);
    spots.push({ x: b.x, y: (b.y / H) * 100, rot: Math.round((b.r * 1800) / Math.PI) / 10, size: Math.round(size * (best ? scale : 0.4) * 10) / 10 });
  });
  return spots;
}

/** Where every stamp on a page sits, on desktop and on phones. */
function layout(shapes: Shape[], page: number) {
  return { desk: scatter(shapes, page, LAYOUTS.desk), phone: scatter(shapes, page, LAYOUTS.phone) };
}

function ago(iso: string) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days < 1) return "today";
  if (days < 2) return "yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 14) return "last week";
  if (days < 60) return `${Math.floor(days / 7)} weeks ago`;
  return new Date(iso).toLocaleDateString("en-GB", { month: "short", year: "numeric" });
}

/* ---------- left page: choose a design, then change it ---------- */

function Designer({ picked, country }: { picked: Picked; country: string | null }) {
  return (
    <div className="gb-designer" data-clarity-mask="true">
      <Stamp design={picked} className="gb-preview" />
      <div className="gb-controls">
        <div className="gb-row" role="group" aria-label="Shape">
          {SHAPES.map((s) => (
            <button key={s} type="button" className={`gb-shape${picked.shape === s ? " on" : ""}`} aria-pressed={picked.shape === s}
              title={SHAPE_LABELS[s]} aria-label={SHAPE_LABELS[s]} onClick={() => edit({ shape: s })}>
              <svg viewBox="0 0 120 100" aria-hidden="true"><g fill="none" stroke="currentColor"><Outline shape={s} /></g></svg>
            </button>
          ))}
        </div>
        <div className="gb-row" role="group" aria-label="Ink colour">
          {INK_NAMES.map((c) => (
            <button key={c} type="button" className={`gb-swatch${picked.color === c ? " on" : ""}`} aria-pressed={picked.color === c}
              aria-label={`${c} ink`} style={{ background: INKS[c] }} onClick={() => edit({ color: c })} />
          ))}
        </div>
        <label className="gb-text">
          <span>Big words <i>{picked.top.length}/{TOP_MAX}</i></span>
          <input value={picked.top} maxLength={TOP_MAX} onChange={(e) => edit({ top: e.target.value })} placeholder="Hello" />
        </label>
        <label className="gb-text">
          <span>Small words <i>{picked.bottom.length}/{BOTTOM_MAX}</i></span>
          <input value={picked.bottom} maxLength={BOTTOM_MAX} onChange={(e) => edit({ bottom: e.target.value })}
            placeholder={country ? `from ${country}` : "from afar"} />
        </label>
      </div>
    </div>
  );
}

function NoteForm() {
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "posted" | "held" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim() || !body.trim()) return;
    setStatus("sending");
    const website = (new FormData(e.currentTarget).get("website") as string) || "";
    try {
      const m = state.mine;
      // A note always hangs off the visitor's own stamp.
      if (!m?.id || !m.token) {
        setError("Press a stamp first, then add your line.");
        return setStatus("error");
      }
      const r = await post({ type: "note", name, body, website, stamp: m.id, token: m.token });
      const res = await r.json().catch(() => ({}));
      if (!r.ok) {
        setError(refusal(res, r.status, "That's enough notes for today. Thanks!"));
        return setStatus("error");
      }
      setStatus(res.posted ? "posted" : "held");
      track("note");
      if (m) {
        const mine = { ...m, note: { name: name.trim(), body: body.trim() } };
        save(mine);
        set({ mine, noteOpen: false });
      }
      if (res.posted && state.data) {
        await goTo(state.data.page);
        set({ tab: "notes", noteFresh: true });
      }
    } catch {
      setError("That didn't save. Try again in a bit.");
      setStatus("error");
    }
  }

  if (status === "posted") return <p className="gb-thanks">Signed! Your note is in the book.</p>;
  if (status === "held") return <p className="gb-thanks">Thanks! Your note shows once I&apos;ve read it.</p>;

  return (
    <form className="gb-form" data-clarity-mask="true" onSubmit={submit}>
      <div className="gb-form-head">
        <p className="gb-thanks">Add your own note?</p>
        <button type="button" className="gb-x" onClick={() => set({ noteOpen: false })} aria-label="Close the note">×</button>
      </div>
      <label>
        <span>Your first name</span>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={NAME_MAX} autoComplete="given-name" required />
      </label>
      <label>
        <span>One line for the book <i>{body.length}/{NOTE_MAX}</i></span>
        <input value={body} onChange={(e) => setBody(e.target.value)} maxLength={NOTE_MAX} placeholder="Say something nice…" required />
      </label>
      {/* Left empty by people, filled in by bots. */}
      <input className="gb-hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="gb-form-row">
        <button type="submit" className="pill" disabled={status === "sending"}>{status === "sending" ? "Signing…" : "Sign the book"}</button>
        <button type="button" className="gb-link" onClick={() => set({ noteOpen: false })}>Not now</button>
        {status === "error" ? <span className="gb-msg gb-alert" role="alert">{error}</span> : <small>Kind notes show up right away</small>}
      </div>
    </form>
  );
}

/** The right page's stamp area. Stamps sit in a scattered layout the page works out itself; with a stamp picked, a tap presses it. */
function StampZone({ data, picked, fresh }: { data: GuestbookData; picked: Picked | null; fresh: number | null }) {
  const armed = !!picked && !!picked.top.trim();
  const shapes = data.stamps.map((s) => designOf(s).shape).join();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- shapes is the stamps' shapes, which is all the layout reads
  const spots = useMemo(() => layout(data.stamps.map((s) => designOf(s).shape), data.page), [shapes, data.page]);
  return (
    <div className={`gb-zone${armed ? " armed" : ""}`} onClick={armed ? () => place() : undefined}>
      {data.stamps.length === 0 && !armed && <p className="gb-zone-empty">The first stamp goes here.</p>}
      {armed && <p className="gb-zone-hint">Tap to press your stamp</p>}
      {data.stamps.map((s, i) => {
        const d = spots.desk[i], p = spots.phone[i];
        return (
          <span key={s.id} className={`gb-placed${s.id === fresh ? " gb-new" : ""}`}
            style={{
              ["--x" as string]: `${d.x}%`, ["--y" as string]: `${d.y}%`, ["--r" as string]: `${d.rot}deg`, ["--w" as string]: `${d.size}%`,
              ["--px" as string]: `${p.x}%`, ["--py" as string]: `${p.y}%`, ["--pr" as string]: `${p.rot}deg`, ["--pw" as string]: `${p.size}%`,
            }}>
            <Stamp design={designOf(s)} />
          </span>
        );
      })}
    </div>
  );
}

/* ---------- the book (desktop spread, one page per screen on phones) ---------- */

/** The visitor's own stamp: the design they made, or the saved one if this is a return visit. */
function myDesign(mine: Mine, data: GuestbookData | null): Design | null {
  if (mine.design) return mine.design;
  const s = data?.stamps.find((x) => x.id === mine.id);
  if (s) return designOf(s);
  const p = PRESETS.find((x) => x.id === mine.kind);
  return p ? { ...p, bottom: withCountry(p.bottom, data?.country ?? null) } : null;
}

const SHOWN_NOTES = 5;

function Ledger({ data, noteFresh }: { data: GuestbookData; noteFresh: boolean }) {
  const [all, setAll] = useState(false);
  if (!data.notes.length) return <p className="gb-empty">No notes yet. Press a stamp, then add a line.</p>;
  return (
    <>
      <ol className="gb-ledger">
        {data.notes.slice(0, all ? undefined : SHOWN_NOTES).map((note, i) => (
          <li key={`${note.at}-${i}`} className={i === 0 && noteFresh ? "gb-new" : undefined} style={{ ["--r" as string]: `${[-7, 5, -3, 8, -5][i % 5]}deg` }}>
            <span className="gb-ledger-mark" aria-hidden="true">
              {note.stamp ? <Stamp design={designOf(note.stamp)} /> : <span className="gb-ledger-blank" />}
            </span>
            <div>
              <p>{note.body}</p>
              <small>{[note.name, note.country, ago(note.at)].filter(Boolean).join(", ")}</small>
            </div>
          </li>
        ))}
      </ol>
      {data.notes.length > SHOWN_NOTES && (
        <button type="button" className="gb-link gb-more" onClick={() => setAll(!all)}>
          {all ? "Show fewer" : `Show all ${data.notes.length} notes`}
        </button>
      )}
    </>
  );
}

export default function Guestbook() {
  const { data, failed, mine, picked, noteOpen, fresh, msg, tab, noteFresh, presets } = useGuestbook();
  if (failed) return null;

  const n = data ? total(data) : 0;
  const notes = data ? (data.noteCount ?? data.notes.length) : 0;
  const country = data?.country ?? null;
  const own = mine ? myDesign(mine, data) : null;
  const showTab = picked && !mine ? "stamps" : tab;

  const actions = (
    <div className="gb-actions">
      {picked && (
        <>
          <button type="button" className="gb-link" onClick={() => place()}>Press it</button>
          <button type="button" className="gb-link" onClick={() => set({ picked: null, msg: "" })}>Cancel</button>
        </>
      )}
      {mine && canUndo(mine) && !mine.note && <button type="button" className="gb-link" onClick={undo}>Wrong stamp? Undo</button>}
      {mine?.id && mine.token && !noteOpen && !mine.note && <button type="button" className="gb-link" onClick={() => set({ noteOpen: true })}>Write a note</button>}
      {msg && <span className={`gb-msg${msg.startsWith("Please") || msg.startsWith("That") || msg.startsWith("Too") ? " gb-alert" : ""}`} role="status">{msg}</span>}
    </div>
  );

  let sub = "Pick a design, or make your own.";
  if (picked) sub = "Change it if you like, then press it into the book.";

  return (
    <div className="gb" id="guestbook">
      <div className="gb-title">
        <h3>Guestbook</h3>
        <p>Passing through? Leave a stamp. No sign-up, no email.</p>
      </div>
      <div className="gb-book">
        <div className="gb-leaf gb-left">
          <h4>{mine ? "Your page" : "Leave a stamp"}</h4>
          {!mine && <p className="gb-sub">{sub}</p>}

          {mine && (
            <div className="gb-mine" data-clarity-mask="true">
              {own && <Stamp design={own} className="gb-mine-stamp" />}
              <p className="gb-mine-cap">Pressed today{country ? ` from ${country}` : ""}. One stamp a day, so come back tomorrow.</p>
            </div>
          )}

          {!mine && !picked && (
            <div className="gb-gallery" role="list">
              <button type="button" className="gb-tile gb-own" role="listitem"
                onClick={() => pick({ shape: "circle", color: "wine", top: "", bottom: country ? `from ${country}` : "" })}>
                <span>+</span>Make your own
              </button>
              {presets.map((p) => (
                <button key={p.id} type="button" className="gb-tile" role="listitem" disabled={!data}
                  aria-label={`${p.top} ${withCountry(p.bottom, country)}`}
                  onClick={() => pick({ ...p, bottom: withCountry(p.bottom, country), preset: p.id })}>
                  <Stamp design={{ ...p, bottom: withCountry(p.bottom, country) }} />
                </button>
              ))}
            </div>
          )}
          {picked && !mine && <Designer picked={picked} country={country} />}

          <div className="gb-desk-only">{actions}</div>
          {mine?.note && (
            <figure className="gb-mine-note" data-clarity-mask="true">
              <blockquote>{mine.note.body}</blockquote>
              <figcaption>{mine.note.name}, your note</figcaption>
            </figure>
          )}
          {mine?.id && mine.token && noteOpen && !mine.note && <div className="gb-desk-only"><NoteForm /></div>}
          {!mine && (
            <p className="gb-tally">
              {data ? `${n} ${n === 1 ? "stamp" : "stamps"}${data.countries ? ` from ${data.countries} ${data.countries === 1 ? "country" : "countries"}` : ""}` : ""}
            </p>
          )}
        </div>

        <div className="gb-leaf gb-right">
          {/* Two ribbon bookmarks: one for the stamp page, one for the notes. */}
          <div className="gb-ribbons" role="tablist" aria-label="Visitors' page">
            {(["stamps", "notes"] as const).map((t) => (
              <button key={t} type="button" role="tab" id={`gb-tab-${t}`} aria-controls="gb-panel" aria-selected={showTab === t}
                className={`gb-ribbon${showTab === t ? " on" : ""}`} disabled={!!picked && !mine && t === "notes"}
                onClick={() => set({ tab: t, noteFresh: false })}>
                {t === "stamps" ? "Stamps" : "Notes"} <span>{t === "stamps" ? n : notes}</span>
              </button>
            ))}
          </div>
          <h4>Signed by visitors</h4>
          <p className="gb-sub">{showTab === "stamps" ? "Every stamp a visitor pressed into the book." : "Lines visitors left, next to the stamp they pressed."}</p>

          <div id="gb-panel" role="tabpanel" aria-labelledby={`gb-tab-${showTab}`}>
            {showTab === "stamps" && data && (
              <>
                <StampZone data={data} picked={mine ? null : picked} fresh={fresh} />
                {data.pages > 1 && (
                  <nav className="gb-pages" aria-label="Guestbook pages">
                    <button type="button" className="gb-link" disabled={data.page <= 1 || !!picked} onClick={() => goTo(data.page - 1)}>← Older</button>
                    <span>Page {data.page} of {data.pages}</span>
                    <button type="button" className="gb-link" disabled={data.page >= data.pages} onClick={() => goTo(data.page + 1)}>Newer →</button>
                  </nav>
                )}
                {/* On phones the controls and the note sit right under the stamp area. */}
                <div className="gb-phone-only">
                  {actions}
                  {mine?.id && mine.token && noteOpen && !mine.note && <NoteForm />}
                </div>
              </>
            )}
            {showTab === "notes" && data && <Ledger data={data} noteFresh={noteFresh} />}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- phone Home: one button that opens the guestbook ---------- */

function openBook() {
  location.hash = "contact";
  setTimeout(() => document.querySelector(".gb-book")?.scrollIntoView({ block: "start", behavior: "smooth" }), 150);
}

export function GuestChips() {
  const { data, failed, mine } = useGuestbook();
  if (failed) return null;
  const n = data ? total(data) : 0;
  return (
    <div className="gb-home">
      <p>
        <b>{mine ? "You signed today. Thanks!" : "Passing through?"}</b>
        <span>{n ? `${n} ${n === 1 ? "visitor has" : "visitors have"} left a stamp` : "Be the first to leave a stamp"}</span>
      </p>
      <button type="button" className="pill" onClick={openBook}>{mine ? "See the guestbook" : "Sign my guestbook"}</button>
    </div>
  );
}
