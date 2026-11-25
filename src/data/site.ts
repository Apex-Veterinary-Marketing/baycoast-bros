// Site-wide config — NOT a content collection. In Webflow this is a
// singleton (one "Site Information" item), not repeatable content. Social
// profile links are their own collection (src/content/social-links/).

export interface SiteInfo {
  siteName: string;
  // The number SHOWN everywhere. Every tel: link dials callTrackingNumber when
  // set, else this — always build links with phoneHref() from
  // src/lib/utils/phone.ts, never by hand (check:links enforces one number).
  phoneNumber?: string;
  callTrackingNumber?: string; // e.g. "+15555550100" — dialed, never displayed
  email?: string;
  address?: string; // street line
  addressLine2?: string; // "City, ST 00000"
  addressLocality?: string; // city, for the schema PostalAddress
  addressRegion?: string; // state, e.g. "FL"
  postalCode?: string;
  addressLink?: string;
  // Primary call to action — the header button, Hero and CTA bands read
  // these instead of hard-coding a route.
  ctaUrl?: string;
  ctaLabel?: string;
  businessDescription?: string; // one or two plain sentences for the schema Business node
  // Machine-readable hours for schema (hours below is display HTML), e.g.
  // [{ dayOfWeek: ["Monday","Tuesday"], opens: "08:00", closes: "18:00" }]
  openingHoursSpecification?: { dayOfWeek: string[]; opens: string; closes: string }[];
  hours?: string; // rich text/HTML
  logoColor?: string; // asset path
  logoWhite?: string; // asset path
  footerAbout?: string; // ~160-char blurb, Footer's About Us column
  // Show the Staff section on /about and build the /about/<staff> pages.
  // false hides both (and their links) without deleting any content.
  showStaff?: boolean;
  url?: string; // site's canonical origin, e.g. "https://example.com" — the SINGLE
  // place the domain is configured. astro.config.mjs imports this file directly
  // and sets Astro's `site` from this field, so canonical URLs, OG/Twitter tags,
  // and the sitemap all derive from it automatically — never hard-code the
  // domain anywhere else.
  // Schema.org @type for the site-wide Business node, e.g. "LocalBusiness",
  // "Organization", or ["LocalBusiness", "ProfessionalService"].
  businessSchemaType?: string | string[];
}

// Placeholder data — replace per project.
export const siteInfo: SiteInfo = {
  siteName: "Lorem Ipsum",
  phoneNumber: "(000) 000-0000",
  email: "hello@example.com",
  address: "123 Lorem St",
  addressLine2: "Ipsum, ST 00000",
  ctaUrl: "/contact-us",
  ctaLabel: "Get in Touch",
  hours: "<p>Mon&ndash;Fri: 8am&ndash;6pm<br>Sat: 9am&ndash;1pm<br>Sun: Closed</p>",
  footerAbout:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam.",
  showStaff: true,
  url: "https://example.com",
  businessSchemaType: "LocalBusiness",
  // Placeholder mark + wordmark (scripts/generate-logo-placeholders.mjs) —
  // replace both with the real logo files (same public/ paths, or update
  // these to point at new ones).
  logoWhite: "/logo-white.svg",
  logoColor: "/logo-color.svg",
};
