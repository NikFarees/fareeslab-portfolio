"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { site } from "@/data/site";

type Clarity = ((...args: unknown[]) => void) & { q?: unknown[] };
declare global {
  interface Window { clarity?: Clarity }
}

/** Set in the owner's browser by /visitors, so their own visits don't count. */
export const SKIP_KEY = "visits:skip";
const SECTION_IDS = ["work", "achievements", "journey", "contact", "guestbook"];

/** The name a clicked link gets, or null for links within the site. */
function eventFor(a: HTMLAnchorElement): string | null {
  const url = new URL(a.href, location.href);
  if (url.protocol === "mailto:") return "click_email";
  if (url.protocol === "tel:") return "click_phone";
  if (a.hasAttribute("download") || url.pathname.endsWith(".pdf")) return `download_${url.pathname.split("/").pop()}`;
  if (!url.protocol.startsWith("http") || url.host === location.host) return null;
  const path = url.pathname.replace(/\/$/, "");
  return `click_${url.hostname.replace(/^www\./, "")}${path}`;
}

function skipped() {
  try { return localStorage.getItem(SKIP_KEY) === "1"; } catch { return false; }
}

function send(kind: "view" | "section" | "click", label = "", referrer = "") {
  const body = JSON.stringify({ kind, path: location.pathname, label, referrer });
  // Beacons still go out when the click leaves the page.
  if (!navigator.sendBeacon?.("/api/visit", body)) fetch("/api/visit", { method: "POST", body, keepalive: true }).catch(() => {});
}

/** The site that linked here, for the first page of a visit only. */
let referred = false;
function referrer() {
  if (referred) return "";
  referred = true;
  try {
    const host = new URL(document.referrer).hostname.replace(/^www\./, "");
    return host === location.hostname.replace(/^www\./, "") ? "" : host;
  } catch {
    return "";
  }
}

let lastView = ""; // React runs effects twice in development

/** Counts page views, sections seen and link clicks for /visitors, and runs Microsoft Clarity when it is set up. */
export default function Analytics() {
  const path = usePathname();
  const off = path.startsWith("/visitors");

  useEffect(() => {
    if (off || skipped()) return;
    if (lastView !== path) { lastView = path; send("view", "", referrer()); }

    // A section counts once it crosses the middle of the screen and stays for a second.
    const timers = new Map<Element, ReturnType<typeof setTimeout>>();
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      clearTimeout(timers.get(e.target));
      if (e.isIntersecting) timers.set(e.target, setTimeout(() => { send("section", e.target.id); io.unobserve(e.target); }, 1000));
    }), { rootMargin: "-50% 0px -50% 0px" });
    SECTION_IDS.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });

    const onClick = (e: MouseEvent) => {
      if (e.type === "auxclick" && e.button !== 1) return; // right-clicks open nothing
      const t = e.target instanceof Element ? e.target : null;
      const a = t?.closest<HTMLAnchorElement>("a[href]");
      const project = t?.closest<HTMLElement>("[data-case]")?.dataset.case;
      const name = (a && eventFor(a)) || (project && document.documentElement.hasAttribute("data-app") ? `open_${project}` : null);
      if (!name) return;
      send("click", name);
      window.clarity?.("event", name);
    };
    // Capture, so a handler that stops the click can't hide it; auxclick covers middle-clicks.
    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("auxclick", onClick, true);
    };
  }, [path, off]);

  // Clarity only runs on the live domain, so local and preview visits don't count.
  useEffect(() => {
    const live = new URL(site.url).hostname;
    if (off || !site.clarityId || window.clarity || skipped() || location.hostname.replace(/^www\./, "") !== live) return;
    const queue: Clarity = (...args) => { (queue.q = queue.q || []).push(args); };
    window.clarity = queue;
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.clarity.ms/tag/${site.clarityId}`;
    document.head.appendChild(s);
  }, [off]);

  return null;
}
