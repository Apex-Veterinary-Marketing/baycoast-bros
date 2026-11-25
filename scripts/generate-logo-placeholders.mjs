#!/usr/bin/env node
/**
 * Placeholder logo pair for site.logoWhite/logoColor (Header's crossfade —
 * see that component's own header comment). Run:
 *   node scripts/generate-logo-placeholders.mjs
 *
 * Unlike every other placeholder in this repo, these are pure SVG written
 * straight to public/ and rendered by the VIEWER'S OWN BROWSER via a plain
 * <img src>, not pre-rasterized by sharp — so, unlike the favicon/OG/content
 * placeholders (deliberately text-free: sharp's SVG rasterizer depends on
 * whatever fonts happen to be installed on the machine that runs the
 * generator, which isn't portable), a browser always has some default
 * sans-serif to fall back to, so a short wordmark here is safe and much
 * more obviously "this is a logo" than the bare mark alone.
 */
import { writeFileSync } from "node:fs";

// Simple placeholder mark: a rounded square with a circle cut-out look.
const mark = (fill) =>
  `<rect x="2" y="4" width="32" height="32" rx="8" fill="${fill}"/><circle cx="18" cy="20" r="7" fill="none" stroke="${fill === "#FFFFFF" ? "#9CA3AF" : "#FFFFFF"}" stroke-width="3"/>`;

function logoSvg(fill) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="40" viewBox="0 0 220 40">
  <g>${mark(fill)}</g>
  <text x="52" y="27" font-family="system-ui, sans-serif" font-size="19" font-weight="700" fill="${fill}">LOREM IPSUM</text>
</svg>
`;
}

writeFileSync("public/logo-color.svg", logoSvg("#6B7280")); // dark-gray text/mark, for the white (post-scroll) header state
writeFileSync("public/logo-white.svg", logoSvg("#FFFFFF")); // white text/mark, for the transparent (pre-scroll) header state

console.log("Wrote: public/logo-color.svg, public/logo-white.svg");
