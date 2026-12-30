"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import Emblem from "../Emblem";
import Stamp from "../Stamp";
import type { PassportProject } from "../Passport";
import { noScreenshot } from "@/data/traveler";
import { useSeen } from "@/lib/track";

const ROT = [-9, 7, -4, 10, -12];
const INKS = ["", "dark", "gold"] as const;

/**
 * Phone only: the passport as a deck you swipe sideways, leather cover first.
 * Pages tilt as they turn; tapping one opens its case study in the drawer.
 */
export default function PassportDeck({ projects }: { projects: PassportProject[] }) {
  const [group, setGroup] = useState<"client" | "personal">("client");
  const [at, setAt] = useState(0);
  const deck = useRef<HTMLDivElement>(null);
  const list = projects.filter((p) => (group === "client" ? p.client : !p.client));
  const clientCount = projects.filter((p) => p.client).length;

  useSeen(at > 0 && list[at - 1] ? `passport_${list[at - 1].slug}` : null, 1200);

  useEffect(() => {
    const el = deck.current;
    if (!el) return;
    // Start on the cover, centred.
    const first = el.children[0] as HTMLElement;
    el.scrollLeft = first.offsetLeft - (el.clientWidth - first.offsetWidth) / 2;
    let frame = 0;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const turn = () => {
      frame = 0;
      const mid = el.scrollLeft + el.clientWidth / 2;
      let best = 0, bestOff = Infinity;
      Array.from(el.children as HTMLCollectionOf<HTMLElement>).forEach((page, n) => {
        const off = (page.offsetLeft + page.offsetWidth / 2 - mid) / page.offsetWidth;
        if (Math.abs(off) < bestOff) { bestOff = Math.abs(off); best = n; }
        if (reduce) return;
        const a = Math.max(-1, Math.min(1, off));
        page.style.transform = `rotateY(${a * -28}deg) scale(${1 - Math.abs(a) * 0.06})`;
        page.style.transformOrigin = a > 0 ? "left center" : "right center";
      });
      setAt(best);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(turn); };
    el.addEventListener("scroll", onScroll, { passive: true });
    turn();
    return () => { el.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, [group]);

  return (
    <div className="ma-deck-wrap">
      <div className="ma-seg" role="tablist" aria-label="Projects">
        {(["client", "personal"] as const).map((g) => (
          <button key={g} type="button" role="tab" aria-selected={group === g} onClick={() => setGroup(g)}>
            {g === "client" ? `Client · ${clientCount}` : `Personal · ${projects.length - clientCount}`}
          </button>
        ))}
      </div>
      <div className="ma-deck" ref={deck}>
        <div className="ma-cover leather" aria-label="Passport cover">
          <p className="kind foil">PORTFOLIO</p>
          <Emblem className="emblem ma-emblem" />
          <div>
            <p className="who foil">NIK FAREES</p>
            <p className="what foil">SOFTWARE ENGINEER</p>
            <p className="ma-swipe">Swipe to open</p>
          </div>
        </div>
        {list.map((p, i) => {
          const shot = noScreenshot[p.slug];
          return (
            <button key={p.slug} type="button" className="ma-page" data-case={p.slug} aria-label={`${p.title}: open the case study`}>
              <p className="entry-label">
                <span>{p.client ? "Client project" : "Personal project"}</span>
                <span>{i + 1} of {list.length}</span>
              </p>
              <div className="visa">
                <div className="strip"><span>FareesLab</span><span>{p.client ? "Client system, demo data" : "Personal project"}</span></div>
                {p.image ? (
                  <Image src={p.image} alt="" width={800} height={500} sizes="300px" />
                ) : shot ? (
                  <div className="noshot"><p>{shot.label}</p><ol>{shot.steps.map((s) => <li key={s}>{s}</li>)}</ol></div>
                ) : null}
              </div>
              <h3>{p.title}</h3>
              <p className="ma-l">Peranan / Role</p>
              <p className="ma-v">{p.role}</p>
              <p className="ma-l">Dibina dengan / Built with</p>
              <p className="ma-v">{p.stack.slice(0, 4).join(", ")}</p>
              <span className="ma-more">Read the case study</span>
              <span className="ma-pno">{(p.client ? 5 : 27) + i * 2}</span>
              <Stamp uid={`ma-${p.slug}`} landed className="pjstamp" shape="circle" top={p.stamp[0]} mid={p.stamp[1]} bot={p.stamp[2]}
                rot={ROT[i % 5]} ink={INKS[i % 3]} style={{ right: 10, bottom: 12 }} />
            </button>
          );
        })}
      </div>
      <div className="ma-dots" aria-hidden="true">
        {[null, ...list].map((_, n) => <i key={n} className={n === at ? "on" : ""} />)}
      </div>
      <p className="ma-count" aria-live="polite">{at === 0 ? "Front cover" : `Page ${at} of ${list.length}`}</p>
    </div>
  );
}
