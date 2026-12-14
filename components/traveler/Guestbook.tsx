"use client";

import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import { NAME_MAX, NOTE_MAX, STAMPS, STAMP_KINDS, type GuestbookData, type StampKind } from "@/lib/guestbook";

/* ---------- one shared store, so the phone Home chips and the book stay in step ---------- */

type State = { data: GuestbookData | null; failed: boolean; mine: StampKind | null; fresh: number };
let state: State = { data: null, failed: false, mine: null, fresh: 0 };
const subs = new Set<() => void>();
const set = (s: Partial<State>) => { state = { ...state, ...s }; subs.forEach((f) => f()); };
const subscribe = (f: () => void) => { subs.add(f); return () => subs.delete(f); };
const SERVER: State = { data: null, failed: false, mine: null, fresh: 0 };
let loading = false;

const today = () => new Date().toISOString().slice(0, 10);
const STAMP_KEY = "gb:stamp";

function load() {
  if (loading || state.data) return;
  loading = true;
  try {
    const saved = JSON.parse(localStorage.getItem(STAMP_KEY) || "null");
    if (saved?.day === today() && STAMP_KINDS.includes(saved.kind)) set({ mine: saved.kind });
  } catch { /* private mode */ }
  fetch("/api/guestbook")
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((data: GuestbookData) => set({ data }))
    .catch(() => set({ failed: true }));
}

async function stamp(kind: StampKind) {
  const d = state.data;
  if (!d || state.mine) return;
  // Show it straight away; undo if the server says no.
  const before = d;
  set({
    mine: kind,
    fresh: state.fresh + 1,
    data: { ...d, counts: { ...d.counts, [kind]: (d.counts[kind] ?? 0) + 1 }, recent: [{ kind, country: d.country }, ...d.recent].slice(0, 8) },
  });
  try {
    const r = await fetch("/api/guestbook", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "stamp", kind }) });
    if (!r.ok) throw new Error();
    try { localStorage.setItem(STAMP_KEY, JSON.stringify({ day: today(), kind })); } catch { /* ignore */ }
  } catch {
    set({ data: before, mine: null });
  }
}

function useGuestbook() {
  const s = useSyncExternalStore(subscribe, () => state, () => SERVER);
  useEffect(load, []);
  return s;
}

/* ---------- pieces ---------- */

const TILTS = [-9, 7, -4, 12, -14, 5, -8, 10];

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
      const r = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "note", name, body, website }),
      });
      setStatus(r.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") return <p className="gb-thanks">Signed. Your note shows here once I&apos;ve read it.</p>;

  return (
    <form className="gb-form" onSubmit={submit}>
      <p className="gb-thanks">Stamped. Thanks for visiting! Add a line?</p>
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
        <small>{status === "error" ? "That didn't save. Try again in a bit." : "Shown after I read it"}</small>
      </div>
    </form>
  );
}

/* ---------- the book (desktop spread, one page per screen on phones) ---------- */

export default function Guestbook() {
  const { data, failed, mine, fresh } = useGuestbook();
  if (failed) return null;

  const total = data ? STAMP_KINDS.reduce((n, k) => n + (data.counts[k] ?? 0), 0) : 0;

  return (
    <div className="gb" id="guestbook">
      <div className="gb-title">
        <h3>Guestbook</h3>
        <p>Passing through? Leave a stamp. No sign-up, no email.</p>
      </div>
      <div className="gb-book">
        <div className="gb-leaf gb-left">
          <h4>Leave a stamp</h4>
          <p className="gb-sub">{mine ? "Thanks! One stamp a day." : "Tap one."}</p>
          <div className="gb-picker">
            {STAMP_KINDS.map((k) => {
              const n = data?.counts[k] ?? 0;
              return (
                <button key={k} type="button" className={`gb-pick${mine === k ? " on" : ""}`} disabled={!data || !!mine}
                  aria-pressed={mine === k} onClick={() => stamp(k)}>
                  <Ink kind={k} country={data?.country} className={mine === k && fresh ? "gb-press" : ""} />
                  <span className="gb-lbl">{STAMPS[k].label}</span>
                  <span className="gb-cnt">{data ? `${n} ${n === 1 ? "stamp" : "stamps"}${mine === k ? ", incl. yours" : ""}` : "…"}</span>
                </button>
              );
            })}
          </div>
          <p className="gb-tally">
            {data ? `${total} ${total === 1 ? "stamp" : "stamps"}${data.countries ? ` from ${data.countries} ${data.countries === 1 ? "country" : "countries"}` : ""}` : ""}
          </p>
          {mine && <NoteForm />}
        </div>

        <div className="gb-leaf gb-right">
          <h4>Signed by visitors</h4>
          <p className="gb-sub">Newest first. Notes appear after I read them.</p>
          {data && data.recent.length > 0 && (
            <div className="gb-recent" aria-label="Latest stamps">
              {data.recent.map((r, i) => (
                <span key={`${fresh}-${i}`} style={{ ["--r" as string]: `${TILTS[i % TILTS.length]}deg` }}
                  className={i === 0 && fresh ? "gb-new" : undefined}>
                  <Ink kind={r.kind} country={r.country} />
                </span>
              ))}
            </div>
          )}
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

/* ---------- phone Home: four quick chips ---------- */

export function GuestChips() {
  const { data, failed, mine } = useGuestbook();
  if (failed) return null;
  return (
    <div className="gb-chips">
      <p>{mine ? "Stamped. Thanks!" : "Leave a stamp"}{mine && <a href="#contact">Add a note</a>}</p>
      <div>
        {STAMP_KINDS.map((k) => (
          <button key={k} type="button" className={mine === k ? "on" : undefined} disabled={!data || !!mine}
            aria-pressed={mine === k} onClick={() => stamp(k)}>
            <span className={`gb-dot gb-${k}`} aria-hidden="true" />{STAMPS[k].label}
            {data && (data.counts[k] ?? 0) > 0 && <i>{data.counts[k]}</i>}
          </button>
        ))}
      </div>
    </div>
  );
}
