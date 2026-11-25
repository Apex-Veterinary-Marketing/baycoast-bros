# AGENTS.md — read this before changing anything

This repo is **astro-barebones**: a stripped-down Astro starter used to prototype designs that are
later built in **Webflow**. It ships every structural piece (tokens, motion, SEO, schema, CMS-shaped
content collections) with **no fixed visual design and lorem ipsum everywhere**. Content collections
mirror Webflow CMS collections field-for-field, so a design built here maps 1:1 onto a Webflow build.

`CLAUDE.md` is a symlink to this file.

## Pages

| Route | Source | Notes |
|---|---|---|
| `/` | `src/pages/index.astro` | Hero → About → Why Choose Us → testimonials → CTA band |
| `/about` | `src/pages/about.astro` | Leadership Team grid, three blurbs, Staff (toggle) |
| `/about/<slug>` | `src/pages/about/[slug].astro` | One page per leader **and** per staff member (slugs must be unique across both) |
| `/faq` | `src/pages/faq.astro` | Reads the `faqs` collection, emits FAQPage schema |
| `/contact-us` | `src/pages/contact-us.astro` | **Placeholder form** (markup only, submits nowhere) + contact details |
| `/privacy-policy`, `/terms-of-use` | `src/pages/*.astro` | Lorem ipsum legal placeholders |
| `/404`, `/robots.txt`, `/sitemap.xml` | | Utility |

Nav lives in `NAV_ITEMS` in `src/components/Header.astro`; footer links in `Footer.astro`.

## Content collections (`src/content.config.ts`)

| Collection | Fields | Used by |
|---|---|---|
| `leaders` | name, bioShort (rich text), bio (rich text), mainImage, imageAltText | /about, /about/<slug> |
| `staff` | name, position, image, bio (rich text), imageAltText | /about, /about/<slug> |
| `faqs` | question, answer (rich text), order | /faq |
| `testimonials` | name, testimonial, image, imageAltText | homepage slider |
| `social-links` | icon, link | header + footer icons |

**Staff toggle:** `showStaff` in `src/data/site.ts`. `false` hides the staff section on /about and
skips building the staff detail pages (`getAllStaff()` returns `[]`); the content files stay.

## Golden rules

1. **Never hard-code a design value.** No literal colors, no `var(--x, fallback)`, no literal
   transition durations/easings in component or page CSS. Every value comes from
   `src/styles/tokens.css`. If the design needs a value with no token, **add the token to
   `tokens.css` first** (with a one-line comment saying what it's for), then use it.
2. **Re-skinning = generating a palette into `tokens.css` Tier 1 (+ fonts).** Component markup and class
   names stay. **Generate the palette with `npm run palette` — don't hand-pick Tier 1 values.**
3. **Motion is opt-in via data attributes** (see *Motion layer*). Never write per-component
   `@media (prefers-reduced-motion)` blocks — it's handled once, globally.
4. **Pages/components read content through `src/lib/data/*`**, never `astro:content` directly.
5. **Keep collection fields Webflow-shaped.** Adding a field? Name it the way the Webflow CMS field
   will be named, and keep rich text as HTML strings.
6. **Every `tel:` link comes from `phoneHref(site)`** (`src/lib/utils/phone.ts`), and the visible number is
   always `site.phoneNumber`. `check:links` fails if the site dials more than one number.
7. **Run `npm run verify` before you say you're done.** It must pass.

## Commands

```sh
npm run dev              # dev server → http://localhost:4321 (Astro may pick another port if taken)
npm run palette -- --main "#16253c" --cta "#008585" [--write]   # generate a contrast-safe Tier 1 palette
npm run verify           # astro check + check:tokens + test:palette + build + check:links — the definition of done
npm run check:tokens     # token contract + palette contrast (fast; run it while styling)
npm run test:palette     # proves the generator passes every contrast rule for ~3,000 random brand colors
npm run check:links      # after a build: every internal link/asset resolves + every tel: dials one number
node scripts/generate-placeholder-assets.mjs --force   # regenerate favicon/OG/banner/thumbnail placeholders
node scripts/generate-logo-placeholders.mjs            # regenerate the placeholder logo pair
```

## The token contract — `src/styles/tokens.css`

Three tiers. Tier 1 is a **1:1 mirror of the agency's Webflow "Base" variable collection** (same 18
variables; Webflow "Main Soft O50" ⇒ `--main-soft-o50`), so a Webflow palette pastes straight in.
Hex only: `#RRGGBB`, or `#RRGGBBAA` for translucent.

### Tier 1 — Base collection (the only tier a re-skin edits)

| Token | Role — use it for |
|---|---|
| `--white` | page/card surface; text on dark surfaces |
| `--text` | body copy |
| `--text-muted` | captions, meta, placeholders (always lighter than `--text`) |
| `--light-grey` | neutral borders / dividers |
| `--solid-bg` | very soft brand-tinted section/card/hover background (opaque) |
| `--base-bg` | same tint at 48% — for layering over images/other backgrounds |
| `--alt-bg` | dark navy-family at 80% — dark section over an image/pattern |
| `--main` | primary brand: headings, links, primary buttons, dark sections |
| `--main-dark` | darkest brand: footer, deep sections, hover for `--main` buttons |
| `--main-light` | lighter brand: accents, focus ring, link hover |
| `--main-soft` | muted brand: subtle fills, borders on dark |
| `--cta` | **the action color**: primary call-to-action buttons |
| `--cta-hover` | CTA hover / pressed |
| `--white-o85` `--main-o50` `--main-soft-o50` | translucent siblings (same RGB as the solid token) |
| `--overlay-color` | black @50%: modal / hero image scrim |
| `--shadow` | shadow **color** only (used to build `--shadow-*`) |

How the palette hangs together (keep this when you build a new one):

- **One hue family.** `--main-dark/--main/--main-soft/--main-light` and the three backgrounds share
  the brand hue and differ only in lightness/saturation. Tinting every neutral with the brand hue is
  what makes a site look designed.
- **`--cta` is the single action color** and sits apart from that family. Buttons that ask the user
  to *do* something (contact, call, submit) use `--cta`; navigation/secondary buttons use `--main`.
- **Translucent tokens are twins of a solid token** — don't invent a new hue for an overlay.

### Generating a palette — `npm run palette`

Colors are generated fresh for every new design, so the generation step guarantees contrast instead of
hoping a hand-picked palette happens to pass:

```sh
npm run palette -- --main "#<logo's main color>" --cta "#<logo's accent color>"            # preview
npm run palette -- --main "#<logo's main color>" --cta "#<logo's accent color>" --write    # update tokens.css
```

Two sources of rules, kept distinct (details in `scripts/lib/generate.mjs`):

- **From the agency's `webflow-prelaunch-colors` skill (unchanged):** `--main` and `--cta` are the
  exact logo colors; `--main-dark` = HSL lightness −25 (skill range −20…30; floored at L5);
  `--main-light` = +25; `--main-soft` = desaturate 40% and +15; `--cta-hover` = the skill's
  "cta_dark" (−21, floored at L5); the `-o50` tokens = the solid hex + `80`.
- **New additions for this repo:** `--text` = `#333333`; `--solid-bg` = brand hue, low saturation, L96;
  `--base-bg` = the same tint at L93 and 48% alpha; `--alt-bg` = brand hue at L≈21 and 80% alpha;
  `--text-muted` = the brand hue at the *lightest* lightness that still clears 4.6:1 on white,
  `--solid-bg` and `--base-bg` (so it is always visibly lighter than `--text`). A neutral (gray)
  brand stays neutral — no tint is invented.

What the generator will change, and always reports (lightness only — hue and saturation are kept):

- `--main` is darkened if headings, links or white-on-main would fall under 4.5:1 on white or the soft
  backgrounds. `--main-light` is capped so it stays readable as text on those surfaces.
- `--cta` is nudged until its button text reaches 4.5:1. If the brand accent is inherently too light
  for that (more than an 8-point shift), the button text switches to `--main-dark` instead (`--on-cta`
  is updated) and `--cta-hover` goes lighter — the accent keeps its brand color.

The same rules are carried by the agency's `webflow-prelaunch-colors` skill, so a Webflow site and this site generated from the same logo get the same palette — keep the two in sync (a rule changed in `scripts/lib/generate.mjs` must be changed in the skill, and vice-versa).

After `--write`, run `npm run check:tokens`. Never hand-edit a Tier 1 value afterwards without
re-running it: contrast is only guaranteed for generated values.

### Tier 2 — semantic roles (map to Tier 1; re-point these, not components)

`--heading` (→ `--main`) · `--on-main` (→ `--white`) · `--on-cta` (→ `--white`) · `--focus-ring`
(→ `--main-light`) · `--header-bg` / `--header-fg` (header state; `Header.astro` swaps them on scroll) ·
`--footer-bg` / `--footer-text` / `--footer-heading` / `--footer-border`.

### Tier 3 — scales (one value per name)

- Spacing `--space-2xs … --space-2xl` · type `--font-body`, `--font-heading`, `--font-size-xs … 4xl`
  (loaded by `src/styles/fonts.css` — reference is Inter, self-hosted via `@fontsource`; swap the font
  by installing a different `@fontsource/<family>` package, see that file's own header comment)
- Radius `--radius-sm/md/lg` · shadows `--shadow-header/-card/-dropdown`
- Containers `--container-max`, `--container-max-narrow`
- Layout dimensions other components depend on: `--header-height`, `--logo-height`,
  `--page-header-height`
- Motion: `--motion-duration-fast/base/slow/reveal`, `--motion-ease`, `--motion-ease-out`,
  `--motion-distance`, `--motion-stagger`

**Breakpoints can't be variables inside `@media`.** They are the literals `900px` (nav /
footer switch) and `767px` (narrow). Reuse those exact values.

### Which token for which job

| Job | Use |
|---|---|
| Page/card background | `--white` |
| Alternating / soft section, hover background | `--solid-bg` (over imagery: `--base-bg`) |
| Dark section | `--main-dark` (over imagery: `--alt-bg`) |
| Body text / muted text / headings | `--text` / `--text-muted` / `--heading` |
| Text on dark | `--white` (footer: `--footer-text`) |
| Link | `--main` (hover `--main-light`) |
| Primary action button | bg `--cta`, text `--on-cta`, hover `--cta-hover` |
| Secondary button | bg `--main`, text `--on-main`, hover `--main-dark` |
| Border / divider | `--light-grey` (on dark: `--footer-border` / `--main-soft`) |
| Image scrim | `--overlay-color` (tinted: `--main-o50`) |
| Elevation | `--shadow-card` / `--shadow-dropdown` |

### Contrast rules (enforced by `check:tokens`)

Body, muted, heading, link, link-hover, on-main, **CTA button text (and on hover)**, footer text and
the focus ring must all pass WCAG AA (4.5:1; ring 3:1) — computed from the real hex values, including
on `--solid-bg` and the exact composite of `--base-bg` over white. These are hard errors, not
warnings; the rules live in `scripts/lib/palette.mjs` and are shared by the checker and the generator.

Still your call (no rule can cover it): **don't use `--cta` as *text* on a dark `--main` section** — a
CTA hue is usually close to the brand hue, so the text version has weak contrast (the reference teal on
navy is ~3.4:1). Use a `--cta` *button* with `--on-cta` text instead.

## Motion layer

Opt-in, design-neutral, token-driven. Nothing moves until an element opts in. Booted once by
`src/components/MotionLayer.astro` (mounted in `BaseLayout`'s `<head>`); styles in `src/styles/motion.css`.

```html
<section data-reveal>                       <!-- fade + rise on scroll (default) -->
<div data-reveal="left|right|up|down|fade|scale" data-reveal-delay="200">
<ul data-reveal-stagger>                    <!-- children enter one after another -->
  <li data-reveal>…</li><li data-reveal>…</li>
</ul>                                       <!-- data-reveal-stagger="120" sets the ms step -->
<a href="…" data-hover="underline">         <!-- hover/focus: lift | scale | underline -->
<div data-animate="fade|pop">               <!-- plays when the element renders -->
```

Rules:

- Timings/easing/distance come from the `--motion-*` tokens. Need a different feel? Change the tokens.
- **Don't put `data-reveal` on an ancestor of a `position: fixed` element** (a transform would trap it),
  and don't reveal anything above the fold that must be visible immediately (hero content).
- The controller **removes `data-reveal` after an element finishes revealing**, so it can't fight your
  hover styles. Don't select on `[data-reveal]` for anything permanent.
- No-JS, `prefers-reduced-motion`, and a 4-second failsafe all leave content fully visible. Keep it so.
- `motion-fade-in` / `motion-pop` keyframes are global — reuse them for any new popup.
- New transition in a component? `transition: transform var(--motion-duration-base) var(--motion-ease)`.
  A literal `0.2s` or `cubic-bezier(...)` fails `check:tokens`.

## SEO — all of it derives from `site.ts`'s `url`

`astro.config.mjs` imports `src/data/site.ts` and sets Astro's `site` from its `url` field — **the only
place the domain is configured.** Canonicals, OG/Twitter tags, `theme-color` (parsed from `--main`),
`/robots.txt` and `/sitemap.xml` all derive automatically. Pages pass a short `title`; `BaseLayout`
appends ` | {siteName}` unless that exceeds 60 characters. `public/og-default.png` (1200×630) and
`public/favicon.*` (PNG + ICO, no SVG) are placeholders — swap the files, not the code. A preview build
with `SITE_URL=https://<host>` is automatically `noindex` and disallowed in robots.txt.

## Structured data (JSON-LD) — `src/lib/schema/organization.ts`

Every page gets one `@graph`: **WebSite** + **Business** (`site.businessSchemaType`, default
`LocalBusiness`; address, hours, `sameAs`) + this page's **WebPage** + **BreadcrumbList** + whatever the
page passes as `schemaGraph` (detail pages add a `Person`). Write short `@id`s (`#business`, `#person`);
`normalizeIds()` makes them absolute.

## Deploy — Cloudflare Workers

`wrangler.jsonc`: static assets from `./dist`. Set `"name"` to the exact Worker name in the Cloudflare
dashboard. Workers Builds: build `npm run build`, deploy `npx wrangler deploy`.

## Architecture map

```
src/styles/tokens.css      THE token contract (above)         src/styles/motion.css   motion primitives
src/styles/icon-font.css   IcoMoon icon font — codepoints tied to the font file; don't renumber
src/data/site.ts           site singleton: name, phone, hours, CTA, logos, footer blurb, showStaff, url
src/content/*              5 collections: leaders, staff, faqs, testimonials, social-links
src/lib/data/*             accessor layer — the ONLY way pages/components read content
src/lib/schema/            JSON-LD: site graph + WebPage/Breadcrumb + @id normalization
src/lib/utils/phone.ts     phoneHref — the only way to build a tel: link
src/components/            Header, Footer, Hero, PageHeaderBanner, Section, FeatureSplit, CtaBand,
                           FaqAccordion, TestimonialSlider, LeaderCard/Grid, StaffCard/Grid,
                           SeoHead, SchemaGraph, MotionLayer
src/layouts/BaseLayout     chrome: head (SEO, schema, motion), header, footer
scripts/                   palette generator, token/link checkers, placeholder generators
```

## CSS conventions

- Scoped `<style>` per component; BEM (`.block__element--modifier`). New dark-background sections must
  set `color: inherit` on their headings (base rule: `:where(h1…h6) { color: var(--heading) }`).
- Logical properties (`margin-inline`, `inset-block-start`, `padding-block`) — match the surrounding code.
- Global styles live only in `BaseLayout.astro`'s `<style is:global>` and `styles/*.css`.

## Gotchas (each cost real debugging time)

- **Fixed/glass header over light sections**: a translucent header that reads fine over the dark hero can
  wash out over white sections. Check the scrolled state over the lightest section on every page.
- **Phone numbers and short codes must not wrap**: give them `white-space: nowrap`, and check contact cards
  at 360px width. Large display headings also need a check at 360px (long words overflow).
- **Editing through shell heredocs mangles backslashes**: `[^\d+]` became `[^d+]`, `\n` became a real line
  break. Use the Edit/Write tools, or a script file, for anything containing a regex or escape.
- **Line endings**: working copies are CRLF (`core.autocrlf`), the index is LF. A script that matches
  multi-line strings must normalize `\r\n` first (and write back what it read).
- **Anchors** need an explicit `color`; the browser default (blue/purple) otherwise beats inheritance.
- **`Header`** toggles `.is-scrolled` from JS; it re-points `--header-bg/--header-fg`. Anything you add
  to the header must read those tokens to survive the transparent → white swap.
- **Astro `<script>`** is bundled/deferred (fine); `is:inline` runs immediately (used for the
  pre-paint motion flag). Astro doesn't scope `@keyframes`, so motion keyframes are global by design.
- Headless/background browser tabs don't render frames, so `IntersectionObserver` reveals won't fire
  until something paints — take a screenshot before concluding a reveal is broken.
- **Astro scoped `<style>` does not reach content passed through `<slot/>`** — slotted markup keeps its
  *parent's* scope hash, never the child component's, so a plain `.section--dark h2 {}` written inside
  a wrapper component silently matches nothing. Wrap the descendant part in `:global()`:
  `.section--dark :global(h2) {}` (the ancestor class stays scoped correctly). `Section.astro`'s
  heading/link/form-control color fix is the real example — confirmed broken without `:global()`,
  fixed with it, via `getComputedStyle` in a browser, not just reasoning about specificity.
- **Form controls don't inherit `color`/`font`** — `button`/`input`/`select`/`textarea` get an explicit
  UA-stylesheet color that beats inheritance, unlike a normal element. A dark-background wrapper needs
  `button, input, select, textarea { color: inherit; }` explicitly, or a slotted `<button>` renders in
  the browser's default black regardless of its container's color.
- **A content-collection `image()` field can reference an asset outside its own entry's folder** — e.g.
  `src/content/leaders/lorem-ipsum.md`'s `mainImage: "../../assets/avatar-generic.png"` — and it still
  goes through normal `astro:assets` optimization. Confirmed, not assumed (checked `astro build`'s real
  output first). Means one shared placeholder can back many entries instead of a near-duplicate each.
- **A long-running `astro dev` doesn't always pick up a brand-new `src/assets/` directory or new
  content-collection frontmatter fields added while it's running** — images rendered as empty boxes in
  dev despite a correct static `astro build`. `astro dev stop` + `astro dev --background` fixed it.
  If something looks broken only in dev, diff it against a fresh `astro build` before assuming a bug.
- **Verify images by sampling actual rendered pixels (`canvas.getImageData` on the `<img>`), not by
  eyeballing a screenshot or trusting `getComputedStyle` alone.** Twice in one session a screenshot
  looked like a missing image when the element was in fact loaded and correctly positioned — once
  below the captured viewport, once too subtly visible against a dark overlay at screenshot resolution.
  A pixel sample settles it in one call instead of a guess.

## Definition of done

`npm run verify` passes (0 type errors, token contract holds, all pages build, 0 broken links, one `tel:`
number), and you looked at the affected pages in a browser at desktop **and** ≤ 900px width.
