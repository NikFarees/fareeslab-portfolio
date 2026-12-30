import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import { Gloock, Hanken_Grotesk, IBM_Plex_Mono, Kalam, Special_Elite } from "next/font/google";
import Analytics from "@/components/Analytics";
import { site } from "@/data/site";

// Display serif, body sans, handwriting, typewriter, and a mono face for the passport's code line.
const gloock = Gloock({ subsets: ["latin"], weight: "400", variable: "--font-gloock", display: "swap" });
const hanken = Hanken_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600", "800"], style: ["normal", "italic"], variable: "--font-hanken", display: "swap" });
const kalam = Kalam({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-kalam", display: "swap" });
const elite = Special_Elite({ subsets: ["latin"], weight: "400", variable: "--font-elite", display: "swap" });
const plex = IBM_Plex_Mono({ subsets: ["latin"], weight: "500", variable: "--font-plex", display: "swap" });

const description =
  "Software engineer in Kuala Lumpur. Fifteen projects in a passport, awards in a scrapbook and my career in a field journal.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name}, software engineer`,
    template: `%s — ${site.name}`,
  },
  description,
  keywords: [
    "Nik Farees",
    "Software Engineer",
    "Laravel",
    "Next.js",
    "Docker",
    "Laravel Developer Malaysia",
    "AI Agents",
    "MCP",
    "Full Stack",
  ],
  authors: [{ name: site.name }],
  creator: site.name,
  openGraph: {
    type: "website",
    url: site.url,
    title: `${site.name}, software engineer`,
    description,
    siteName: site.name,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name}, software engineer`,
    description,
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html suppressHydrationWarning
      lang="en"
      className={`${gloock.variable} ${hanken.variable} ${kalam.variable} ${elite.variable} ${plex.variable} ${GeistMono.variable}`}
    >
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
