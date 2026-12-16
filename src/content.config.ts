import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// Every page of baycoastbros.com is one entry. The Markdown body is the page's
// HTML exactly as it was on the WordPress site (rendered with set:html, never
// through Markdown). Each page's own stylesheet sits next door in
// src/styles/replica/pages/<slug>.css, keyed by the entry id (= the URL slug).
//
// Shared fields (Webflow-style names, so the collections map onto a Webflow build):
//   name            the page's H1, used for listings, nav and breadcrumbs
//   titleTag        <title>, used exactly as written (no suffix added)
//   metaDescription meta description
//   ogImage         social image path (public/), optional
//   showTitle       true = render the Kadence title hero above the body (gallery)
//   scripts         public/js/<name>.js behaviours this page needs
const page = z.object({
  name: z.string(),
  titleTag: z.string(),
  metaDescription: z.string(),
  ogImage: z.string().optional(),
  showTitle: z.boolean().default(false),
  scripts: z.array(z.enum(["bcb-reviews", "bcb-gallery-carousel", "bcb-gallery-defer", "bcb-service-finder", "bcb-quote-form", "bcb-reputation"])).default([]),
});

const entries = (dir: string) => glob({ pattern: "**/*.md", base: `./src/content/${dir}` });

// One page per service: 23 exterior services + 9 window-cleaning specialties.
const services = defineCollection({
  loader: entries("services"),
  schema: page.extend({ category: z.enum(["exterior", "window"]) }),
});

// City hub pages (Land O' Lakes, Lutz, Tampa, Carrollwood, Wesley Chapel).
const locations = defineCollection({ loader: entries("locations"), schema: page });

// Guides and pricing articles. They keep their original root URLs.
const blog = defineCollection({
  loader: entries("blog"),
  schema: page.extend({ publishedDate: z.coerce.date() }),
});

// Everything else: home, services hub, areas, gallery, testimonials, contact, legal.
const pages = defineCollection({ loader: entries("pages"), schema: page });

// Links to the business's own social profiles (used for schema sameAs).
export const SOCIAL_ICON_KEYS = ["facebook", "instagram", "tiktok", "google"] as const;
export type SocialIconKey = (typeof SOCIAL_ICON_KEYS)[number];

const socialLinks = defineCollection({
  loader: glob({ pattern: "**/*.{md,json}", base: "./src/content/social-links" }),
  schema: z.object({
    icon: z.enum(SOCIAL_ICON_KEYS),
    link: z.string(),
  }),
});

export const collections = { services, locations, blog, pages, socialLinks };
