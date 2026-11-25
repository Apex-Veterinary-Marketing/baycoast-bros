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
  url?: string; // site's canonical origin, e.g. "https://example.com" — the SINGLE
  // place the domain is configured. astro.config.mjs imports this file directly
  // and sets Astro's `site` from this field, so canonical URLs, OG/Twitter tags,
  // and the sitemap all derive from it automatically — never hard-code the
  // domain anywhere else.
  // Schema.org @type for the site-wide Business node, e.g. "LocalBusiness",
  // "Organization", or ["LocalBusiness", "ProfessionalService"].
  businessSchemaType?: string | string[];
}

// Bay Coast Bros Exterior Solutions LLC — values from baycoastbros.com
// (header, footer, privacy policy and the Google Business Profile link).
export const siteInfo: SiteInfo = {
  siteName: "Bay Coast Bros Exterior Solutions",
  phoneNumber: "(813) 407-1210",
  email: "baycoastbros@gmail.com",
  address: "1023 Waterdale Ct",
  addressLine2: "Lutz, FL 33559",
  addressLocality: "Lutz",
  addressRegion: "FL",
  postalCode: "33559",
  addressLink:
    "https://www.google.com/maps/place/Bay+Coast+Bros+Exterior+Solutions/@28.1717562,-82.4261004,17z/data=!3m1!4b1!4m6!3m5!1s0x4af07870b1729cf3:0x4bb25ca4e31fdc7e!8m2!3d28.1717515!4d-82.4235255!16s%2Fg%2F11yxdjd7qg?entry=ttu",
  ctaUrl: "/contact/",
  ctaLabel: "Get a Free Quote",
  businessDescription:
    "Family-run exterior cleaning company in Lutz and Land O' Lakes, FL: pressure washing, soft washing, window cleaning, gutter cleaning, roof cleaning, paver sealing and palm tree trimming across Pasco and Hillsborough counties.",
  url: "https://baycoastbros.com",
  businessSchemaType: "LocalBusiness",
  logoColor: "/images/uploads/2026/06/cropped-transp-logo-2.png",
};
