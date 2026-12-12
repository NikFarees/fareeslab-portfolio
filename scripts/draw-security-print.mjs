// Draws the passport's security-print patterns (guilloche) as static SVG files
// in public/image/traveler/. Run once after changing a pattern:
//   node scripts/draw-security-print.mjs
import { writeFileSync } from "node:fs";

const OUT = new URL("../public/image/traveler/", import.meta.url);

/** One hypotrochoid ring: the curve a spirograph pen draws. */
function rosette(cx, cy, R, r, d, rot, steps) {
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const turns = r / gcd(R, r);
  let p = "";
  for (let i = 0; i <= steps * turns; i++) {
    const t = (i / steps) * Math.PI * 2;
    const x = (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t);
    const y = (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t);
    const xr = x * Math.cos(rot) - y * Math.sin(rot);
    const yr = x * Math.sin(rot) + y * Math.cos(rot);
    p += (i ? "L" : "M") + (cx + xr).toFixed(1) + " " + (cy + yr).toFixed(1);
  }
  return p;
}

// Page background: five rings plus sixteen waves along the bottom.
{
  const W = 460, H = 630;
  let paths = "";
  for (let i = 0; i < 5; i++) paths += `<path d="${rosette(W / 2, H * 0.42, 150, 50, 46 + i * 9, i * 0.13, 160)}"/>`;
  for (let k = 0; k < 16; k++) {
    let p = "";
    for (let x = 0; x <= W; x += 6) {
      const y = H * 0.82 + Math.sin(x / 42 + k * 0.4) * 26 * Math.sin(x / 230 + k * 0.22) + (k - 8) * 5;
      p += (x ? "L" : "M") + x + " " + y.toFixed(1);
    }
    paths += `<path d="${p}"/>`;
  }
  writeFileSync(new URL("guilloche.svg", OUT),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><g fill="none" stroke="#B97A83" stroke-opacity=".22" stroke-width=".6">${paths}</g></svg>`);
}

// Cover emblem rings (the "NF" seal in the middle is drawn in the page itself).
{
  let paths = "";
  for (let i = 0; i < 4; i++) paths += `<path d="${rosette(120, 120, 96, 36, 40 + i * 8, i * 0.2, 180)}"/>`;
  writeFileSync(new URL("emblem-rings.svg", OUT),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><g fill="none" stroke="#C9A961" stroke-width=".9" opacity=".95">${paths}<circle cx="120" cy="120" r="112" stroke-width="1.6"/><circle cx="120" cy="120" r="106" stroke-width=".7"/></g></svg>`);
}

// Behind the photo on the details page.
{
  let paths = "";
  for (let i = 0; i < 3; i++) paths += `<path d="${rosette(64, 82, 60, 24, 26 + i * 6, i * 0.3, 120)}"/>`;
  writeFileSync(new URL("photo-rosette.svg", OUT),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 164"><g fill="none" stroke="#B97A83" stroke-width=".6">${paths}</g></svg>`);
}
console.log("Wrote guilloche.svg, emblem-rings.svg, photo-rosette.svg");
