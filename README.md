# astro-barebones

A stripped-down Astro starter for prototyping designs that get built in Webflow. Structure only, **no fixed visual design**, lorem ipsum everywhere. The content collections mirror Webflow CMS collections, so what you design here maps straight onto the Webflow build.

Read `AGENTS.md` before changing anything — it has the token contract, motion layer and conventions.

## Quickstart

```sh
npm install
npm run dev      # localhost:4321
npm run build    # -> ./dist/
npm run verify   # astro check + token contract + palette-generator test + build + link check
```

## Pages

Home · About (Leadership Team + Staff) · About › leader / staff detail · FAQ · Contact Us (placeholder form) · Privacy Policy · Terms of Use · 404

## Structure

```
src/
  content.config.ts   schemas for the 5 collections
  content/            leaders/, staff/, faqs/, testimonials/, social-links/ — lorem ipsum entries
  data/site.ts        site singleton: name, phone, hours, CTA, logos, footer blurb,
                      showStaff (staff on/off), url (the domain)
  lib/data/           accessor layer — pages/components read content only through here
  components/         Header, Footer, Hero, PageHeaderBanner, Section, FeatureSplit,
                      CtaBand, FaqAccordion, TestimonialSlider, LeaderCard/Grid,
                      StaffCard/Grid, SeoHead, SchemaGraph, MotionLayer
  layouts/            BaseLayout — head, header, footer
  pages/              index, about, about/[slug], faq, contact-us, privacy-policy,
                      terms-of-use, 404, robots.txt
  styles/             tokens.css (design tokens), motion.css, fonts.css, icon-font.css
scripts/              palette generator, token/link checkers, placeholder generators
```

## Theming

Generate a palette from two brand colors and write it into `tokens.css`:

```sh
npm run palette -- --main "#16253c" --cta "#008585" --write
npm run check:tokens
```

Swap the font in `src/styles/fonts.css` (see its header comment). Replace `public/logo-*.svg`, `public/favicon.*` and `public/og-default.png` with real files.

## Staff on/off

Set `showStaff: false` in `src/data/site.ts` to hide the staff section on /about and skip the staff detail pages. The staff content files stay in place.
