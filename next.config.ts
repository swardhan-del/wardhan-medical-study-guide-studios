import type { NextConfig } from "next";
// Static Next.js pages need inline bootstrap scripts. Keep that exception narrow:
// no inline event handlers, production eval, external scripts or external forms.
const isDev = process.env.NODE_ENV === "development";
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "script-src-attr 'none'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "media-src 'self'",
  // The library embeds its own approved PDFs with <object>.
  "object-src 'self'",
  "frame-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  ...(process.env.VERCEL ? ["upgrade-insecure-requests"] : []),
].join("; ");
const nextConfig: NextConfig = {
  // Isolate local generated output when a synced checkout has stale build files.
  distDir: process.env.STUDY_BUILD_DIR || ".next",
  reactStrictMode: true,
  poweredByHeader: false,
  outputFileTracingExcludes: { "/*": ["./.private/**/*", "./.private/catalog.json"] },
  outputFileTracingIncludes: { "/api/study/flashcards": ["./public/fonts/noto-sans/*", "./public/fonts/noto-sans-math/*", "./public/images/figures/*"] },
  async redirects() {
    return [
      { source: "/images/anatomy/volume-1.png", destination: "/images/anatomy/mediastinal-plane.svg", permanent: true },
      // Retire the mistaken empty subject entry without breaking saved links.
      { source: "/subjects/microbiology", destination: "/subjects/cell-biology", permanent: true },
      { source: "/library", has: [{ type: "query", key: "subject", value: "microbiology" }], destination: "/library?subject=cell-biology", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          ...(process.env.VERCEL_ENV !== "production"
            ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]
            : []),
        ],
      },
      {
        // Only the waitlist document can load the opt-in spam-protection widget.
        source: "/waitlist",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy.replace("script-src 'self'", "script-src 'self' https://challenges.cloudflare.com").replace("frame-src 'self'", "frame-src 'self' https://challenges.cloudflare.com") },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
      {
        // Permit the site's PDF reader without allowing external sites to frame it.
        source: "/downloads/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, follow" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Content-Security-Policy",
            value: contentSecurityPolicy.replace("frame-ancestors 'none'", "frame-ancestors 'self'"),
          },
        ],
      },
      {
        source: "/review/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
};
export default nextConfig;
