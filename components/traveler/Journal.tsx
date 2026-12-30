"use client";

import { useEffect, useRef, useState } from "react";
import { journeyStops as STOPS, type JourneyStop } from "@/data/traveler";
import { track } from "@/lib/track";

const MONTHS: Record<string, number> = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
const monthIndex = (t: string) => {
  const [m, y] = t.split(" ");
  return Number(y) * 12 + MONTHS[m];
};

/** "6 months", "3 years 6 months", "10 months so far". Needs today's date, so it runs in the browser only. */
function duration(s: JourneyStop, today: Date) {
  if (s.next) return "";
  const end = s.to === "now" ? today.getFullYear() * 12 + today.getMonth() : monthIndex(s.to);
  const n = end - monthIndex(s.from) + 1;
  const y = Math.floor(n / 12);
  const m = n % 12;
  const txt = [y ? `${y} year${y > 1 ? "s" : ""}` : "", m ? `${m} month${m > 1 ? "s" : ""}` : ""].filter(Boolean).join(" ");
  return s.to === "now" ? `${txt} so far` : txt;
}

/** A smooth curve through every stop (Catmull-Rom turned into cubic Béziers). */
const ROUTE = (() => {
  const pts = STOPS.map((s) => [s.x, s.y]);
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += ` C ${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6}, ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6}, ${p2[0]} ${p2[1]}`;
  }
  return d;
})();

const CURRENT = STOPS.findIndex((s) => s.now);

export default function Journal() {
  const [idx, setIdx] = useState(CURRENT);
  const [changes, setChanges] = useState(0);
  const [today, setToday] = useState<Date | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setToday(new Date());
    const p = new URLSearchParams(location.search).get("stop");
    if (p !== null) setIdx(Math.max(0, Math.min(STOPS.length - 1, Number(p))));
  }, []);

  const show = (i: number) => {
    const n = Math.max(0, Math.min(STOPS.length - 1, i));
    if (n === idx) return;
    track(`stop_${STOPS[n].short}`);
    setIdx(n);
    setChanges((c) => c + 1);
    // Phone: the header is pinned, so if the reader is partway down a long entry,
    // bring the top of the new entry back up under it.
    const book = bookRef.current;
    if (book && matchMedia("(max-width: 980px)").matches && book.getBoundingClientRect().top < 0) {
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      scrollTo({ top: scrollY + book.getBoundingClientRect().top, behavior: reduce ? "auto" : "smooth" });
    }
  };

  // Phone: keep the chosen stop centred in the strip, without scrolling the page itself.
  useEffect(() => {
    const strip = stripRef.current;
    const chip = strip?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!strip || !chip) return;
    const left = chip.offsetLeft - (strip.clientWidth - chip.offsetWidth) / 2;
    strip.scrollTo({ left, behavior: changes ? "smooth" : "auto" });
  }, [idx, changes]);

  const s = STOPS[idx];
  const when = s.next ? "Coming up" : `${s.from.toUpperCase()} – ${s.to === "now" ? "NOW" : s.to.toUpperCase()}`;
  const dur = today ? duration(s, today) : "";

  return (
    <div className="journal" ref={bookRef}>
      <div className="jpage l">
        <p className="jtitle">The route so far <span className="jcount">Stop {idx + 1} of {STOPS.length}</span></p>
        <p className="map-hint">Six stops, oldest at the bottom. Pick one to read it.</p>
        {/* Phone: the map becomes a strip of stops you swipe through. */}
        <div className="stop-strip" ref={stripRef}>
          {STOPS.map((st, i) => (
            <button key={st.year + st.short} className={`stop-chip ${st.next ? "q" : ""}`} aria-current={i === idx} onClick={() => show(i)}>
              <small>{st.year}</small>
              {st.short}
            </button>
          ))}
        </div>
        <div className="mapbox">
          <svg className="sketch" viewBox="0 0 420 520" preserveAspectRatio="none" aria-hidden="true">
            {/* contour lines, mountains, trees, sea */}
            <path className="deco" d="M300 290 C 340 265, 405 285, 410 325 C 415 365, 365 380, 335 368 C 300 355, 275 315, 300 290 Z" />
            <path className="deco" d="M315 303 C 345 288, 392 300, 396 326 C 400 350, 365 360, 342 352 C 318 343, 302 320, 315 303 Z" strokeDasharray="3 5" />
            <path className="deco" d="M300 480 L322 440 L344 480 M330 480 L356 428 L382 480 M318 452 l6 8 M348 446 l8 10" />
            <path className="deco" d="M200 470 l8 -16 l8 16 Z M208 470 v8 M226 478 l7 -14 l7 14 Z M233 478 v7 M14 230 l7 -14 l7 14 Z M21 230 v7 M34 240 l6 -12 l6 12 Z M40 240 v6" />
            <path className="deco" d="M8 70 q8 -6 16 0 t16 0 t16 0 M14 88 q8 -6 16 0 t16 0 t16 0 M4 106 q8 -6 16 0 t16 0" />
            <text x="18" y="135" fontSize="13">Laut / Sea</text>
            <text x="190" y="508" fontSize="14" transform="rotate(-4 190 508)">here be bugs</text>
            <path className="deco" d="M282 496 a6 8 0 1 0 12 0 a6 8 0 1 0 -12 0 M288 488 v-5 M282 492 l-6 -3 M294 492 l6 -3 M282 500 l-6 3 M294 500 l6 3" />
            <path className="route" d={ROUTE} />
          </svg>
          {STOPS.map((st, i) => {
            const L = `${(st.x / 420) * 100}%`;
            const T = `${(st.y / 520) * 100}%`;
            return (
              <span key={st.year + st.short}>
                <button className={`pin ${st.next ? "q" : ""}`} style={{ left: L, top: T }} aria-current={i === idx}
                  aria-label={`${st.year}: ${st.short}`} onClick={() => show(i)}>
                  {st.next ? "?" : i + 1}
                </button>
                <span className={`plabel ${st.side === "left" ? "left" : ""}`}
                  style={{ left: `calc(${L} ${st.side === "right" ? "+" : "-"} 26px)`, top: `calc(${T} - 18px)` }}>
                  <small>{st.year}</small>{st.short}
                </span>
              </span>
            );
          })}
        </div>
      </div>

      <div className="jpage r" aria-live="polite">
        {s.now && (
          <div className="now-stamp">
            <svg width="96" height="96" viewBox="0 0 96 96" filter="url(#ink)" aria-hidden="true">
              <circle cx="48" cy="48" r="42" fill="none" stroke="currentColor" strokeWidth="3" />
              <circle cx="48" cy="48" r="34" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <text className="svg-label" x="48" y="56" textAnchor="middle" fontSize="22" fill="currentColor">NOW</text>
            </svg>
          </div>
        )}
        <div className={`stop-body ${changes ? "write" : ""}`} key={changes}>
          <div className="stop-top"><span className="kindtag">{s.kind}</span></div>
          <p className="when">{when}</p>
          {!s.next && <p className="dur">{dur || " "}</p>}
          <h3 className="role">{s.role}</h3>
          <p className="org">
            <svg viewBox="0 0 16 16" fill="none" stroke="#7A2A2A" strokeWidth="1.6" aria-hidden="true">
              <path d="M8 15s5-4.6 5-8.5A5 5 0 0 0 3 6.5C3 10.4 8 15 8 15z" />
              <circle cx="8" cy="6.5" r="1.8" />
            </svg>
            {s.org}
          </p>
          <ul className="did">{s.did.map((d) => <li key={d}>{d}</li>)}</ul>
        </div>
        <div className="stop-nav">
          <button onClick={() => show(idx - 1)} disabled={idx === 0}>Earlier stop</button>
          <span>Stop {idx + 1} of {STOPS.length}</span>
          <button onClick={() => show(idx + 1)} disabled={idx === STOPS.length - 1}>Later stop</button>
        </div>
        <div className={`sticky stop-sticky ${s.ink} ${changes ? "swap" : ""}`} key={`n${changes}`} style={{ "--r": "4deg" } as React.CSSProperties}>
          <b>{s.note[0]}</b>{s.note[1]}
        </div>
      </div>
    </div>
  );
}
