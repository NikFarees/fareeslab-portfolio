import type { ReactNode } from "react";
import type { BotKind } from "@/lib/bots";
import type { Dim, Outcome, Step } from "./data";

/** One drawing for each kind of thing on the page, so a list can be scanned before it is read. */
const DRAWN = {
  copy: <><rect x="9" y="9" width="11" height="12" rx="2" /><path d="M5 15H4V5a2 2 0 0 1 2-2h8v2" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 7 8.5 6 8.5-6" /></>,
  phone: <><rect x="7" y="2.5" width="10" height="19" rx="2" /><path d="M11 18.5h2" /></>,
  computer: <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>,
  tablet: <><rect x="4.5" y="3" width="15" height="18" rx="2" /><path d="M11 18h2" /></>,
  link: <path d="M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-5.7-5.7L12 7M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 5.7 5.7L12 17" />,
  person: <><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6" /></>,
  code: <path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />,
  download: <path d="M12 3v12M7 10.5l5 5 5-5M4 20.5h16" />,
  folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  briefcase: <><rect x="3" y="7.5" width="18" height="12.5" rx="2" /><path d="M8.5 7.5V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v1.5M3 13h18M12 11.5v3" /></>,
  postcard: <><rect x="2.5" y="5" width="19" height="14" rx="1.5" /><path d="M12 8v8M15 8.5h3.5v3.5H15zM15 15.5h3.5M5.5 9.5h3.5M5.5 13h3.5" /></>,
  book: <path d="M12 6.5C10 5 7 4.5 3 4.5V18c4 0 7 .5 9 2 2-1.5 5-2 9-2V4.5c-4 0-7 .5-9 2zM12 6.5V20" />,
  picture: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="8.5" cy="9.5" r="1.5" /><path d="m4 18 5.5-5 3.5 3 3-2.5 4.5 4" /></>,
  zoom: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5M10.5 8v5M8 10.5h5" /></>,
  award: <><circle cx="12" cy="9" r="5.5" /><path d="m8.5 13.5-1.5 7.5 5-2.5 5 2.5-1.5-7.5" /></>,
  route: <><circle cx="6" cy="18.5" r="2.5" /><circle cx="18" cy="5.5" r="2.5" /><path d="M8.5 18.5H15a3.25 3.25 0 0 0 0-6.5H9a3.25 3.25 0 0 1 0-6.5h6.5" /></>,
  stamp: <path d="M5 20.5h14M6 17v-2.5a1.5 1.5 0 0 1 1.5-1.5h2.2c.6-2-1.7-3.5-1.7-6a4 4 0 0 1 8 0c0 2.5-2.3 4-1.7 6h2.2a1.5 1.5 0 0 1 1.5 1.5V17z" />,
  pen: <path d="M4 20l1-4.5L16.5 4a2 2 0 0 1 3 0l.5.5a2 2 0 0 1 0 3L8.5 19zM14.5 6l3.5 3.5" />,
  move: <path d="M12 3v18M3 12h18M9.5 5.5 12 3l2.5 2.5M9.5 18.5 12 21l2.5-2.5M5.5 9.5 3 12l2.5 2.5M18.5 9.5 21 12l-2.5 2.5" />,
  turn: <path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20v-4.5h4.5" />,
  page: <path d="M6 3h8l4.5 4.5V21H6zM14 3v4.5h4.5M9 12.5h6M9 16.5h6" />,
  home: <path d="m3 11.5 9-8 9 8M5.5 9.5V20.5h13V9.5M10 20.5V14h4v6.5" />,
  eye: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></>,
  pin: <><path d="M12 21.5s7-6.3 7-11.5a7 7 0 0 0-14 0c0 5.2 7 11.5 7 11.5z" /><circle cx="12" cy="10" r="2.5" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3.5 6 3.5 9s-.5 6-3.5 9c-3-3-3.5-6-3.5-9s.5-6 3.5-9z" /></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></>,
  spark: <path d="M11 4l1.8 5.2L18 11l-5.2 1.8L11 18l-1.8-5.2L4 11l5.2-1.8zM19 16v5M16.5 18.5h5" />,
  share: <><circle cx="6" cy="12" r="2.5" /><circle cx="17.5" cy="5.5" r="2.5" /><circle cx="17.5" cy="18.5" r="2.5" /><path d="m8.2 10.8 7-4M8.2 13.2l7 4" /></>,
  tap: <path d="M9 11.5V5a2 2 0 0 1 4 0v5.5l4.6.9a2 2 0 0 1 1.6 2.3l-.9 4.3a3.5 3.5 0 0 1-3.4 2.8h-2.4a4 4 0 0 1-3.2-1.6L5.3 14.4a1.6 1.6 0 0 1 2.5-2L9 13.5" />,
  chart: <path d="M4 20V11M10 20V4M16 20v-6M22 20H2" />,
  pulse: <path d="M2.5 12.5H7l3-8 4 15 3-7h4.5" />,
  terminal: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="m7 9 3 3-3 3M12.5 15H17" /></>,
  bug: <><path d="M8 9.5h8V15a4 4 0 0 1-8 0zM9 9.5a3 3 0 0 1 6 0M12 12v7M8 13H4M20 13h-4M8.5 16.5 5 19.5M15.5 16.5l3.5 3M8 10.5 5 7.5M16 10.5l3-3" /></>,
  bot: <><rect x="4" y="8" width="16" height="12" rx="3" /><path d="M12 8V4M9 13v2M15 13v2M2 13v3M22 13v3" /></>,
  key: <><circle cx="8" cy="15.5" r="4.5" /><path d="M11.5 12.5 20 4M16.5 7.5l3 3M14 10l2 2" /></>,
  lock: <><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2" /></>,
  database: <><ellipse cx="12" cy="5.5" rx="7.5" ry="2.5" /><path d="M4.5 5.5v13c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5v-13M4.5 12c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5" /></>,
  server: <><rect x="3.5" y="4" width="17" height="7" rx="2" /><rect x="3.5" y="13" width="17" height="7" rx="2" /><path d="M7.5 7.5h.01M7.5 16.5h.01" /></>,
  stranger: <><circle cx="9.5" cy="8" r="4" /><path d="M2.5 20.5c.7-4 3.5-6 7-6 1.5 0 2.9.4 4 1.1M16 15.5l5 5M21 15.5l-5 5" /></>,
  hand: <><circle cx="12" cy="12" r="9" /><path d="m5.7 5.7 12.6 12.6" /></>,
  mask: <path d="M12 3 2.5 20.5h19zM12 10v4.5M12 17.5h.01" />,
  half: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5.5l3.5 2" /></>,
  enter: <path d="M14 4h4.5a1.5 1.5 0 0 1 1.5 1.5v13a1.5 1.5 0 0 1-1.5 1.5H14M3.5 12H15M11 8l4 4-4 4" />,
  check: <><circle cx="12" cy="12" r="9" /><path d="m8 12.5 3 3 5.5-6.5" /></>,
} satisfies Record<string, ReactNode>;
export type IconName = keyof typeof DRAWN;

export default function Icon({ name }: { name: IconName }) {
  return <svg className="vs-icon" viewBox="0 0 24 24" aria-hidden="true">{DRAWN[name]}</svg>;
}

export const KIND_ICONS: Record<BotKind, IconName> = {
  search: "search", ai: "spark", preview: "share", seo: "chart", monitor: "pulse", script: "terminal", scanner: "bug", other: "bot",
};
export const OUTCOME_ICONS: Record<Outcome, IconName> = {
  denied: "stranger", blocked: "hand", forged: "mask", failed: "half", started: "enter", ok: "check",
};
export const TARGET_ICONS: Record<string, IconName> = {
  "WordPress logins": "key", "Admin and login pages": "lock", "Source code": "code", "Passwords and keys": "key", "Backups and databases": "database", "Old server scripts": "server",
};

/** The drawing for a tracked action, matched on the same labels as actionName in data.ts. */
export function actionIcon(label: string): IconName {
  if (label === "click_phone") return "phone";
  if (/^click_linkedin\.com\/in\//.test(label)) return "person";
  if (label.startsWith("click_github.com")) return "code";
  if (label.startsWith("click_photo ")) return "picture";
  const verbs: Record<string, IconName> = {
    copy: "copy", button: "mail", open: "folder", passport: "book", image: "picture", zoom: "zoom", photo: "award", stop: "route",
    move: "move", turn: "turn", stamp: "stamp", note: "pen", download: "download",
  };
  return label === "click_email" ? "mail" : verbs[label.split("_")[0]] ?? "link";
}

const SECTION_ICONS: Record<string, IconName> = { work: "briefcase", achievements: "award", journey: "route", contact: "postcard", guestbook: "stamp" };
export function iconFor(dim: Dim, value: string): IconName {
  switch (dim) {
    case "action": return actionIcon(value);
    case "section": return SECTION_ICONS[value] ?? "eye";
    case "page": return value === "/" ? "home" : value.startsWith("/projects/") ? "folder" : "page";
    case "device": return /phone/i.test(value) ? "phone" : /tablet|ipad/i.test(value) ? "tablet" : "computer";
    case "country": case "city": return "pin";
    case "source": return value ? "link" : "enter";
    case "did": return "copy";
    case "when": case "slot": return "half";
    case "project": return "folder";
    default: return "globe";
  }
}
export const stepIcon = ([, kind, value]: Step) => iconFor(kind === "view" ? "page" : kind === "section" ? "section" : "action", value ?? "");
