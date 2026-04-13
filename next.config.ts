import type { NextConfig } from "next";
import { withGTConfig } from "gt-next/config";

// Derive the allowed remote image host from NEXT_PUBLIC_HERO_IMAGE_URL so
// forks can point the hero background at their own CDN without touching code.
type RemotePattern = NonNullable<
  NonNullable<NextConfig["images"]>["remotePatterns"]
>[number];

const remotePatterns: RemotePattern[] = [];
const heroImageUrl = process.env.NEXT_PUBLIC_HERO_IMAGE_URL;
if (heroImageUrl) {
  try {
    const parsed = new URL(heroImageUrl);
    remotePatterns.push({
      protocol: parsed.protocol === "http:" ? "http" : "https",
      hostname: parsed.hostname,
    });
  } catch {
    // Ignore malformed URL — the Image component will surface the error at runtime.
  }
}

const nextConfig: NextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  images: {
    remotePatterns,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value:
              "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
        ],
      },
    ];
  },
};

export default withGTConfig(nextConfig);
