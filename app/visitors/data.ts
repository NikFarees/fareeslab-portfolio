import { BOT_KINDS, type BotKind } from "@/lib/bots";

/** [seconds since the visit began, what happened, page or name] */
export type Step = [number, "view" | "section" | "click", string | null];
export type Visit = {
  id: string; at: string; country: string | null; city: string | null;
  device: string | null; browser: string | null; ref: string | null; steps: Step[];
};
export type VisitData = { total: number; before: number; began: string | null; visits: Visit[] };
export type BotRow = { day: string; name: string; kind: BotKind; path: string; country: string; n: number; last: string };
export type BotData = { total: number; rows: BotRow[] };

export type Outcome = "started" | "ok" | "denied" | "blocked" | "forged" | "failed";
export type Login = { at: string; outcome: Outcome; who: string; account: string | null; country: string | null; city: string | null; device: string | null };
export type LoginData = { counts: Partial<Record<Outcome, number>>; latest: Login[] };

export const TZ = "Asia/Kuala_Lumpur";
export type Dim = "when" | "slot" | "project" | "source" | "country" | "city" | "device" | "browser" | "page" | "section" | "action" | "did";
export type Filter = { dim: Dim; value: string };

const SECTIONS: Record<string, string> = { work: "Work", achievements: "Achievements", journey: "Experience", contact: "Contact", guestbook: "Guestbook" };
const SOURCES: [RegExp, string][] = [
  [/(^|\.)(linkedin\.com|lnkd\.in)$/, "LinkedIn"], [/(^|\.)google\./, "Google"], [/(^|\.)github\.com$/, "GitHub"], [/(^|\.)bing\.com$/, "Bing"],
  [/(^|\.)(facebook\.com|fb\.me)$/, "Facebook"], [/(^|\.)instagram\.com$/, "Instagram"], [/(^|\.)(t\.co|x\.com|twitter\.com)$/, "X (Twitter)"],
  [/(^|\.)(chatgpt\.com|openai\.com)$/, "ChatGPT"], [/(^|\.)claude\.ai$/, "Claude"], [/(^|\.)(whatsapp\.com|wa\.me)$/, "WhatsApp"], [/(^|\.)threads\.(net|com)$/, "Threads"],
];
const sourceOf = (ref: string | null) => (ref ? SOURCES.find(([re]) => re.test(ref))?.[1] ?? ref : "");

const regions = new Intl.DisplayNames(["en"], { type: "region" });
export const countryName = (c: string) => { try { return regions.of(c) ?? c; } catch { return c; } };

const hourOf = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: TZ });
const dayOf = new Intl.DateTimeFormat("en-CA", { timeZone: TZ });
export const dayKey = (iso: string | number | Date) => dayOf.format(new Date(iso));
export const hourKey = (iso: string) => hourOf.format(new Date(iso));
export const shortDay = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
export const longDay = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
export const clock = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: TZ });
const hourName = (h: string) => `${Number(h) % 12 || 12}${Number(h) < 12 ? "am" : "pm"}`;
export const whenName = (key: string) => (key.length === 2 ? hourName(key) : shortDay(key));

/** Copying the email, pressing "Email me", or opening any link counts as reaching out. */
const REACH = /^(copy_|button_|click_)/;

/** What a visitor did, one entry each time. Pictures of the same thing share a key and keep their own label. */
export function actionsOf(v: Visit): { key: string; label: string; at: number }[] {
  return v.steps.flatMap(([at, kind, value]) => {
    const label = kind === "click" ? value : kind === "view" && value?.startsWith("/projects/") ? `open_${value.slice(10)}` : null;
    return label ? [{ key: label.replace(/^((?:image|zoom|photo)_.+)_\d+$/, "$1"), label, at }] : [];
  });
}

export type Action = { key: string; times: number; visits: { v: Visit; times: number; at: number }[]; parts: [string, number][] };
export function actionsFrom(visits: Visit[]): Map<string, Action> {
  const out = new Map<string, Action>();
  const parts = new Map<string, Map<string, number>>();
  visits.forEach((v) => actionsOf(v).forEach(({ key, label, at }) => {
    const a = out.get(key) ?? { key, times: 0, visits: [], parts: [] };
    a.times++;
    const mine = a.visits.find((x) => x.v === v);
    if (mine) mine.times++; else a.visits.push({ v, times: 1, at });
    out.set(key, a);
    const p = parts.get(key) ?? new Map<string, number>();
    parts.set(key, p.set(label, (p.get(label) ?? 0) + 1));
  }));
  out.forEach((a) => { a.parts = Array.from(parts.get(a.key)!).sort((x, y) => y[1] - x[1]); });
  return out;
}

/** The Actions view, in this order. The listed keys always show, so a zero is an answer too. */
export const ACTION_GROUPS: { title: string; test: RegExp; always: string[] }[] = [
  { title: "Getting in touch", test: /^(copy_email|button_email|click_email|click_phone|turn_postcard|click_linkedin\.com\/in\/|click_github\.com\/[^/]+$)/,
    always: ["copy_email", "button_email", "click_email", "click_linkedin.com/in/nikfarees", "click_github.com/NikFarees"] },
  { title: "Downloads", test: /^download_/, always: ["download_Nik-Farees-Resume.pdf", "download_Nik-Farees-CV.pdf"] },
  { title: "Projects", test: /^(open|passport|image|zoom)_/, always: [] },
  { title: "Awards and certificates", test: /^(photo_|move_scrap|click_photo )/, always: [] },
  { title: "Experience", test: /^stop_/, always: [] },
  { title: "Guestbook", test: /^(stamp|note)$/, always: ["stamp", "note"] },
  { title: "Other links", test: /./, always: [] },
];

export const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
/** Weekday and three-hour block, such as "1-4" for Tuesday noon to 3pm. */
const slotOf = (iso: string) => `${(new Date(`${dayKey(iso)}T00:00:00Z`).getUTCDay() + 6) % 7}-${Math.floor(Number(hourKey(iso)) / 3)}`;

const PROJECT = /^(passport|open|image|zoom)_(.+)$/;
export type Project = { slug: string; turned: number; opened: number; pictures: number; total: number };
export function projectsFrom(visits: Visit[]): Project[] {
  const out = new Map<string, Project>();
  visits.forEach((v) => actionsOf(v).forEach(({ key }) => {
    const [, verb, slug] = PROJECT.exec(key) ?? [];
    if (!slug) return;
    const p = out.get(slug) ?? { slug, turned: 0, opened: 0, pictures: 0, total: 0 };
    p[verb === "passport" ? "turned" : verb === "open" ? "opened" : "pictures"]++;
    p.total++;
    out.set(slug, p);
  }));
  return Array.from(out.values()).sort((a, b) => b.total - a.total);
}

/** What is true of a visit along one dimension. Every list, filter and bar on the page is built from this. */
export function facts(v: Visit, dim: Dim, hourly: boolean): string[] {
  const steps = (kind: Step[1], keep: (s: string) => boolean = () => true) =>
    Array.from(new Set(v.steps.filter((s) => s[1] === kind && s[2] && keep(s[2])).map((s) => s[2]!)));
  switch (dim) {
    case "when": return [hourly ? hourKey(v.at) : dayKey(v.at)];
    case "slot": return [slotOf(v.at)];
    case "project": return Array.from(new Set(actionsOf(v).flatMap((a) => PROJECT.exec(a.key)?.[2] ?? [])));
    case "source": return [sourceOf(v.ref)];
    case "country": return [v.country ?? ""];
    case "city": return v.city ? [v.city] : [];
    case "device": return [v.device ?? ""];
    case "browser": return [v.browser ?? ""];
    case "page": return steps("view");
    case "section": return steps("section");
    case "action": return Array.from(new Set(actionsOf(v).map((a) => a.key)));
    case "did": return actionsOf(v).some((a) => REACH.test(a.key)) ? ["reach"] : [];
  }
}
export const matches = (v: Visit, filters: Filter[], hourly: boolean) => filters.every((f) => facts(v, f.dim, hourly).includes(f.value));

export function tally(visits: Visit[], dim: Dim, hourly: boolean): [string, number][] {
  const n = new Map<string, number>();
  visits.forEach((v) => facts(v, dim, hourly).forEach((f) => n.set(f, (n.get(f) ?? 0) + 1)));
  return Array.from(n).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

export type Titles = Record<string, string>;
export function nameOf(dim: Dim, value: string, titles: Titles): string {
  switch (dim) {
    case "when": return whenName(value);
    case "slot": { const [d, b] = value.split("-").map(Number); return `${WEEKDAYS[d]}, ${hourName(String(b * 3))} to ${hourName(String((b * 3 + 3) % 24))}`; }
    case "project": return titles[value] ?? value;
    case "device": return value === "Desktop" ? "Computer" : value || "Unknown";
    case "source": return value || "Direct or unknown";
    case "country": return value ? countryName(value) : "Unknown";
    case "page": return value === "/" ? "Home" : titles[value.replace(/^\/projects\//, "")] ?? value;
    case "section": return SECTIONS[value] ?? value;
    case "did": return "Reached out";
    case "action": return actionName(value, titles);
    default: return value || "Unknown";
  }
}

/** A tracked label in words. Works for a whole set of pictures or for one of them. */
export function actionName(label: string, titles: Titles): string {
  const [, verb, rest] = /^([a-z]+)_(.*)$/.exec(label) ?? [, label, ""];
  const pic = /^(.+)_(\d+)$/.exec(rest!);
  const thing = pic ? pic[1] : rest!;
  const nth = pic ? ` ${pic[2]}` : "s";
  switch (verb) {
    case "copy": return "Copied your email";
    case "button": return "Pressed \"Email me\"";
    case "open": return `Opened ${titles[rest!] ?? rest}`;
    case "passport": return `Turned to ${titles[rest!] ?? rest}`;
    case "image": return `${titles[thing] ?? thing}, picture${nth}`;
    case "zoom": return `Enlarged ${titles[thing] ?? thing}${pic ? `, picture${nth}` : ""}`;
    case "photo": return `${titles[`proof:${thing}`] ?? thing}, photo${nth}`;
    case "stop": return `Read ${rest}`;
    case "move": return "Moved something in the scrapbook";
    case "turn": return "Turned the postcard over";
    case "stamp": return "Pressed a guestbook stamp";
    case "note": return "Wrote a guestbook note";
    case "download": return /resume/i.test(rest!) ? "Downloaded your resume" : /cv/i.test(rest!) ? "Downloaded your full CV" : `Downloaded ${rest}`;
    case "click":
      if (rest === "email") return "Clicked your email address";
      if (rest === "phone") return "Clicked your phone number";
      if (/^linkedin\.com\/in\//.test(rest!)) return "Opened your LinkedIn";
      if (/^github\.com\/[^/]+$/.test(rest!)) return "Opened your GitHub";
      if (rest!.startsWith("photo ")) return `Opened ${rest!.slice(6)} full size`;
      return `Opened ${rest}`;
    default: return label;
  }
}

export function stepText([, kind, value]: Step, titles: Titles): string {
  const v = value ?? "";
  if (kind === "view") return `Opened ${nameOf("page", v, titles)}`;
  if (kind === "section") return `Read ${nameOf("section", v, titles)}`;
  const name = actionName(v, titles);
  return /^(image|photo)_/.test(v) ? `Looked at ${name}` : name;
}

export const placeOf = (v: { city: string | null; country: string | null }) => [v.city, v.country && countryName(v.country)].filter((x, i, a) => x && a.indexOf(x) === i).join(", ") || "Unknown place";

/** The last thing we saw them do, so a visit lasted at least this long. */
export function stayed(v: Visit) {
  const s = v.steps[v.steps.length - 1]?.[0] ?? 0;
  return s < 5 ? "a quick look" : s < 60 ? `${s} seconds` : s < 3600 ? `${Math.round(s / 60)} min` : "over an hour";
}

export function ago(iso: string, now: number) {
  const min = Math.floor((now - new Date(iso).getTime()) / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  if (dayKey(iso) === dayKey(now)) return clock(iso);
  return `${shortDay(dayKey(iso))}, ${clock(iso)}`;
}

export type Bot = { key: string; name: string; kind: BotKind; n: number; last: string; paths: [string, number][]; days: [string, number][]; places: [string, number][] };
export function sum(list: BotRow[], of: "path" | "day" | "name" | "country"): [string, number][] {
  const m = new Map<string, number>();
  list.forEach((r) => m.set(r[of], (m.get(r[of]) ?? 0) + r.n));
  return Array.from(m).sort((a, b) => b[1] - a[1]);
}
export function botsFrom(rows: BotRow[]): Bot[] {
  const by = new Map<string, BotRow[]>();
  rows.forEach((r) => { const k = `${r.kind}|${r.name}`; by.set(k, [...(by.get(k) ?? []), r]); });
  return Array.from(by, ([key, list]) => ({
    key, name: list[0].name, kind: list[0].kind, n: list.reduce((a, r) => a + r.n, 0),
    last: list.reduce((a, r) => (r.last > a ? r.last : a), ""),
    paths: sum(list, "path"), places: sum(list, "country"), days: sum(list, "day").sort((a, b) => (a[0] < b[0] ? 1 : -1)),
  })).sort((a, b) => b.n - a.n);
}

/** What a scanner was after, from the address it asked for. First match wins. */
const TARGETS: [string, string, RegExp][] = [
  ["WordPress logins", "They try the sign-in page of WordPress, the most common site builder. Your site doesn't use it.", /wp-|wordpress|xmlrpc/i],
  ["Admin and login pages", "They look for a control panel to guess passwords on.", /admin|login|phpmyadmin|actuator/i],
  ["Source code", "They look for a code folder uploaded by mistake.", /\.(git|svn|vscode)/i],
  ["Passwords and keys", "They look for settings files that hold passwords.", /\.env|config|\.aws|\.ssh|\.ini|\.ya?ml/i],
  ["Backups and databases", "They look for a copy of the site or its data left behind.", /\.(sql|bak|zip|tar|gz|log)/i],
  ["Old server scripts", "They try known holes in older kinds of websites.", /./],
];
export type Target = { name: string; about: string; n: number; last: string; paths: [string, number][]; bots: [string, number][]; places: [string, number][] };
export function targetsFrom(rows: BotRow[]): Target[] {
  const scans = rows.filter((r) => r.kind === "scanner");
  return TARGETS.map(([name, about], i) => {
    const list = scans.filter((r) => TARGETS.findIndex(([, , re]) => re.test(r.path)) === i);
    return { name, about, n: list.reduce((a, r) => a + r.n, 0), last: list.reduce((a, r) => (r.last > a ? r.last : a), ""), paths: sum(list, "path"), bots: sum(list, "name"), places: sum(list, "country") };
  }).filter((t) => t.n).sort((a, b) => b.n - a.n);
}

export const OUTCOMES: [Outcome, string, string][] = [
  ["denied", "Wrong GitHub account", "They signed in to GitHub, but not as you, so they were turned away."],
  ["blocked", "Stopped for trying too often", "More than 10 tries in an hour from one address. They have to wait."],
  ["forged", "Faked or expired sign-in", "Somebody opened the return address without starting a sign-in here. A sign-in left open for over 10 minutes also lands here."],
  ["failed", "Didn't finish", "GitHub didn't confirm who it was, or they pressed cancel."],
  ["started", "Pressed the sign-in button", "Everybody who went from this page to GitHub, you included."],
  ["ok", "Signed in", "Only your GitHub account can do this."],
];
export const KIND_ORDER = Object.keys(BOT_KINDS) as BotKind[];
