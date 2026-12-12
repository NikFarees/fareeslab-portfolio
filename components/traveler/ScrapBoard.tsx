"use client";

import { useRef, type ReactNode } from "react";

/**
 * The scrapbook board. Every `.scrap` inside it can be picked up and moved on wide screens.
 * Moves are written once per animation frame, so dragging stays smooth on slow machines.
 */
export default function ScrapBoard({ children }: { children: ReactNode }) {
  const drag = useRef<{ el: HTMLElement; x: number; y: number; nx: number; ny: number; frame: number } | null>(null);
  const topZ = useRef(10);

  const onPointerDown = (e: React.PointerEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>(".scrap");
    if (!el || matchMedia("(max-width: 980px)").matches) return;
    e.preventDefault();
    const dx = parseFloat(el.style.getPropertyValue("--dx")) || 0;
    const dy = parseFloat(el.style.getPropertyValue("--dy")) || 0;
    drag.current = { el, x: e.clientX - dx, y: e.clientY - dy, nx: dx, ny: dy, frame: 0 };
    el.classList.add("dragging");
    el.style.zIndex = String(++topZ.current);
    el.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    d.nx = e.clientX - d.x;
    d.ny = e.clientY - d.y;
    if (d.frame) return;
    d.frame = requestAnimationFrame(() => {
      d.frame = 0;
      d.el.style.setProperty("--dx", `${d.nx}px`);
      d.el.style.setProperty("--dy", `${d.ny}px`);
    });
  };
  const onPointerUp = () => {
    const d = drag.current;
    if (!d) return;
    cancelAnimationFrame(d.frame);
    d.el.style.setProperty("--dx", `${d.nx}px`);
    d.el.style.setProperty("--dy", `${d.ny}px`);
    d.el.classList.remove("dragging");
    drag.current = null;
  };

  return (
    <div className="board" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
      {children}
    </div>
  );
}
