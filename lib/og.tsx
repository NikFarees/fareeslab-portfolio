import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { NF_PATH } from "@/components/traveler/nfPath";

/** Colours, fonts and parts for the boarding pass link previews. */
export const ogColors = {
  paper: "#F6EEDD",
  ink: "#2A0E15",
  inkSoft: "#6E5552",
  wine: "#7E1F33",
  oxblood: "#561020",
  gold: "#E3C67F",
  punch: "#21080E",
} as const;

export const ogSize = { width: 1200, height: 630 };

const font = (file: string) => readFile(join(process.cwd(), "lib/fonts", file));

/** Gloock and Hanken Grotesk (both SIL OFL), the site's display and body faces. */
export async function ogFonts() {
  const [gloock, medium, bold] = await Promise.all([
    font("Gloock-Regular.ttf"),
    font("HankenGrotesk-Medium.ttf"),
    font("HankenGrotesk-Bold.ttf"),
  ]);
  return [
    { name: "Gloock", data: gloock, weight: 400 as const, style: "normal" as const },
    { name: "Hanken", data: medium, weight: 500 as const, style: "normal" as const },
    { name: "Hanken", data: bold, weight: 700 as const, style: "normal" as const },
  ];
}

/** Two gold rings around the NF monogram, as on the passport cover. */
export function OgSeal({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="-80 -80 160 160">
      <circle r="74" fill="none" stroke={ogColors.gold} strokeWidth="2.4" />
      <circle r="66" fill="none" stroke={ogColors.gold} strokeWidth="1.1" />
      <path d={NF_PATH} fill={ogColors.gold} />
    </svg>
  );
}

/** Decorative barcode: the same bar pattern repeated every 34px. */
export function OgBarcode({ width, height }: { width: number; height: number }) {
  let d = "";
  for (let x = 0; x < width; x += 34) {
    for (const [offset, w] of [[0, 5], [10, 3], [21, 8]]) {
      if (x + offset + w <= width) d += `M${x + offset} 0h${w}v${height}h-${w}z`;
    }
  }
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <path d={d} fill={ogColors.ink} />
    </svg>
  );
}
