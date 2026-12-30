/** Names the bot behind a request from what it calls itself and what it asks for. */

export const BOT_KINDS = {
  search: "Search engines",
  ai: "AI",
  preview: "Link previews",
  seo: "SEO tools",
  monitor: "Monitoring",
  script: "Scripts",
  scanner: "Looking for weak spots",
  other: "Other bots",
} as const;
export type BotKind = keyof typeof BOT_KINDS;

// First match wins, so specific names come before general ones.
const KNOWN: [RegExp, string, BotKind][] = [
  [/GPTBot/i, "GPTBot (OpenAI)", "ai"],
  [/OAI-SearchBot/i, "OAI-SearchBot (OpenAI)", "ai"],
  [/ChatGPT-User/i, "ChatGPT", "ai"],
  [/ClaudeBot|Claude-User|Claude-SearchBot|anthropic-ai/i, "Claude (Anthropic)", "ai"],
  [/Perplexity/i, "Perplexity", "ai"],
  [/CCBot/i, "Common Crawl", "ai"],
  [/Bytespider/i, "Bytespider (ByteDance)", "ai"],
  [/meta-external/i, "Meta AI", "ai"],
  [/Amazonbot/i, "Amazonbot", "ai"],
  [/Googlebot|Google-InspectionTool|GoogleOther|Storebot-Google/i, "Google", "search"],
  [/bingbot|BingPreview/i, "Bing", "search"],
  [/DuckDuckBot/i, "DuckDuckGo", "search"],
  [/YandexBot/i, "Yandex", "search"],
  [/Baiduspider/i, "Baidu", "search"],
  [/Applebot/i, "Apple", "search"],
  [/facebookexternalhit|Facebot/i, "Facebook", "preview"],
  [/^WhatsApp/i, "WhatsApp", "preview"],
  [/LinkedInBot/i, "LinkedIn", "preview"],
  [/Twitterbot/i, "X (Twitter)", "preview"],
  [/TelegramBot/i, "Telegram", "preview"],
  [/Slackbot|Slack-ImgProxy/i, "Slack", "preview"],
  [/Discordbot/i, "Discord", "preview"],
  [/AhrefsBot|AhrefsSiteAudit/i, "Ahrefs", "seo"],
  [/SemrushBot/i, "Semrush", "seo"],
  [/MJ12bot/i, "Majestic", "seo"],
  [/DotBot/i, "Moz", "seo"],
  [/UptimeRobot|Pingdom|StatusCake|Better Uptime/i, "Uptime checker", "monitor"],
  [/vercel/i, "Vercel", "monitor"],
  [/Lighthouse|PageSpeed/i, "Lighthouse", "monitor"],
  [/HeadlessChrome|Puppeteer|Playwright|PhantomJS/i, "Headless browser", "script"],
  [/^curl|^wget/i, "curl or wget", "script"],
  [/python|aiohttp|scrapy|httpx/i, "Python script", "script"],
  [/Go-http-client/i, "Go script", "script"],
  [/axios|node-fetch|undici|^node/i, "Node script", "script"],
  [/okhttp|Java\/|Apache-HttpClient|libwww|Ruby|PHP/i, "Other script", "script"],
  [/bot\b|crawl|spider|slurp|scan/i, "Other bot", "other"],
];

/** Addresses this site has never had, asked for by tools hunting for a way in. */
const PROBE = /\.(php\d?|aspx?|jsp|cgi|env|git|sql|bak|ini|ya?ml|zip|tar|gz|log)(\/|\.|$)|\/(wp-|wordpress|phpmyadmin|xmlrpc|cgi-bin|vendor\/|\.aws|\.ssh|\.vscode|\.svn|actuator|admin|administrator|login|config)/i;

export function botFrom(ua: string, path: string): { name: string; kind: BotKind } | null {
  const known = KNOWN.find(([re]) => re.test(ua));
  if (PROBE.test(path)) return { name: known?.[1] ?? "Unnamed scanner", kind: "scanner" };
  if (known) return { name: known[1], kind: known[2] };
  return ua.trim() ? null : { name: "No name given", kind: "other" };
}
