"use client";

import { useEffect, useState } from "react";
import { APP_QUERY, APP_TABS, type AppTab } from "./tabs";

const ICONS: Record<AppTab, JSX.Element> = {
  home: <path d="M3 10.5 12 4l9 6.5V20h-6v-6H9v6H3z" />,
  work: <><rect x="5" y="3" width="14" height="18" rx="2" /><circle cx="12" cy="10" r="3" /><path d="M8.5 16.5h7" /></>,
  awards: <><circle cx="12" cy="9" r="5" /><path d="M8.5 13 7 21l5-3 5 3-1.5-8" /></>,
  journey: <><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z" /><path d="M9 4v14M15 6v14" /></>,
  contact: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
};

const byHash = Object.fromEntries(APP_TABS.map((t) => [t.hash, t.key])) as Record<string, AppTab>;

/**
 * Phone only: a floating tab bar. The long page becomes five screens; the open one is set
 * as data-tab on <html> and CSS shows only the sections marked with that data-panel.
 */
export default function AppTabBar() {
  const [tab, setTab] = useState<AppTab>("home");

  useEffect(() => {
    const html = document.documentElement;
    const mq = matchMedia(APP_QUERY);
    const sync = () => {
      if (mq.matches) {
        html.setAttribute("data-app", "");
        const t = (html.getAttribute("data-tab") as AppTab) || byHash[location.hash.slice(1)] || "home";
        html.setAttribute("data-tab", t);
        setTab(t);
      } else {
        html.removeAttribute("data-app");
      }
    };
    sync();
    // Opening the site on #work and so on: the tab is already showing, so start at its top.
    if (mq.matches && location.hash) requestAnimationFrame(() => window.scrollTo(0, 0));
    const onHash = () => {
      const t = byHash[location.hash.slice(1)];
      if (t && mq.matches) go(t, false);
    };
    mq.addEventListener("change", sync);
    addEventListener("hashchange", onHash);
    return () => { mq.removeEventListener("change", sync); removeEventListener("hashchange", onHash); };
  }, []);

  const go = (t: AppTab, writeHash = true) => {
    document.documentElement.setAttribute("data-tab", t);
    setTab(t);
    if (writeHash) history.replaceState(null, "", `#${APP_TABS.find((x) => x.key === t)!.hash}`);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  return (
    <nav className="ma-tabbar" aria-label="Sections">
      {APP_TABS.map((t) => (
        <button key={t.key} type="button" className="ma-tab" aria-label={t.label} aria-current={tab === t.key ? "page" : undefined}
          onClick={() => go(t.key)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[t.key]}</svg>
        </button>
      ))}
    </nav>
  );
}
