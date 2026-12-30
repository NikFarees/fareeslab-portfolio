"use client";

import { useEffect } from "react";

export type Clarity = ((...args: unknown[]) => void) & { q?: unknown[] };
declare global {
  interface Window { clarity?: Clarity }
}

/** Set in the owner's browser by /visitors, so their own visits don't count. */
export const SKIP_KEY = "visits:skip";
export const skipped = () => {
  if (location.pathname.startsWith("/visitors")) return true;
  try { return localStorage.getItem(SKIP_KEY) === "1"; } catch { return false; }
};

export function send(kind: "view" | "section" | "click", label = "", referrer = "") {
  if (skipped()) return;
  const body = JSON.stringify({ kind, path: location.pathname, label: label.slice(0, 120), referrer });
  // Beacons still go out when the click leaves the page.
  if (!navigator.sendBeacon?.("/api/visit", body)) fetch("/api/visit", { method: "POST", body, keepalive: true }).catch(() => {});
}

/** Count something a visitor did. Labels are turned into words in app/visitors/data.ts. */
export function track(label: string) {
  send("click", label);
  if (!skipped()) window.clarity?.("event", label);
}

/** Count something once it has been on screen for a moment, so flicking past it doesn't count. */
export function useSeen(label: string | null, ms = 800) {
  useEffect(() => {
    if (!label) return;
    const t = setTimeout(() => track(label), ms);
    return () => clearTimeout(t);
  }, [label, ms]);
}

/** The label a link gets, or null for links within the site. */
export function labelFor(a: HTMLAnchorElement): string | null {
  if (a.dataset.track) return a.dataset.track;
  const url = new URL(a.href, location.href);
  if (url.protocol === "mailto:") return "click_email";
  if (url.protocol === "tel:") return "click_phone";
  if (a.hasAttribute("download") || url.pathname.endsWith(".pdf")) return `download_${url.pathname.split("/").pop()}`;
  if (!url.protocol.startsWith("http")) return null;
  if (url.host === location.host) return url.pathname.startsWith("/image/") ? `click_photo ${url.pathname.split("/").pop()}` : null;
  return `click_${url.hostname.replace(/^www\./, "")}${url.pathname.replace(/\/$/, "")}`;
}
