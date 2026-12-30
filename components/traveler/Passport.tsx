"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Emblem from "./Emblem";
import Stamp from "./Stamp";
import { noScreenshot, passportSections } from "@/data/traveler";
import { useSeen } from "@/lib/track";

export type PassportProject = {
  slug: string;
  client: boolean;
  title: string;
  subtitle?: string;
  description: string;
  role: string;
  contribution: string[];
  results?: { note: string; figures: { value: string; label: string }[] };
  stack: string[];
  image: string | null;
  links: { github?: string; live?: string };
  stamp: [string, string, string];
};

type Page = {
  id: string;
  kind: string;
  name: string;
  slug?: string;
  /** Only shown when the passport opens as a two-page spread. */
  spreadOnly?: boolean;
  render: (landed: boolean) => ReactNode;
};

const TURN_MS = 850;
const STAGGER_MS = 110;
const SINGLE_QUERY = "(max-width: 980px)";

/** Machine-readable line at the foot of the details page, padded with "<" like a real passport. */
const mrz = (s: string) => (s + "<".repeat(44)).slice(0, 44);
const STAMP_ROTATIONS = [-9, 7, -4, 10, -12];
const INKS = ["", "dark", "gold"] as const;

function buildPages(projects: PassportProject[]): Page[] {
  const pages: Page[] = [
    {
      id: "cover", kind: "leather", name: "Front cover",
      render: () => (
        <>
          <p className="kind foil">PORTFOLIO</p>
          <Emblem />
          <div>
            <p className="who foil">NIK FAREES</p>
            <p className="what foil">SOFTWARE ENGINEER</p>
            <svg className="chip" viewBox="0 0 40 26" aria-hidden="true" fill="none" stroke="#C9A961" strokeWidth="2">
              <rect x="1.5" y="1.5" width="37" height="23" rx="2" />
              <circle cx="20" cy="13" r="6" />
              <line x1="1.5" y1="13" x2="14" y2="13" />
              <line x1="26" y1="13" x2="38.5" y2="13" />
            </svg>
          </div>
        </>
      ),
    },
    {
      id: "inner", kind: "pp inner", name: "Inside cover",
      render: () => (
        <>
          <p className="request">
            The bearer builds marketplaces, ledgers, chat tools and an AI tutor that works offline. All who read on are
            asked to judge the work by what it shipped.
          </p>
          <p className="request-ms">Every system has its own page, and every stamp is a result.</p>
          <p className="issued">Issued in Kuala Lumpur, 2026</p>
        </>
      ),
    },
    {
      id: "data", kind: "pp", name: "Details",
      render: (landed) => (
        <>
          <div className="dp-head">
            <p className="t">Portfolio<small>FareesLab, Kuala Lumpur</small></p>
            <div className="codes">
              <p>Jenis / Type<b>P</b></p>
              <p>Kod / Code<b>DEV</b></p>
              <p>No.<b>FL-2026</b></p>
            </div>
          </div>
          <div className="dp-body">
            <div className="photo">
              <img className="photo-face" src="/image/traveler/passport-photo.jpg" alt="Nik Farees" width={420} height={538} />
            </div>
            <div className="fields">
              <Field label="Nama / Name" value="Nik Farees" name />
              <Field label="Pekerjaan / Occupation" value="Software engineer" />
              <Field label="Lokasi / Based in" value="Kuala Lumpur, Malaysia" />
              <Field label="Kemahiran / Works in" value="Laravel, Python, Next.js, MCP" />
              <Field label="Status" value="Open to new roles" />
            </div>
          </div>
          <div className={`sig ${landed ? "drawn" : ""}`}>
            <svg viewBox="0 0 190 58" aria-hidden="true">
              <path d="M8 44 C14 18 20 10 22 14 C25 22 18 44 20 46 C26 30 34 18 38 22 C41 26 36 40 40 42 C44 44 48 30 52 28 M48 14 L49 16 M62 10 C58 26 56 38 54 48 M56 30 C64 24 70 24 72 30 M86 16 C80 30 78 42 80 50 C82 40 90 30 98 26 C92 30 92 40 98 40 C104 40 108 30 110 26 C108 34 110 42 116 40 C122 38 124 30 126 28 C126 36 130 40 136 38 C142 36 148 30 182 22" />
            </svg>
            <p className="lbl">Tandatangan / Signature</p>
          </div>
          <Stamp uid="st-status" landed={landed} shape="rect" top="STATUS" mid="AVAILABLE" bot="KL OR REMOTE" rot={-11} w={190} delay={0.5}
            style={{ right: 34, bottom: 100 }} />
          <div className="mrz" aria-hidden="true">
            {mrz("P<DEVFAREES<<NIK")}
            {"\n"}
            {mrz("FL2026<KUL<SWE<LARAVEL<PYTHON<NEXTJS<MCP")}
          </div>
        </>
      ),
    },
  ];

  const groups = [
    { key: "c", tab: "client" as const, list: projects.filter((p) => p.client) },
    { key: "p", tab: "personal" as const, list: projects.filter((p) => !p.client) },
  ];

  for (const g of groups) {
    const sec = passportSections[g.tab];
    // Page numbers count every page from the cover (page 0).
    const firstPage = pages.length + 2;
    pages.push({
      id: `${g.tab}L`, kind: "pp", name: sec.name,
      render: (landed) => (
        <>
          <p className="entry-label"><span>Bahagian / Section</span><span>{g.list.length} entries</span></p>
          <h3 className="sec-title">{sec.name}</h3>
          <p className="lead">{sec.intro}</p>
          <Stamp uid={`st-${g.tab}`} landed={landed} shape="rect" top={sec.stamp[0]} mid={`${g.list.length} ${sec.stamp[1]}`}
            bot={sec.stamp[2]} rot={g.key === "c" ? -7 : 6} w={220} ink={g.key === "c" ? "" : "dark"} style={{ left: 40, bottom: 90 }} />
        </>
      ),
    });
    pages.push({
      id: `${g.tab}R`, kind: "pp", name: sec.name,
      render: () => (
        <>
          <p className="entry-label"><span>Kandungan / Contents</span><span>Click one to go there</span></p>
          <ol className="toc">
            {g.list.map((p, i) => (
              <li key={p.slug}>
                <button data-go={`${g.key}${i + 1}L`}>
                  <span className="n">{i + 1}</span>
                  <span className="t">{p.title}</span>
                  <span className="dots" />
                  <span className="pg">p. {firstPage + i * 2}</span>
                </button>
              </li>
            ))}
          </ol>
        </>
      ),
    });

    g.list.forEach((p, i) => {
      const id = `${g.key}${i + 1}`;
      const shot = noScreenshot[p.slug];
      pages.push({
        id: `${id}L`, kind: "pp", name: p.title, slug: p.slug,
        render: () => (
          <>
            <p className="entry-label">
              <span>{p.client ? "Client project" : "Personal project"}</span>
              <span>{i + 1} of {g.list.length}</span>
            </p>
            <div className="visa">
              <div className="strip"><span>FareesLab</span><span>{p.client ? "Client system, demo data" : "Personal project"}</span></div>
              {p.image ? (
                <Image src={p.image} alt={`Screenshot of ${p.title}${p.client ? ", redrawn with demo data" : ""}`}
                  width={800} height={500} sizes="(max-width: 980px) 90vw, 400px" />
              ) : shot ? (
                <div className="noshot">
                  <p>{shot.label}</p>
                  <ol>{shot.steps.map((s) => <li key={s}>{s}</li>)}</ol>
                </div>
              ) : null}
            </div>
            <div className="facts">
              <div><p className="l">Peranan / Role</p><p className="v">{p.role}</p></div>
              <div><p className="l">Dibina dengan / Built with</p><p className="v">{p.stack.join(", ")}</p></div>
              {p.links.live ? (
                <div>
                  <p className="l">Lihat / See it</p>
                  <p className="v">
                    <a href={p.links.live} target="_blank" rel="noopener noreferrer">Live site</a>
                    {p.links.github && <> and <a href={p.links.github} target="_blank" rel="noopener noreferrer">code on GitHub</a></>}
                  </p>
                </div>
              ) : (
                <div><p className="l">Akses / Access</p><p className="v">{p.client ? "Private client system" : "Private repository"}</p></div>
              )}
            </div>
          </>
        ),
      });
      pages.push({
        id: `${id}R`, kind: "pp", name: p.title, slug: p.slug,
        render: (landed) => (
          <>
            <h3 className="h3">{p.title}</h3>
            {p.subtitle && <p className="psub">{p.subtitle}</p>}
            <p className="pdesc">{p.description}</p>
            {p.results && (
              <div className="presults" aria-label={p.results.note}>
                {p.results.figures.map((f) => (
                  <p key={f.label}><b>{f.value}</b>{f.label}</p>
                ))}
                <small>{p.results.note}</small>
              </div>
            )}
            <p className="plabel2">Apa saya buat / What I did</p>
            <ul className="pdid">{p.contribution.map((c) => <li key={c}>{c}</li>)}</ul>
            <Stamp uid={`st-${p.slug}`} landed={landed} className="pjstamp" shape="circle" top={p.stamp[0]} mid={p.stamp[1]} bot={p.stamp[2]}
              rot={STAMP_ROTATIONS[i % 5]} ink={INKS[i % 3]} style={{ right: 18, bottom: 22 }} />
            {/* A full page load on purpose: the case-study pages use their own stylesheet. */}
            <a className="case" href={`/projects/${p.slug}`}>Read the full case study</a>
          </>
        ),
      });
    });
  }

  pages.push({
    id: "backcover", kind: "leather", name: "Back cover", spreadOnly: true,
    render: () => (
      <>
        <Emblem style={{ width: 120, height: 120, opacity: 0.7 }} />
        <p className="back-note">That&apos;s all {projects.length} projects so far. Scroll on for awards and my journey.</p>
      </>
    ),
  });
  return pages;
}

function Field({ label, value, name }: { label: string; value: string; name?: boolean }) {
  return (
    <div className="f">
      <p className="l">{label}</p>
      <p className={`v ${name ? "name" : ""}`}>{value}</p>
    </div>
  );
}

type Held = { leaf: number; dir: 1 | -1; x0: number; y0: number; t0: number; angle: number; active: boolean };

export default function Passport({ projects }: { projects: PassportProject[] }) {
  const pages = useMemo(() => buildPages(projects), [projects]);
  const [single, setSingle] = useState(false);
  const list = useMemo(() => (single ? pages.filter((p) => !p.spreadOnly && p.id !== "inner") : pages), [pages, single]);
  const per = single ? 1 : 2;
  const leafCount = Math.ceil(list.length / per);
  const maxK = single ? leafCount - 1 : leafCount;

  const [k, setK] = useState(0);
  const kRef = useRef(0);
  /** Leaves mid-turn: their z-index, and whether to play the page-curl shading. */
  const [turning, setTurning] = useState<Record<number, { z: number; shade: boolean }>>({});
  /** While a multi-page jump runs, every leaf between start and end must stay drawn. */
  const [span, setSpan] = useState<[number, number] | null>(null);
  const [landed, setLanded] = useState<Set<string>>(() => new Set());
  const [noAnim, setNoAnim] = useState(true);

  const bookRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const leafRefs = useRef<(HTMLDivElement | null)[]>([]);
  const held = useRef<Held | null>(null);
  const suppressClick = useRef(false);
  const keepPage = useRef<string | null>(null);

  const indexFor = useCallback(
    (id: string) => {
      const i = list.findIndex((p) => p.id === id);
      if (i < 0) return 0;
      return single ? i : Math.ceil(i / 2);
    },
    [list, single],
  );
  const visibleIds = useCallback(
    (kk: number) => (single ? [list[kk]] : [list[2 * kk - 1], list[2 * kk]]).filter(Boolean).map((p) => p!.id),
    [list, single],
  );

  const facing = (single ? [list[k]] : [list[2 * k - 1], list[2 * k]]).find((p) => p?.slug)?.slug;
  useSeen(facing ? `passport_${facing}` : null, 1200);

  /** Jump without animating (first load, or switching between one page and two). */
  const jump = useCallback((target: number) => {
    setNoAnim(true);
    kRef.current = target;
    setK(target);
    requestAnimationFrame(() => requestAnimationFrame(() => setNoAnim(false)));
  }, []);

  // First load: one page or two, ?page=<id> and ?print (stamps shown at once, for screenshots).
  useLayoutEffect(() => {
    const mq = matchMedia(SINGLE_QUERY);
    setSingle(mq.matches);
    const params = new URLSearchParams(location.search);
    if (params.has("print")) document.documentElement.classList.add("print");
    keepPage.current = params.get("page");
    const onChange = () => {
      const ids = visibleIds(kRef.current);
      keepPage.current = ids[ids.length - 1] ?? null;
      setSingle(mq.matches);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // After the page list changes, reopen at the page that was showing.
  useLayoutEffect(() => {
    jump(keepPage.current ? indexFor(keepPage.current) : 0);
    keepPage.current = null;
  }, [list, indexFor, jump]);

  // Stamps land and the signature draws the first time a page is seen.
  useEffect(() => {
    const ids = visibleIds(k);
    setLanded((prev) => (ids.every((id) => prev.has(id)) ? prev : new Set(Array.from(prev).concat(ids))));
  }, [k, visibleIds]);

  // Long "What I did" lists: drop the last points until the page fits (the case study has them all).
  useLayoutEffect(() => {
    const fit = () => {
      bookRef.current?.querySelectorAll<HTMLUListElement>(".pdid").forEach((ul) => {
        const items = Array.from(ul.children) as HTMLElement[];
        items.forEach((li) => (li.style.display = ""));
        const face = ul.closest(".face") as HTMLElement;
        const limit = face.clientHeight - (single ? 150 : 155);
        for (let n = items.length; n > 2 && ul.offsetTop + ul.offsetHeight > limit; n--) items[n - 1].style.display = "none";
      });
    };
    fit();
    document.fonts?.ready.then(fit);
  }, [list, single]);

  const turnTo = useCallback(
    (target: number) => {
      target = Math.max(0, Math.min(maxK, target));
      const start = kRef.current;
      if (target === start) return;
      const dir = target > start ? 1 : -1;
      const steps = Math.abs(target - start);
      setSpan([Math.min(start, target), Math.max(start, target)]);
      for (let s = 0; s < steps; s++) {
        setTimeout(() => {
          const cur = kRef.current;
          const leaf = dir > 0 ? cur : cur - 1;
          setTurning((t) => ({ ...t, [leaf]: { z: 100 + s, shade: true } }));
          kRef.current = cur + dir;
          setK(cur + dir);
          setTimeout(() => {
            setTurning((t) => {
              const n = { ...t };
              delete n[leaf];
              return n;
            });
            if (s === steps - 1) setSpan(null);
          }, TURN_MS);
        }, s * (steps > 1 ? STAGGER_MS : 0));
      }
    },
    [maxK],
  );
  const next = useCallback(() => turnTo(kRef.current + 1), [turnTo]);
  const prev = useCallback(() => turnTo(kRef.current - 1), [turnTo]);
  const go = useCallback((id: string) => turnTo(indexFor(id)), [turnTo, indexFor]);

  // Arrow keys, only while the passport is on screen.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const r = stageRef.current?.getBoundingClientRect();
      if (!r || r.bottom < 0 || r.top > innerHeight) return;
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [next, prev]);

  /* ---- holding a page: it follows the pointer or finger, then finishes the turn or falls back ---- */
  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("a, button") || e.button !== 0) return;
    held.current = { leaf: -1, dir: 1, x0: e.clientX, y0: e.clientY, t0: performance.now(), angle: 0, active: false };
  };

  /** Which leaf a drag picks up: on a spread it depends on the half you grab, on a phone on the drag direction. */
  const pickLeaf = (h: Held, dx: number): boolean => {
    const cur = kRef.current;
    if (single) {
      if (dx < 0 && cur < maxK) { h.leaf = cur; h.dir = 1; }
      else if (dx > 0 && cur > 0) { h.leaf = cur - 1; h.dir = -1; }
      else return false;
    } else {
      const r = bookRef.current!.getBoundingClientRect();
      const rightHalf = cur === 0 || h.x0 > r.left + r.width / 2;
      if (rightHalf && cur < leafCount && dx < 0) { h.leaf = cur; h.dir = 1; }
      else if (!rightHalf && cur > 0 && dx > 0) { h.leaf = cur - 1; h.dir = -1; }
      else return false;
    }
    h.angle = h.dir > 0 ? 0 : -180;
    return true;
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const h = held.current;
    if (!h) return;
    const dx = e.clientX - h.x0;
    const dy = e.clientY - h.y0;
    if (!h.active) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
      if (!pickLeaf(h, dx)) { held.current = null; return; }
      h.active = true;
      bookRef.current!.setPointerCapture(e.pointerId);
      const el = leafRefs.current[h.leaf]!;
      el.classList.add("held");
      el.style.zIndex = "100";
    }
    // A full turn takes about one page width of travel.
    const pw = bookRef.current!.offsetWidth / (single ? 1 : 2);
    const turned = Math.min(1, Math.max(0, (h.dir > 0 ? -dx : dx) / (pw * (single ? 0.9 : 1.1))));
    h.angle = h.dir > 0 ? -180 * turned : -180 + 180 * turned;
    const el = leafRefs.current[h.leaf]!;
    el.style.transform = `perspective(2600px) rotateY(${h.angle}deg)`;
    el.style.setProperty("--shade", String(Math.sin(turned * Math.PI)));
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const h = held.current;
    held.current = null;
    if (!h || !h.active) return;
    suppressClick.current = true;
    const el = leafRefs.current[h.leaf]!;
    const dx = e.clientX - h.x0;
    const speed = Math.abs(dx) / Math.max(1, performance.now() - h.t0); // px per ms
    const progress = h.dir > 0 ? -h.angle / 180 : (h.angle + 180) / 180;
    const commit = progress > 0.4 || (speed > 0.5 && progress > 0.1);
    // Hand the page back to CSS: it eases from where it was let go.
    el.classList.remove("held");
    el.style.transform = "";
    el.style.removeProperty("--shade");
    el.style.zIndex = "";
    setTurning((t) => ({ ...t, [h.leaf]: { z: 100, shade: false } }));
    if (commit) {
      kRef.current += h.dir;
      setK(kRef.current);
    }
    setTimeout(() => setTurning((t) => {
      const n = { ...t };
      delete n[h.leaf];
      return n;
    }), TURN_MS);
  };

  const onClick = (e: React.MouseEvent) => {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    const t = e.target as HTMLElement;
    const goBtn = t.closest<HTMLElement>("[data-go]");
    if (goBtn) return go(goBtn.dataset.go!);
    if (t.closest("a, button")) return;
    const r = bookRef.current!.getBoundingClientRect();
    if (single) (e.clientX - r.left > r.width * 0.3 ? next() : prev());
    else if (kRef.current === 0) next();
    else if (kRef.current === leafCount) prev();
    else (e.clientX > r.left + r.width / 2 ? next() : prev());
  };

  // What's showing, for the pager and the tabs.
  const ids = visibleIds(k);
  const names = Array.from(new Set(ids.map((id) => list.find((p) => p.id === id)!.name)));
  const label = k === 0 ? "Front cover" : !single && k === leafCount ? "Back cover" : names.join(" / ");
  // The last numbered page (the back cover has no number).
  const lastNo = pages.length - 2;
  const shownNos = ids.map((id) => pages.findIndex((p) => p.id === id)).filter((n) => n > 0 && n <= lastNo);
  const where = shownNos.length > 1 ? `Pages ${shownNos[0]}–${shownNos[1]}` : shownNos.length ? `Page ${shownNos[0]}` : "";
  const last = ids[ids.length - 1] ?? "";
  const tab = /^(inner|data)$/.test(last) ? "data" : /^(client|c\d)/.test(last) ? "clientL" : /^(personal|p\d)/.test(last) ? "personalL" : "";

  const lo = Math.min(k, span?.[0] ?? k);
  const hi = Math.max(k, span?.[1] ?? k);
  const closedFront = !single && k === 0;
  const closedBack = !single && k === leafCount;

  return (
    <>
      <div className={`stage ${single ? "single" : ""}`} ref={stageRef} aria-roledescription="flip book" aria-label="Projects passport">
        <div
          ref={bookRef}
          className={`book ${closedFront ? "closed-front" : ""} ${closedBack ? "closed-back" : ""} ${noAnim ? "no-anim" : ""} ${single ? "" : "grabbable"}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onClick={onClick}
        >
          {Array.from({ length: leafCount }, (_, i) => {
            const front = list[i * per];
            const back = single ? null : list[i * per + 1];
            const tr = turning[i];
            const z = tr ? tr.z : i < k ? i + 1 : leafCount - i + 1;
            const offstage = i < lo - 2 || i > hi + 1;
            return (
              <div
                key={`${single ? "s" : "d"}${i}`}
                ref={(el) => { leafRefs.current[i] = el; }}
                className={`leaf ${i < k ? "flipped" : ""} ${tr?.shade ? "turning" : ""} ${offstage ? "offstage" : ""}`}
                style={{ zIndex: z }}
              >
                <Face page={front} side="front" n={pages.indexOf(front)} landed={landed.has(front.id)} />
                {back ? (
                  <Face page={back} side="back" n={pages.indexOf(back)} landed={landed.has(back.id)} />
                ) : (
                  <div className="face back pp" />
                )}
              </div>
            );
          })}
        </div>
        <nav className="tabs" aria-label="Jump to a page">
          {[["data", "Details"], ["clientL", "Client projects"], ["personalL", "Personal projects"]].map(([id, text]) => (
            <button key={id} aria-current={tab === id} onClick={() => go(id)}>{text}</button>
          ))}
        </nav>
      </div>
      <div className="controls">
        <button className="arrow" onClick={prev} disabled={k === 0} aria-label="Previous page">‹</button>
        <p className="pager" aria-live="polite">
          {label}
          <small>{k === 0 ? (single ? "Tap or swipe to open" : "Click or drag the cover to open") : where ? `${where} of ${lastNo}` : "The end"}</small>
        </p>
        <button className="arrow" onClick={next} disabled={k >= maxK} aria-label="Next page">›</button>
      </div>
    </>
  );
}

function Face({ page, side, n, landed }: { page: Page; side: "front" | "back"; n: number; landed: boolean }) {
  const numbered = page.kind.startsWith("pp") && page.id !== "inner";
  return (
    <div className={`face ${side} ${page.kind}`} data-page={page.id}>
      {page.render(landed)}
      {numbered && <p className="pno">{n}</p>}
    </div>
  );
}
