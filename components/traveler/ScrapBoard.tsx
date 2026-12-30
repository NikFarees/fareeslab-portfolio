"use client";

import { useRef, type ReactNode } from "react";
import { PROOF_EVENT } from "./ProofViewer";
import { labelFor, track } from "@/lib/track";

/**
 * The scrapbook board. Every `.scrap` inside it can be picked up and moved on wide screens.
 * Moves are written once per animation frame, so dragging stays smooth on slow machines.
 * A press that barely moves counts as a click: it opens the photo viewer (data-proof) or the link inside the scrap.
 */
const CLICK_SLOP = 5;

export default function ScrapBoard({ children }: { children: ReactNode }) {
  const drag = useRef<{ el: HTMLElement; x: number; y: number; nx: number; ny: number; frame: number; sx: number; sy: number; moved: boolean; proof: HTMLElement | null; link: HTMLAnchorElement | null } | null>(null);
  const topZ = useRef(10);

  const onPointerDown = (e: React.PointerEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>(".scrap");
    if (!el || matchMedia("(max-width: 980px)").matches) return;
    e.preventDefault();
    const dx = parseFloat(el.style.getPropertyValue("--dx")) || 0;
    const dy = parseFloat(el.style.getPropertyValue("--dy")) || 0;
    const hit = e.target as HTMLElement;
    const proof = hit.closest<HTMLElement>("[data-proof]");
    const link = hit.closest<HTMLAnchorElement>("a[href]");
    drag.current = { el, x: e.clientX - dx, y: e.clientY - dy, nx: dx, ny: dy, frame: 0, sx: e.clientX, sy: e.clientY, moved: false, proof, link };
    el.classList.add("dragging");
    el.style.zIndex = String(++topZ.current);
    el.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < CLICK_SLOP) return;
    d.moved = true;
    d.nx = e.clientX - d.x;
    d.ny = e.clientY - d.y;
    if (d.frame) return;
    d.frame = requestAnimationFrame(() => {
      d.frame = 0;
      d.el.style.setProperty("--dx", `${d.nx}px`);
      d.el.style.setProperty("--dy", `${d.ny}px`);
    });
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    cancelAnimationFrame(d.frame);
    d.el.style.setProperty("--dx", `${d.nx}px`);
    d.el.style.setProperty("--dy", `${d.ny}px`);
    d.el.classList.remove("dragging");
    drag.current = null;
    // Pointer capture sends the click to the scrap, not what was pressed, so act on it here.
    if (d.moved && e.type === "pointerup") track("move_scrap");
    if (d.moved || e.type !== "pointerup") return;
    if (d.proof) dispatchEvent(new CustomEvent(PROOF_EVENT, { detail: d.proof }));
    else if (d.link) {
      const label = labelFor(d.link);
      if (label) track(label);
      window.open(d.link.href, "_blank", "noopener,noreferrer");
    }
  };
  // Mouse clicks on links are handled in onPointerUp; keyboard Enter (detail 0) goes through as normal.
  const onClickCapture = (e: React.MouseEvent) => {
    if (e.detail > 0 && (e.target as HTMLElement).closest(".scrap a[href]") && !matchMedia("(max-width: 980px)").matches) e.preventDefault();
  };

  return (
    <div className="board" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onClickCapture={onClickCapture}>
      {children}
    </div>
  );
}
