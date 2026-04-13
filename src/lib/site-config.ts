// Central source of truth for site-level configuration.
//
// Values are read from environment variables so forks can rebrand without
// touching code. Keep this file pure (no runtime side-effects) so it can be
// imported from server components, client components, and route handlers.
//
// All NEXT_PUBLIC_* vars are inlined into the client bundle at build time.

const pick = (value: string | undefined, fallback: string): string =>
  value && value.length > 0 ? value : fallback;

export const siteConfig = {
  // Canonical origin of the deployed site. Used for metadataBase, sitemap,
  // robots.txt, JSON-LD, llms.txt, and absolute links in emails.
  url: pick(process.env.NEXT_PUBLIC_SITE_URL, "https://example.com"),

  // Bare domain (no protocol), rendered in the OG image footer.
  domain: pick(process.env.NEXT_PUBLIC_SITE_DOMAIN, "example.com"),

  // Absolute URL of the hero background photo. Empty string means "no
  // background image" — the scenic layout and OG image both handle this
  // gracefully by falling back to a solid color.
  heroImageUrl: process.env.NEXT_PUBLIC_HERO_IMAGE_URL ?? "",

  // Optional attribution shown in the homepage footer. If either value is
  // missing the footer line is not rendered at all.
  author: {
    name: process.env.NEXT_PUBLIC_AUTHOR_NAME ?? "",
    url: process.env.NEXT_PUBLIC_AUTHOR_URL ?? "",
  },
} as const;
