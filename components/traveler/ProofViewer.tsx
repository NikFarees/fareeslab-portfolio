"use client";

import { useEffect, useRef, useState } from "react";
import type { Proof } from "@/data/traveler";
import { useSeen } from "@/lib/track";

/** Fired by ScrapBoard when a scrap is clicked (not dragged) on wide screens. */
export const PROOF_EVENT = "proof:open";

/**
 * Photos behind an award or certificate. A centred popup on wide screens, a bottom drawer on phones.
 * Anything with data-proof="<key>" opens it. Close with ×, the dimmed area, Escape, or (phone) by
 * dragging the handle down. Arrow keys and the side buttons move between photos.
 */
export default function ProofViewer({ proofs }: { proofs: Record<string, Proof> }) {
  const [key, setKey] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const drag = useRef<{ y: number; dy: number } | null>(null);
  const p = key ? proofs[key] : undefined;
  useSeen(open && key ? `photo_${key}_${index + 1}` : null, 500);

  useEffect(() => {
    const show = (k: string, from: HTMLElement | null) => {
      if (!proofs[k]) return;
      opener.current = from;
      setKey(k);
      setIndex(0);
      setOpen(true);
    };
    // Keyboard, phones and anything outside the drag board. Mouse clicks on the wide board come from ScrapBoard.
    const onClick = (e: MouseEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-proof]");
      if (!t) return;
      const onWideBoard = !!t.closest(".board") && !matchMedia("(max-width: 980px)").matches;
      if (onWideBoard && e.detail > 0) return;
      e.preventDefault();
      show(t.dataset.proof!, t);
    };
    const onEvent = (e: Event) => {
      const el = (e as CustomEvent<HTMLElement>).detail;
      show(el.dataset.proof!, el.querySelector<HTMLElement>(".clip") ?? el);
    };
    document.addEventListener("click", onClick);
    addEventListener(PROOF_EVENT, onEvent);
    return () => { document.removeEventListener("click", onClick); removeEventListener(PROOF_EVENT, onEvent); };
  }, [proofs]);

  useEffect(() => {
    const html = document.documentElement;
    root.current?.toggleAttribute("inert", !open);
    if (!open) { html.classList.remove("ma-locked"); return; }
    html.classList.add("ma-locked");
    track.current?.scrollTo({ left: 0 });
    closeBtn.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, key]);

  const close = () => {
    setOpen(false);
    opener.current?.focus({ preventScroll: true });
  };
  const goTo = (i: number) => {
    const t = track.current;
    if (!t) return;
    t.scrollTo({ left: i * t.clientWidth, behavior: "smooth" });
  };
  const go = (step: number) => {
    const t = track.current;
    const n = p?.photos.length ?? 0;
    if (!t || n < 2) return;
    goTo(Math.min(n - 1, Math.max(0, Math.round(t.scrollLeft / t.clientWidth) + step)));
  };
  const onScroll = () => {
    const t = track.current;
    if (t) setIndex(Math.round(t.scrollLeft / t.clientWidth));
  };

  const onDown = (e: React.PointerEvent) => {
    drag.current = { y: e.clientY, dy: 0 };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    panel.current?.classList.add("dragging");
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || !panel.current) return;
    d.dy = Math.max(0, e.clientY - d.y);
    panel.current.style.transform = `translateY(${d.dy}px)`;
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!panel.current) return;
    panel.current.classList.remove("dragging");
    panel.current.style.transform = "";
    if (d && d.dy > 110) close();
  };

  const photo = p?.photos[index];
  const many = (p?.photos.length ?? 0) > 1;

  return (
    <div ref={root} className={`pv ${open ? "open" : ""}`} aria-hidden={!open}>
      <div className="pv-scrim" onClick={close} />
      <div className="pv-panel" ref={panel} role="dialog" aria-modal="true" aria-labelledby="pv-title">
        <div className="pv-grab" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}><span /></div>
        <button ref={closeBtn} type="button" className="pv-close" onClick={close} aria-label="Close photos">×</button>
        {p && (
          <>
            <div className="pv-stage">
              <div className="pv-track" ref={track} onScroll={onScroll}>
                {p.photos.map((ph) => (
                  <figure key={ph.src} className="pv-slide">
                    {/* Plain img on purpose: full-resolution file, never cropped or recompressed. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={ph.src} alt={ph.alt} decoding="async" />
                    {ph.example && <span className="pv-example">Example image</span>}
                  </figure>
                ))}
              </div>
              {many && (
                <>
                  <button type="button" className="pv-nav prev" onClick={() => go(-1)} disabled={index === 0} aria-label="Previous photo">‹</button>
                  <button type="button" className="pv-nav next" onClick={() => go(1)} disabled={index === p.photos.length - 1} aria-label="Next photo">›</button>
                  <p className="pv-count">{index + 1} / {p.photos.length}</p>
                </>
              )}
            </div>
            {many && (
              <div className="pv-thumbs" role="tablist" aria-label="Photos">
                {p.photos.map((ph, i) => (
                  <button key={ph.src} type="button" role="tab" aria-selected={i === index} aria-label={`Photo ${i + 1}`}
                    className={i === index ? "on" : ""} onClick={() => goTo(i)}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={ph.src} alt="" />
                  </button>
                ))}
              </div>
            )}
            <div className="pv-info">
              <p className="pv-kind">{p.kind}</p>
              <h3 id="pv-title">{p.title}</h3>
              {photo?.caption && <p className="pv-caption">{photo.caption}</p>}
              {p.note && <p className="pv-note">{p.note}</p>}
              <div className="pv-actions">
                {p.link && (
                  <a className="pv-btn primary" href={p.link.url} target="_blank" rel="noopener noreferrer">{p.link.label} ↗</a>
                )}
                {photo && (
                  <a className="pv-btn" href={photo.src} target="_blank" rel="noopener noreferrer">Open full size ↗</a>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
