import type { CSSProperties } from "react";

export type StampSpec = {
  shape: "circle" | "rect" | "oval";
  top: string;
  mid: string;
  bot?: string;
  /** Rotation in degrees. */
  rot: number;
  ink?: "" | "dark" | "gold";
  /** Seconds to wait before the stamp lands. */
  delay?: number;
  /** Width of a rect stamp. */
  w?: number;
};

type Props = StampSpec & {
  /** Unique id, used for the curved-text paths inside the SVG. */
  uid: string;
  /** Has the page been seen? The stamp "thuds" down the first time. */
  landed: boolean;
  className?: string;
  style?: CSSProperties;
};

/** A rubber stamp drawn in SVG, roughened by the shared `#ink` filter. */
export default function Stamp({ uid, landed, className = "", style, ...s }: Props) {
  const vars = { "--r": `${s.rot}deg`, "--d": `${s.delay ?? 0}s`, ...style } as CSSProperties;
  return (
    <div className={`stamp ${s.ink ? `ink-${s.ink}` : ""} ${landed ? "in" : ""} ${className}`} style={vars} aria-hidden="true">
      <StampArt uid={uid} {...s} />
    </div>
  );
}

function StampArt({ uid, shape, top, mid, bot = "", w = 210 }: StampSpec & { uid: string }) {
  if (shape === "circle") {
    const big = mid.length <= 4;
    return (
      <svg width="160" height="160" viewBox="0 0 160 160" filter="url(#ink)">
        <defs>
          <path id={`${uid}t`} d="M 26 80 A 54 54 0 0 1 134 80" />
          <path id={`${uid}b`} d="M 22 80 A 58 58 0 0 0 138 80" />
        </defs>
        <circle cx="80" cy="80" r="70" fill="none" stroke="currentColor" strokeWidth="3.5" />
        <circle cx="80" cy="80" r="57" fill="none" stroke="currentColor" strokeWidth="1.3" />
        <text fontSize="12.5" letterSpacing="2.4">
          <textPath href={`#${uid}t`} startOffset="50%" textAnchor="middle">{top}</textPath>
        </text>
        <text fontSize="12.5" letterSpacing="2.4">
          <textPath href={`#${uid}b`} startOffset="50%" textAnchor="middle">{bot}</textPath>
        </text>
        <text x="80" y={big ? 92 : 88} textAnchor="middle" fontSize={big ? 32 : 22}>{mid}</text>
      </svg>
    );
  }
  if (shape === "oval") {
    return (
      <svg width="220" height="120" viewBox="0 0 220 120" filter="url(#ink)">
        <ellipse cx="110" cy="60" rx="104" ry="54" fill="none" stroke="currentColor" strokeWidth="3.5" />
        <ellipse cx="110" cy="60" rx="94" ry="45" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <text x="110" y="48" textAnchor="middle" fontSize="13" letterSpacing="2.2">{top}</text>
        <text x="110" y="76" textAnchor="middle" fontSize="24">{mid}</text>
        {bot && <text x="110" y="93" textAnchor="middle" fontSize="11" letterSpacing="2">{bot}</text>}
      </svg>
    );
  }
  return (
    <svg width={w} height="104" viewBox={`0 0 ${w} 104`} filter="url(#ink)">
      <rect x="3" y="3" width={w - 6} height="98" rx="6" fill="none" stroke="currentColor" strokeWidth="3.5" />
      <rect x="11" y="11" width={w - 22} height="82" rx="3" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <text x={w / 2} y="34" textAnchor="middle" fontSize="12" letterSpacing="2.2">{top}</text>
      <text x={w / 2} y="64" textAnchor="middle" fontSize={mid.length > 11 ? 20 : 27}>{mid}</text>
      <text x={w / 2} y="84" textAnchor="middle" fontSize="11" letterSpacing="2">{bot}</text>
    </svg>
  );
}
