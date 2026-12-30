"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";

/** Details beside the page on a computer, or sliding up from the bottom on a phone. */
export default function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const from = useRef<number | null>(null);

  useEffect(() => {
    const d = ref.current!;
    if (!d.open) d.showModal();
    document.documentElement.classList.add("vs-locked");
    return () => document.documentElement.classList.remove("vs-locked");
  }, []);

  // Drag the handle down to put it away.
  const move = (e: PointerEvent) => {
    if (from.current !== null) ref.current!.style.translate = `0 ${Math.max(0, e.clientY - from.current)}px`;
  };
  const drop = (e: PointerEvent) => {
    if (from.current === null) return;
    const far = e.clientY - from.current > 90;
    from.current = null;
    ref.current!.style.translate = "";
    if (far) ref.current!.close();
  };

  return (
    <dialog ref={ref} className="vs-sheet" aria-labelledby="vs-sheet-title" onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) ref.current!.close(); }}>
      <div className="vs-sheet-in">
        <div className="vs-grab" onPointerDown={(e) => { from.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={move} onPointerUp={drop} onPointerCancel={drop} aria-hidden="true"><span /></div>
        <header>
          <h2 id="vs-sheet-title">{title}</h2>
          <button type="button" className="vs-close" aria-label="Close" onClick={() => ref.current!.close()}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </header>
        <div className="vs-sheet-body">{children}</div>
      </div>
    </dialog>
  );
}
