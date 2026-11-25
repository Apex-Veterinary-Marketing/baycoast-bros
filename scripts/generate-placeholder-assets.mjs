#!/usr/bin/env node
/**
 * One-off generator for the placeholder favicon, Open Graph image and the
 * banner/thumbnail placeholders in src/assets. Run: `node scripts/generate-placeholder-assets.mjs --force`
 * (not part of `verify` — these are checked-in files, not build output;
 * re-run only if you want to regenerate them from scratch).
 *
 * Deliberately generic — a flat gray "image" mark, no brand color, no text (SVG
 * text rendering isn't reliably font-independent across machines). These
 * MUST be replaced with the real logo/social image before launch;
 * see the comments where they're referenced in SeoHead.astro.
 *
 * Uses `sharp` to rasterize hand-written SVG — no new dependency: sharp is
 * already a transitive dependency of `astro` itself (astro:assets' default
 * image service), which this project already relies on for <Image>.
 */
import sharp from "sharp";
import { writeFileSync } from "node:fs";

// Overwrites public/favicon.*, apple-touch-icon.png, og-default.png and the
// src/assets placeholders. In a real project those are real files, so this
// refuses to run without --force.
if (!process.argv.includes("--force")) {
  console.error("This overwrites public/favicon.png, favicon.ico, apple-touch-icon.png, og-default.png and src/assets/{banner,thumbnail}-generic.png.");
  console.error("Re-run with --force only in the template itself, never in a real project.");
  process.exit(1);
}

const GRAY = "#9CA3AF"; // neutral, not a brand color — never tokens.css's --main
const BG = "#F1F5F9";

/**
 * A flat "image" mark (rounded frame + sun + two mountains, simple shapes
 * only) of `markSize` units, centered on a `canvasWidth` x `canvasHeight`
 * canvas (defaults to a square the size of the mark, i.e. no padding — pass
 * an explicit canvas for a wide/OG crop).
 */
function markSvg({ markSize: m, canvasWidth = m, canvasHeight = m, fill, background }) {
  const ox = (canvasWidth - m) / 2;
  const oy = (canvasHeight - m) / 2;
  const sw = m * 0.07;
  const bg = background ? `<rect width="${canvasWidth}" height="${canvasHeight}" fill="${background}"/>` : "";
  const mark = `<g transform="translate(${ox}, ${oy})">` +
    `<rect x="${sw / 2 + m * 0.04}" y="${sw / 2 + m * 0.12}" width="${m * 0.92 - sw}" height="${m * 0.76 - sw}" rx="${m * 0.08}" fill="none" stroke="${fill}" stroke-width="${sw}"/>` +
    `<circle cx="${m * 0.34}" cy="${m * 0.36}" r="${m * 0.08}" fill="${fill}"/>` +
    `<polygon points="${m * 0.14},${m * 0.78} ${m * 0.4},${m * 0.5} ${m * 0.58},${m * 0.78}" fill="${fill}"/>` +
    `<polygon points="${m * 0.42},${m * 0.78} ${m * 0.64},${m * 0.44} ${m * 0.86},${m * 0.78}" fill="${fill}"/>` +
    `</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${canvasWidth}" height="${canvasHeight}" viewBox="0 0 ${canvasWidth} ${canvasHeight}">${bg}${mark}</svg>`;
}

async function rasterize(svg, width, height, outPath) {
  await sharp(Buffer.from(svg)).resize(width, height).png().toFile(outPath);
}

// 1. PNG favicons. No favicon.svg on purpose: browsers prefer an SVG icon
// over PNGs, so a leftover placeholder SVG would silently mask a real PNG
// favicon. Real favicons are almost always PNG — PNG is the primary icon.
await rasterize(markSvg({ markSize: 64, fill: GRAY }), 32, 32, "public/favicon.png"); // 32x32, generic <link rel="icon">
await rasterize(markSvg({ markSize: 140, canvasWidth: 180, canvasHeight: 180, fill: GRAY, background: "#ffffff" }), 180, 180, "public/apple-touch-icon.png"); // iOS wants padding + an opaque background, not edge-to-edge

// 3. favicon.ico — a "PNG-compressed ICO": a valid ICONDIR container wrapping
// one PNG image directly (supported since Windows Vista; every browser that
// still asks for .ico specifically accepts this). Avoids needing a real ICO
// encoder for a single-size placeholder.
const icoPng = await sharp(Buffer.from(markSvg({ markSize: 64, fill: GRAY }))).resize(32, 32).png().toBuffer();
const icondir = Buffer.alloc(6);
icondir.writeUInt16LE(0, 0); // reserved
icondir.writeUInt16LE(1, 2); // type: icon
icondir.writeUInt16LE(1, 4); // 1 image
const entry = Buffer.alloc(16);
entry.writeUInt8(32, 0); // width (0-255; 32 fits)
entry.writeUInt8(32, 1); // height
entry.writeUInt8(0, 2); // no palette
entry.writeUInt8(0, 3); // reserved
entry.writeUInt16LE(1, 4); // color planes
entry.writeUInt16LE(32, 6); // bits per pixel
entry.writeUInt32LE(icoPng.length, 8); // image data size
entry.writeUInt32LE(6 + 16, 12); // offset of image data
writeFileSync("public/favicon.ico", Buffer.concat([icondir, entry, icoPng]));

// 4. Open Graph / Twitter default image, 1200x630 (the standard OG size) —
// the mark stays a modest size with real padding around it, not stretched
// or edge-bled to fill the wide canvas.
await rasterize(
  markSvg({ markSize: 380, canvasWidth: 1200, canvasHeight: 630, fill: GRAY, background: BG }),
  1200,
  630,
  "public/og-default.png"
);

// 5. Content placeholders used by Hero/PageHeaderBanner (banner) and
// FeatureSplit (thumbnail).
await rasterize(markSvg({ markSize: 300, canvasWidth: 1920, canvasHeight: 1080, fill: GRAY, background: BG }), 1920, 1080, "src/assets/banner-generic.png");
await rasterize(markSvg({ markSize: 160, canvasWidth: 800, canvasHeight: 450, fill: GRAY, background: BG }), 800, 450, "src/assets/thumbnail-generic.png");

console.log("Wrote: public/favicon.png, favicon.ico, apple-touch-icon.png, og-default.png, src/assets/banner-generic.png, thumbnail-generic.png");
