"use client";

import { useEffect, useRef, useState } from "react";

const STOPS = ["top", "work", "achievements", "journey", "contact", "guestbook"];

/**
 * A dotted flight route down the left edge, through every section, with a plane that
 * stays at the middle of the screen as you scroll, easing toward its spot instead of snapping.
 * Wide screens only (there's no room beside the content otherwise).
 */
export default function FlightPath() {
  const [layout, setLayout] = useState<{ h: number; d: string; ys: number[] } | null>(null);
  const trail = useRef<SVGPathElement>(null);
  const done = useRef<SVGPathElement>(null);
  const plane = useRef<SVGGElement>(null);

  useEffect(() => {
    const wide = matchMedia("(min-width: 1361px)");
    const measure = () => {
      if (!wide.matches) return setLayout(null);
      const h = document.documentElement.scrollHeight;
      const ys = STOPS.map((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? 0) + scrollY + 60);
      // Past the last stop the route runs on to the foot of the guestbook, so the plane
      // is still in view when the page is scrolled all the way down.
      const last = ys[ys.length - 1];
      const end = (document.getElementById("guestbook")?.getBoundingClientRect().bottom ?? 0) + scrollY;
      const points = end > last ? [...ys, end] : ys;
      let d = `M 60 ${points[0]}`;
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i], m = (a + b) / 2;
        d += ` C ${i % 2 ? 105 : 15} ${a + (m - a) * 0.6}, ${i % 2 ? 15 : 105} ${m + (b - m) * 0.4}, 60 ${b}`;
      }
      setLayout((old) => (old && old.d === d && old.h === h ? old : { h, d, ys }));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    wide.addEventListener("change", measure);
    measure();
    return () => {
      ro.disconnect();
      wide.removeEventListener("change", measure);
    };
  }, []);

  useEffect(() => {
    if (!layout || !trail.current) return;
    const path = trail.current;
    const total = path.getTotalLength();
    done.current!.style.strokeDasharray = String(total);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let shown = -1;
    let frame = 0;
    // The plane sits where the route crosses the middle of the screen, so it stays in view
    // all the way down. The route only goes downward, so a binary search on length finds it.
    const target = () => {
      const y = scrollY + innerHeight / 2;
      let lo = 0, hi = total;
      for (let i = 0; i < 22; i++) {
        const mid = (lo + hi) / 2;
        if (path.getPointAtLength(mid).y < y) lo = mid; else hi = mid;
      }
      return lo / total;
    };
    const draw = (p: number) => {
      const len = total * p;
      done.current!.style.strokeDashoffset = String(total - len);
      const a = path.getPointAtLength(len);
      const b = path.getPointAtLength(Math.min(total, len + 2));
      const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 90;
      plane.current!.setAttribute("transform", `translate(${a.x} ${a.y}) rotate(${ang})`);
    };
    const tick = () => {
      const t = target();
      shown = shown < 0 || reduce ? t : shown + (t - shown) * 0.14;
      if (Math.abs(t - shown) < 0.0004) shown = t;
      draw(shown);
      frame = shown === t ? 0 : requestAnimationFrame(tick);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(tick); };
    tick();
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [layout]);

  if (!layout) return null;
  return (
    <svg className="flight" aria-hidden="true" height={layout.h} viewBox={`0 0 120 ${layout.h}`} style={{ height: layout.h }}>
      <path ref={trail} className="trail" d={layout.d} />
      <path ref={done} className="done" d={layout.d} />
      {layout.ys.map((y) => <circle key={y} className="stop" cx="60" cy={y} r="6" />)}
      <g ref={plane} className="plane-g">
        <use href="#plane" className="plane" x="-13" y="-13" width="26" height="26" />
      </g>
    </svg>
  );
}
