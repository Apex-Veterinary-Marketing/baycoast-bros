// GitHub Pages without a custom domain: a project site is served under /<repo>/, but the site's
// links are root-relative ("/contact/", "/images/uploads/…"). After a normal `astro build`, this
// prefixes every root-relative URL in the built HTML, CSS and the site's own scripts with the base
// path, so the github.io copy works exactly like the real domain. Once a custom domain is attached
// in Settings → Pages, the site is served at the root and deploy-pages.yml skips this step.
//
//   node scripts/pages-base-path.mjs /baycoast-bros [dist]
import fs from "node:fs";
import path from "node:path";

const base = (process.argv[2] || "").replace(/\/$/, "");
const dist = process.argv[3] || "dist";
if (!base.startsWith("/")) {
  console.error("usage: node scripts/pages-base-path.mjs /<repo-name> [dist]");
  process.exit(1);
}

// "/x" → "/base/x"; leaves "//cdn", "#hash", absolute and already-prefixed URLs alone.
const fix = (url) => (url.startsWith("/") && !url.startsWith("//") && !url.startsWith(base + "/") && url !== base ? base + url : url);
const fixList = (v) => v.split(",").map((part) => part.replace(/^(\s*)(\S+)/, (m, s, u) => s + fix(u))).join(",");

const rewriteCss = (css) => css.replace(/url\((["']?)(\/[^)"']*)\1\)/g, (_, q, u) => `url(${q}${fix(u)}${q})`);

const rewriteHtml = (html) =>
  rewriteCss(
    html
      // data-bcb-src: the gallery's deferred images (bcb-gallery-defer.js copies them into src).
      .replace(/\b(href|src|action|poster|data-src|data-href|data-bcb-src)=(["'])(\/[^"']*)\2/g, (_, a, q, u) => `${a}=${q}${fix(u)}${q}`)
      .replace(/\b(srcset|imagesrcset|data-bcb-srcset)=(["'])([^"']*)\2/g, (_, a, q, v) => `${a}=${q}${fixList(v)}${q}`)
      .replace(/(http-equiv="refresh"\s+content="\d+;\s*url=)(\/[^"]*)/gi, (_, a, u) => a + fix(u)),
  );

// The site's own scripts: page links written as string literals ('/contact/'), e.g. the service quiz.
const rewriteJs = (js) => js.replace(/(["'])(\/[a-z0-9][a-z0-9\-\/]*\/)\1/g, (_, q, u) => `${q}${fix(u)}${q}`);

let files = 0;
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    const edit = (fn) => { fs.writeFileSync(p, fn(fs.readFileSync(p, "utf8"))); files++; };
    if (entry.isDirectory()) walk(p);
    else if (/\.html?$/.test(entry.name)) edit(rewriteHtml);
    else if (/\.css$/.test(entry.name)) edit(rewriteCss);
    else if (/^bcb-.*\.js$/.test(entry.name)) edit(rewriteJs);
  }
};
walk(dist);
// Pages has no _redirects support; the meta-refresh pages (astro.config.mjs) cover old URLs.
fs.rmSync(path.join(dist, "_redirects"), { force: true });
// Serve files as-is (no Jekyll processing of _astro/).
fs.writeFileSync(path.join(dist, ".nojekyll"), "");
console.log(`pages-base-path: prefixed root-relative URLs with ${base} in ${files} files`);
