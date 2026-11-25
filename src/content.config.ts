import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// Field names mirror the Webflow CMS collections the designs get rebuilt in.
const leaders = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx,json}", base: "./src/content/leaders" }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      bioShort: z.string().optional(), // rich text (HTML/MD) — Webflow: RichText
      bio: z.string().optional(), // rich text (HTML/MD) — Webflow: RichText
      mainImage: image().optional(),
      imageAltText: z.string().optional(),
    }),
});

const staff = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx,json}", base: "./src/content/staff" }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      position: z.string().optional(),
      image: image().optional(),
      bio: z.string().optional(), // rich text
      imageAltText: z.string().optional(),
    }),
});

// Site FAQ page, in `order` (ascending).
const faqs = defineCollection({
  loader: glob({ pattern: "**/*.{md,json}", base: "./src/content/faqs" }),
  schema: z.object({
    question: z.string(),
    answer: z.string(), // rich text
    order: z.number().default(0),
  }),
});

const testimonials = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx,json}", base: "./src/content/testimonials" }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      testimonial: z.string(),
      image: image().optional(), // usage optional — slider/card render fine without one
      imageAltText: z.string().optional(),
    }),
});

// Links to the site's own social profile pages. "icon" names a key into
// src/lib/icons/social.ts's inline-SVG library rather than an image asset,
// so the icon can inherit color via currentColor (header/footer render it
// differently depending on scroll/theme state).
export const SOCIAL_ICON_KEYS = ["linkedin", "facebook", "x", "instagram", "tiktok", "google"] as const;
export type SocialIconKey = (typeof SOCIAL_ICON_KEYS)[number];

const socialLinks = defineCollection({
  loader: glob({ pattern: "**/*.{md,json}", base: "./src/content/social-links" }),
  schema: z.object({
    icon: z.enum(SOCIAL_ICON_KEYS),
    link: z.string(),
  }),
});

export const collections = { leaders, staff, faqs, socialLinks, testimonials };
