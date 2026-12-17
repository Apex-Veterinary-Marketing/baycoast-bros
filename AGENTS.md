# AGENTS.md: read this before changing anything

This repo is the **Bay Coast Bros Exterior Solutions** website (baycoastbros.com): an exact replica of
their WordPress site (Kadence theme with a hand-built `kadence-child` theme), rebuilt on our Astro
framework, starting from the `astro-barebones` starter. It is **not a veterinary site**. Nothing from the
vet Skeleton belongs here: no vet copy, components or code names, and no fleet-wide Skeleton fixes.

`CLAUDE.md` points to this file.

## How the replica is built

Every page on the WordPress site was hand-coded HTML inside the post body, plus a `<style>` block scoped to
that page. That is kept one-to-one:

| What | Where |
|---|---|
| Page content (HTML, exactly as on WordPress) | `src/content/<collection>/<slug>.md`: frontmatter = SEO fields, body = raw HTML |
| That page's own CSS | `src/styles/replica/pages/<slug>.css`, inlined at the top of `<main>` |
| Theme CSS (Kadence + child theme + WP core + fonts), in original cascade order | `src/styles/replica/*.css`, imported by `BaseLayout.astro` |
| Header, footer, mobile drawer, scroll-to-top, sticky call bar | `src/components/replica/*.html` (raw), rendered by `SiteChrome.ts` |
| Page behaviours (reviews carousel, gallery, service quiz, quote form) | `public/js/*.js`, listed per page in frontmatter `scripts:` |
| Kadence menu/drawer JS | `public/js/kadence-navigation.min.js` + `kadence-config.js` (verbatim) |
| Images and videos | `public/images/uploads/<yyyy>/<mm>/…` (same paths as `wp-content/uploads`) |

**Entry bodies are rendered with `set:html={entry.body}`, never as Markdown.** So the body is plain
HTML: Markdown syntax does nothing there, and the HTML goes out exactly as written.

## Pages and URLs

Every page keeps its original WordPress URL (`/<slug>/`), so one route serves them all:
`src/pages/[...slug].astro`. The homepage is `src/pages/index.astro` (entry `pages/home`).
**Slugs must be unique across all collections** (the route throws if two collide).

| Collection | Entries | Notes |
|---|---|---|
| `services` | 32 | One page per service: 23 exterior (`*-in-land-o-lakes-fl`) + 9 window specialties. `category: exterior \| window` |
| `locations` | 5 | City hubs (Land O' Lakes, Lutz, Tampa, Carrollwood, Wesley Chapel) |
| `blog` | 10 | Guides and pricing articles, `publishedDate`. The 6 WordPress posts keep root URLs; the 4 December 2026 posts (`blog/blog/*.md`) live at `/blog/<slug>/`. `/blog/` lists them all (`src/pages/blog/index.astro`), linked from the Resources menu |
| `pages` | 8 | home, services hub (`exterior-service-in-land-o-lakes-fl`), areas-we-service, gallery, testimonials, contact, privacy-policy, sms-terms |
| `socialLinks` | 4 | Facebook, Instagram, TikTok, Google profile (schema `sameAs`) |

The 24 WordPress "service near <city>" pages were dropped (one page per service). `public/_redirects`
301s each one to its service page. Cloudflare Workers static assets read that file.

### Frontmatter (all page collections)

`name` (H1 / listing label) · `titleTag` (the full `<title>`, used as written) · `metaDescription` ·
`ogImage` (public path) · `showTitle` (Kadence title hero above the body; only the gallery) ·
`scripts` (from `bcb-reviews`, `bcb-gallery-carousel`, `bcb-gallery-defer`, `bcb-service-finder`,
`bcb-quote-form`). Blog adds `publishedDate`; services add `category`.

## Adding or editing a page

- **Edit copy:** change the HTML in the entry body. Keep the existing `bcb-*` classes so the page CSS
  still applies.
- **New service:** copy the closest existing service entry *and* its `src/styles/replica/pages/<slug>.css`,
  then rename both to the new slug. The page CSS is scoped by the section id (`#bcb-<name>-page`), so
  update that id in both files.
- **Menu / footer links:** edit `src/components/replica/header.html`, `mobile-drawer.html` (the
  mobile menu is a separate copy) and `footer.html`. The current-page highlight is added automatically.
- **Images:** put files under `public/images/uploads/…` and reference them by absolute path.

## Contact form

`/contact/` keeps the Fluent Forms markup and styling. `public/js/bcb-quote-form.js` replaces the plugin's
JS: conditional follow-up questions (same rules as the live form), required-field errors, and the submit.

Submissions go to **Gravity Forms form 1283** ("Bay Coast Bros Exterior Solutions - Free Quote Request") on
onboarding.apexveterinarymarketing.com, which emails baycoastbros@gmail.com. The form's `action` in
`src/content/pages/contact.md` is that form's public REST endpoint (`/wp-json/gf/v2/forms/1283/submissions`,
CORS-enabled), so the page keeps the replica look instead of an iframe. `bcb-quote-form.js` maps each field
name to its Gravity Forms field id (`GF_FIELDS`); field 13 records the page URL. **If you add, remove or
reorder fields in Gravity Forms, update that map**, and keep the conditional logic in both places in step.

`/how-did-we-do/` (reputation page, footer link "How'd We Do?") embeds **Gravity Forms form 1420** ("Bay Coast Bros
Exterior Solutions - How'd We Do?", from template 803, emails baycoastbros@gmail.com) in its thumbs-down stage.

## Rules

1. **Exact replica first.** Don't restyle, re-space or "improve" a page unless asked. Compare against the
   live site (section heights at 1366px, and a phone width) before saying a page matches.
2. **The replica CSS is the client's original CSS, kept verbatim**, so it is exempt from the token
   contract: `check:tokens` skips `src/styles/replica/`. Any *new* CSS outside that folder follows the
   token contract in `src/styles/tokens.css` (Tier 1 generated from navy `#0f2940` + blue `#1e5b86`).
   Don't write literal colors or durations in `.astro` files.
3. **One phone number.** Every `tel:` dials `+18134071210` (`check:links` fails on a second number).
   `site.phoneNumber` in `src/data/site.ts` is the source for anything new; build links with
   `phoneHref(site)`.
4. **Pages read content through `src/lib/data/*`**, never `astro:content` directly.
5. **No analytics or third-party tracking** was carried over (the live site's Google tag and the previous
   agency's lead-event script). Add tracking only when the user asks.
6. **Run `npm run verify` before you say you're done.** It must pass.

## Commands

```sh
npm run dev           # dev server (Astro picks a free port)
npm run build         # -> ./dist
npm run verify        # astro check + token contract + palette test + build + link/sitemap check
npm run check:links   # after a build: internal links/assets resolve, one tel: number, sitemap = indexable pages
```

## SEO

`src/data/site.ts` `url` (`https://baycoastbros.com`) is the only place the domain is set. Canonicals,
OG tags, robots.txt and sitemap.xml derive from it. A preview build with `SITE_URL=https://<host>` is
`noindex` and disallowed in robots.txt. Each page also keeps the JSON-LD the WordPress page carried in its
body (service schema). `BaseLayout` adds the site graph (WebSite + LocalBusiness + WebPage + breadcrumb).

## Deploy

The repo is **public** (GitHub Pages on the org's Free plan needs that; don't make it private).

**GitHub Pages** (`.github/workflows/deploy-pages.yml`, Settings → Pages → Source "GitHub Actions"):
every push to main builds, runs `check:links` and deploys. Without a custom domain it is a noindexed
preview at https://apex-veterinary-marketing.github.io/baycoast-bros/: `SITE_URL` is set to github.io and
`scripts/pages-base-path.mjs` prefixes every root-relative URL with `/baycoast-bros` (HTML, CSS, and the
page links inside `public/js/bcb-*.js`). When you write a new root-relative URL in a new attribute or
script, check that the script still catches it. Once the custom domain is added in Settings → Pages,
the same workflow builds production from `site.ts` `url` automatically.

Pages can't send real 301s, so `astro.config.mjs` also turns `public/_redirects` into meta-refresh pages
(Cloudflare still answers `_redirects` with 301s). Keep `public/_redirects` as the single list.

**Cloudflare Workers** (still connected): `wrangler.jsonc` `name` = `baycoast-bros`, static assets from
`./dist`, `_redirects` honoured. Workers Builds: build `npm run build`, deploy `npx wrangler deploy`,
build variable `SITE_URL` = the workers.dev address (noindex preview). The largest file is a 17 MB video,
under the 25 MiB per-file asset limit.

## Gotchas

- **LightningCSS rejects IE star hacks** (`*zoom:1`); one was removed from `kadence-global.css`. Strip a
  BOM if you paste new theme CSS.
- **CRLF:** working copies may be CRLF. Scripts that match multi-line strings must normalise `\r\n` first.
- **Editing through shell heredocs mangles backslashes.** Use the Edit/Write tools for regex or escapes.
- The `astro check` hints about a deprecated `z` come from Astro itself and are harmless.

## Definition of done

`npm run verify` passes, and you looked at the affected pages next to the live site at desktop **and**
≤ 900px width.
