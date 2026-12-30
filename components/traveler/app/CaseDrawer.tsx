"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useSeen } from "@/lib/track";

export type DrawerProject = {
  slug: string;
  client: boolean;
  title: string;
  subtitle?: string;
  overview: string;
  role: string;
  contribution: string[];
  results?: { note: string; figures: { value: string; label: string }[] };
  stack: string[];
  images: string[];
  flow?: { label: string; steps: string[] };
  links: { github?: string; live?: string };
};

/**
 * Phone only: the full case study in a drawer that slides up from the bottom.
 * Anything with data-case="<slug>" opens it. Close with ×, the dimmed area, Escape, or by
 * dragging the handle down.
 */
export default function CaseDrawer({ projects }: { projects: DrawerProject[] }) {
  const [slug, setSlug] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const drag = useRef<{ y: number; dy: number } | null>(null);
  const p = projects.find((x) => x.slug === slug);
  const [shot, setShot] = useState(0);
  useSeen(open && slug && shot > 0 ? `image_${slug}_${shot + 1}` : null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-case]");
      if (!t || !document.documentElement.hasAttribute("data-app")) return;
      e.preventDefault();
      opener.current = t;
      setSlug(t.dataset.case!);
      setShot(0);
      setOpen(true);
    };
    const onHash = () => setOpen(false);
    document.addEventListener("click", onClick);
    addEventListener("hashchange", onHash);
    return () => { document.removeEventListener("click", onClick); removeEventListener("hashchange", onHash); };
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    root.current?.toggleAttribute("inert", !open);
    if (!open) { html.classList.remove("ma-locked"); return; }
    html.classList.add("ma-locked");
    if (body.current) body.current.scrollTop = 0;
    closeBtn.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open, slug]);

  const close = () => {
    setOpen(false);
    opener.current?.focus({ preventScroll: true });
  };

  const onDown = (e: React.PointerEvent) => {
    drag.current = { y: e.clientY, dy: 0 };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    sheet.current?.classList.add("dragging");
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || !sheet.current) return;
    d.dy = Math.max(0, e.clientY - d.y);
    sheet.current.style.transform = `translateY(${d.dy}px)`;
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!sheet.current) return;
    sheet.current.classList.remove("dragging");
    sheet.current.style.transform = "";
    if (d && d.dy > 110) close();
  };

  return (
    <div ref={root} className={`ma-drawer ${open ? "open" : ""}`} aria-hidden={!open}>
      <div className="ma-scrim" onClick={close} />
      <div className="ma-sheet" ref={sheet} role="dialog" aria-modal="true" aria-labelledby="ma-case-title">
        <div className="ma-grab" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
          <span />
        </div>
        <button ref={closeBtn} type="button" className="ma-close" onClick={close} aria-label="Close the case study">×</button>
        {p && (
          <div className="ma-body" ref={body}>
            {p.images.length > 0 ? (
              <div className="ma-gallery" onScroll={(e) => {
                const g = e.currentTarget;
                const mid = g.getBoundingClientRect().left + g.clientWidth / 2;
                const off = Array.from(g.children, (c) => { const r = c.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - mid); });
                setShot(off.indexOf(Math.min(...off)));
              }}>
                {p.images.map((src, i) => (
                  <Image key={src} src={src} width={1200} height={750} sizes="92vw"
                    alt={`${p.title}, screenshot ${i + 1} of ${p.images.length}${p.client ? ", redrawn with demo data" : ""}`} />
                ))}
              </div>
            ) : p.flow ? (
              <div className="noshot ma-flow"><p>{p.flow.label}</p><ol>{p.flow.steps.map((s) => <li key={s}>{s}</li>)}</ol></div>
            ) : null}
            {p.images.length > 1 && <p className="ma-swipehint">Swipe for {p.images.length - 1} more screenshot{p.images.length > 2 ? "s" : ""}</p>}
            <p className="ma-kind">{p.client ? "Client project, private" : "Personal project"} · {p.role}</p>
            <h3 id="ma-case-title">{p.title}</h3>
            {p.subtitle && <p className="ma-sub">{p.subtitle}</p>}
            {p.results && (
              <>
                <h4>Results</h4>
                <div className="ma-res">
                  {p.results.figures.map((f) => <div key={f.label}><b>{f.value}</b><span>{f.label}</span></div>)}
                </div>
                <p className="ma-note">{p.results.note}</p>
              </>
            )}
            <h4>Overview</h4>
            <p className="ma-text">{p.overview}</p>
            <h4>What I did</h4>
            <ul className="ma-did">{p.contribution.map((c) => <li key={c}>{c}</li>)}</ul>
            <h4>Built with</h4>
            <div className="ma-chips">{p.stack.map((s) => <span key={s}>{s}</span>)}</div>
            {(p.links.live || p.links.github) && (
              <div className="ma-cta">
                {p.links.live && <a className="ma-btn" href={p.links.live} target="_blank" rel="noopener noreferrer">Live site</a>}
                {p.links.github && <a className={`ma-btn ${p.links.live ? "line" : ""}`} href={p.links.github} target="_blank" rel="noopener noreferrer">Code on GitHub</a>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
