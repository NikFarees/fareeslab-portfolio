/** The five screens of the phone layout, and the page anchor each one maps to. */
export const APP_TABS = [
  { key: "home", label: "Home", hash: "top" },
  { key: "work", label: "Work", hash: "work" },
  { key: "awards", label: "Awards", hash: "achievements" },
  { key: "journey", label: "Journey", hash: "journey" },
  { key: "contact", label: "Contact", hash: "contact" },
] as const;

export type AppTab = (typeof APP_TABS)[number]["key"];

export const APP_QUERY = "(max-width: 760px)";

/**
 * Runs before the page paints, so a phone never sees the long page flash first.
 * Marks <html> with data-app and the open tab (from the URL hash, else Home).
 */
export const APP_BOOT_SCRIPT = `(function(){try{var m=matchMedia(${JSON.stringify(APP_QUERY)});if(!m.matches)return;var d=document.documentElement;var map=${JSON.stringify(
  Object.fromEntries(APP_TABS.map((t) => [t.hash, t.key])),
)};d.setAttribute("data-app","");d.setAttribute("data-tab",map[location.hash.slice(1)]||"home");}catch(e){}})();`;
