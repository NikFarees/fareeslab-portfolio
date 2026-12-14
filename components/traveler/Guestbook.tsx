"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type PointerEvent } from "react";
import { NAME_MAX, NOTE_MAX, PER_PAGE, STAMPS, STAMP_KINDS, UNDO_MINUTES, type GuestbookData, type PlacedStamp, type StampKind } from "@/lib/guestbook";

/* ---------- one shared store, so the phone Home chips and the book stay in step ---------- */

type Mine = { kind: StampKind; id?: number; token?: string; at: number };
type State = {
  data: GuestbookData | null;
  failed: boolean;
  mine: Mine | null;
  picked: StampKind | null; // chosen, not yet pressed onto the page
  noteOpen: boolean;
  fresh: number | null; // id of the stamp that just landed, for the press animation
  msg: string;
};
const EMPTY: State = { data: null, failed: false, mine: null, picked: null, noteOpen: false, fresh: null, msg: "" };
let state: State = EMPTY;
const subs = new Set<() => void>();
const set = (s: Partial<State>) => { state = { ...state, ...s }; subs.forEach((f) => f()); };
const subscribe = (f: () => void) => { subs.add(f); return () => subs.delete(f); };
let loading = false;
let busy = false; // one stamp or undo request at a time, so a double tap can't send two
let msgTimer: ReturnType<typeof setTimeout> | undefined;
const say = (msg: string) => {
  clearTimeout(msgTimer);
  set({ msg });
  if (msg) msgTimer = setTimeout(() => set({ msg: "" }), 5000);
};

const today = () => new Date().toISOString().slice(0, 10);
const KEY = "gb:stamp";
const save = (m: Mine | null) => {
  try { m ? localStorage.setItem(KEY, JSON.stringify({ ...m, day: today() })) : localStorage.removeItem(KEY); } catch { /* private mode */ }
};
const post = (body: object) =>
  fetch("/api/guestbook", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

function load() {
  if (loading || state.data) return;
  loading = true;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved?.day === today() && STAMP_KINDS.includes(saved.kind)) set({ mine: { kind: saved.kind, id: saved.id, token: saved.token, at: saved.at ?? 0 } });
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

/** Pick a stamp. New stamps always go on the newest page, so flip there first. */
function pick(kind: StampKind) {
  const d = state.data;
  set({ picked: state.picked === kind ? null : kind, msg: "" });
  if (d && d.page !== d.pages) goTo(d.pages);
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** Press a stamp onto the page at x/y (percent of the stamp area). No position means a random spot. */
async function place(kind: StampKind, x = rand(10, 90), y = rand(14, 86)) {
  if (!state.data || state.mine || busy) return;
  busy = true;
  try { await placeNow(kind, x, y); } finally { busy = false; }
}

async function placeNow(kind: StampKind, x: number, y: number) {
  if (state.data && state.data.page !== state.data.pages) await goTo(state.data.pages);
  const d = state.data;
  if (!d) return;
  const rot = Math.round(rand(-16, 16));
  const temp = -Date.now();
  const stamp: PlacedStamp = { id: temp, kind, country: d.country, x, y, rot };
  const before = d;
  set({
    picked: null, msg: "", fresh: temp, noteOpen: true,
    mine: { kind, at: Date.now() },
    // A full page means this stamp starts a fresh one.
    data: {
      ...d,
      counts: { ...d.counts, [kind]: (d.counts[kind] ?? 0) + 1 },
      ...(d.stamps.length >= PER_PAGE ? { page: d.pages + 1, pages: d.pages + 1, stamps: [stamp] } : { stamps: [...d.stamps, stamp] }),
    },
  });
  try {
    const r = await post({ type: "stamp", kind, x, y, rot });
    const res = await r.json();
    if (!r.ok || !res.id) throw new Error();
    const mine = { kind, id: res.id, token: res.token, at: Date.now() };
    save(mine);
    const cur = state.data!;
    set({ mine, fresh: res.id, data: { ...cur, stamps: cur.stamps.map((s) => (s.id === temp ? { ...s, id: res.id } : s)) } });
  } catch {
    set({ data: before, mine: null, noteOpen: false });
    say("That didn't save. Try again in a bit.");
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
      mine: null, noteOpen: false, fresh: null,
      data: { ...d, counts: { ...d.counts, [m.kind]: Math.max(0, (d.counts[m.kind] ?? 1) - 1) }, stamps },
    });
    // That was the only stamp on a fresh page: go back to the one before.
    say("Stamp removed. Pick again.");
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

/* ---------- pieces ---------- */

function Ink({ kind, country, className = "" }: { kind: StampKind; country?: string | null; className?: string }) {
  const s = STAMPS[kind];
  const small = kind === "hi" ? (country ? `from ${country}` : s.small) : s.small;
  return (
    <span className={`gb-ink gb-${kind} ${className}`} aria-hidden="true">
      <b>{s.big}</b>
      <small>{small}</small>
    </span>
  );
}

/** Older stamps saved before positions existed get a steady spot from their id. */
function spot(s: PlacedStamp) {
  if (s.x != null && s.y != null) return { x: s.x, y: s.y, rot: s.rot ?? 0 };
  const h = (n: number) => ((Math.abs(s.id) * n) % 97) / 97;
  return { x: 10 + h(37) * 80, y: 14 + h(53) * 72, rot: Math.round(h(71) * 30 - 15) };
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

function NoteForm() {
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim() || !body.trim()) return;
    setStatus("sending");
    const website = (new FormData(e.currentTarget).get("website") as string) || "";
    try {
      const r = await post({ type: "note", name, body, website });
      setStatus(r.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") return <p className="gb-thanks">Signed. Your note shows here once I&apos;ve read it.</p>;

  return (
    <form className="gb-form" onSubmit={submit}>
      <div className="gb-form-head">
        <p className="gb-thanks">Add a line to the book?</p>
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
        <small>{status === "error" ? "That didn't save. Try again in a bit." : "Shown after I read it"}</small>
      </div>
    </form>
  );
}

/** The right page's stamp area. While a stamp is picked, it follows the pointer and lands where you let go. */
function StampZone({ data, picked, fresh }: { data: GuestbookData; picked: StampKind | null; fresh: number | null }) {
  const ref = useRef<HTMLDivElement>(null);
  const [ghost, setGhost] = useState<{ x: number; y: number } | null>(null);

  const at = (e: PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return {
      x: Math.min(94, Math.max(6, ((e.clientX - r.left) / r.width) * 100)),
      y: Math.min(90, Math.max(10, ((e.clientY - r.top) / r.height) * 100)),
    };
  };

  return (
    <div
      ref={ref}
      className={`gb-zone${picked ? " armed" : ""}`}
      onPointerMove={picked ? (e) => setGhost(at(e)) : undefined}
      onPointerDown={picked ? (e) => setGhost(at(e)) : undefined}
      onPointerLeave={() => setGhost(null)}
      onPointerUp={picked ? (e) => { const p = at(e); setGhost(null); place(picked, p.x, p.y); } : undefined}
    >
      {data.stamps.length === 0 && !picked && <p className="gb-zone-empty">The first stamp goes here.</p>}
      {picked && !ghost && <p className="gb-zone-hint">Drag or tap to press your stamp here</p>}
      {data.stamps.map((s) => {
        const p = spot(s);
        return (
          <span key={s.id} className={`gb-placed${s.id === fresh ? " gb-new" : ""}`}
            style={{ left: `${p.x}%`, top: `${p.y}%`, ["--r" as string]: `${p.rot}deg` }}>
            <Ink kind={s.kind} country={s.country} />
          </span>
        );
      })}
      {picked && ghost && (
        <span className="gb-placed gb-ghost" style={{ left: `${ghost.x}%`, top: `${ghost.y}%`, ["--r" as string]: "0deg" }}>
          <Ink kind={picked} country={data.country} />
        </span>
      )}
    </div>
  );
}

/* ---------- the book (desktop spread, one page per screen on phones) ---------- */

export default function Guestbook() {
  const { data, failed, mine, picked, noteOpen, fresh, msg } = useGuestbook();
  if (failed) return null;

  const total = data ? STAMP_KINDS.reduce((n, k) => n + (data.counts[k] ?? 0), 0) : 0;

  const actions = (
    <div className="gb-actions">
      {picked && (
        <>
          <button type="button" className="gb-link" onClick={() => place(picked)}>Place it for me</button>
          <button type="button" className="gb-link" onClick={() => set({ picked: null })}>Cancel</button>
        </>
      )}
      {mine && canUndo(mine) && <button type="button" className="gb-link" onClick={undo}>Wrong stamp? Undo</button>}
      {mine && !noteOpen && <button type="button" className="gb-link" onClick={() => set({ noteOpen: true })}>Write a note</button>}
      {msg && <span className="gb-msg">{msg}</span>}
    </div>
  );

  let sub = "Pick a stamp, then press it onto the page.";
  if (picked) sub = "Now drag or tap it onto the right page.";
  if (mine) sub = "Stamped. Thanks! One stamp a day.";

  return (
    <div className="gb" id="guestbook">
      <div className="gb-title">
        <h3>Guestbook</h3>
        <p>Passing through? Leave a stamp. No sign-up, no email.</p>
      </div>
      <div className="gb-book">
        <div className="gb-leaf gb-left">
          <h4>Leave a stamp</h4>
          <p className="gb-sub">{sub}</p>
          <div className="gb-picker">
            {STAMP_KINDS.map((k) => {
              const n = data?.counts[k] ?? 0;
              const on = mine?.kind === k || picked === k;
              return (
                <button key={k} type="button" className={`gb-pick${on ? " on" : ""}`} disabled={!data || !!mine}
                  aria-pressed={on} onClick={() => pick(k)}>
                  <Ink kind={k} country={data?.country} />
                  <span className="gb-lbl">{STAMPS[k].label}</span>
                  <span className="gb-cnt">{data ? `${n} ${n === 1 ? "stamp" : "stamps"}${mine?.kind === k ? ", incl. yours" : ""}` : "…"}</span>
                </button>
              );
            })}
          </div>

          <div className="gb-desk-only">{actions}</div>

          <p className="gb-tally">
            {data ? `${total} ${total === 1 ? "stamp" : "stamps"}${data.countries ? ` from ${data.countries} ${data.countries === 1 ? "country" : "countries"}` : ""}` : ""}
          </p>
          {mine && noteOpen && <div className="gb-desk-only"><NoteForm /></div>}
        </div>

        <div className="gb-leaf gb-right">
          <h4>Signed by visitors</h4>
          <p className="gb-sub">Newest notes first. Notes appear after I read them.</p>
          {data && <StampZone data={data} picked={picked} fresh={fresh} />}
          {data && data.pages > 1 && (
            <nav className="gb-pages" aria-label="Guestbook pages">
              <button type="button" className="gb-link" disabled={data.page <= 1 || !!picked} onClick={() => goTo(data.page - 1)}>← Older</button>
              <span>Page {data.page} of {data.pages}</span>
              <button type="button" className="gb-link" disabled={data.page >= data.pages} onClick={() => goTo(data.page + 1)}>Newer →</button>
            </nav>
          )}
          {/* On phones the controls and the note sit right under the stamp area. */}
          <div className="gb-phone-only">
            {actions}
            {mine && noteOpen && <NoteForm />}
          </div>
          {data && (data.notes.length ? (
            <ul className="gb-notes">
              {data.notes.slice(0, 8).map((n, i) => (
                <li key={i} style={{ ["--r" as string]: `${i % 2 ? 0.8 : -0.8}deg` }}>
                  <p>{n.body}</p>
                  <small>{[n.name, n.country, ago(n.at)].filter(Boolean).join(", ")}</small>
                </li>
              ))}
            </ul>
          ) : (
            <p className="gb-empty">No notes yet. Stamp the book and be the first to sign it.</p>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- phone Home: pick a stamp here, then place it in the book on the Contact tab ---------- */

function pickAndGo(kind: StampKind) {
  if (state.picked !== kind) pick(kind);
  location.hash = "contact";
  setTimeout(() => document.querySelector(".gb-zone")?.scrollIntoView({ block: "center", behavior: "smooth" }), 150);
}

export function GuestChips() {
  const { data, failed, mine, msg } = useGuestbook();
  if (failed) return null;
  return (
    <div className="gb-chips">
      <p>
        {mine ? "Stamped. Thanks!" : "Leave a stamp in my guestbook"}
        {mine && (
          <span>
            {canUndo(mine) && <button type="button" onClick={undo}>Undo</button>}
            <a href="#contact">Add a note</a>
          </span>
        )}
      </p>
      <div>
        {STAMP_KINDS.map((k) => (
          <button key={k} type="button" className={mine?.kind === k ? "on" : undefined} disabled={!data || !!mine}
            aria-pressed={mine?.kind === k} onClick={() => pickAndGo(k)}>
            <span className={`gb-dot gb-${k}`} aria-hidden="true" />{STAMPS[k].label}
            {data && (data.counts[k] ?? 0) > 0 && <i>{data.counts[k]}</i>}
          </button>
        ))}
      </div>
      {msg && <small className="gb-msg">{msg}</small>}
    </div>
  );
}
