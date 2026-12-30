import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: import.meta.dirname },
  serverExternalPackages: ["@react-pdf/renderer", "sharp", "postgres"],
  outputFileTracingIncludes: { "/quote/[token]/pdf": ["./assets/fonts/*.ttf", "./assets/logo-full.png"] },
  // Every address in the previous website's sitemap, so Google rankings and shared links carry over.
  async redirects() {
    const moved = {
      "/kashmir-tour-packages": "/packages",
      "/kashmir-tour-packages/4-nights-5-days": "/packages/kashmir-on-a-budget",
      "/kashmir-tour-packages/5-nights-6-days": "/packages/kashmir-family-holiday",
      "/kashmir-honeymoon-packages": "/tours/honeymoon",
      "/kashmir-family-packages": "/tours/family",
      "/offbeat-kashmir": "/tours/offbeat",
      "/kashmir-group-tour-packages": "/tours/group",
      "/destinations": "/#places",
      "/about": "/#about",
      "/contact": "/#about",
      "/privacy-policy": "/privacy",
      "/terms-and-conditions": "/terms",
      "/cancellation-policy": "/terms",
    };
    return Object.entries(moved).map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
        ],
      },
      { source: "/quote/:path*", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
    ];
  },
};
export default config;
