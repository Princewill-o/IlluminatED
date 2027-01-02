import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/**
 * Content Security Policy. Next.js needs inline scripts (its hydration data and
 * the theme script in the root layout) and inline styles, so both allow
 * 'unsafe-inline'. Dev mode also needs 'unsafe-eval' for fast refresh.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.supabase.co https://covers.openlibrary.org",
  "font-src 'self' data:",
  [
    // GLTFLoader fetches embedded bufferView textures through short-lived blob:
    // URLs in ImageBitmapLoader, so allow those same-origin transient blobs.
    "connect-src 'self' blob:",
    "https://*.supabase.co",
    "wss://*.supabase.co",
    "https://register-api.ofqual.gov.uk",
    "https://api.education.gov.uk",
    "https://openlibrary.org",
    "https://vitals.vercel-insights.com",
    "https://*.stripe.com",
    ...(isDev ? ["ws:"] : []),
  ].join(" "),
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "media-src 'self'",
  "frame-src 'self' https://www.youtube-nocookie.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://checkout.stripe.com",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    // Our own pages may ask for the mic and camera (friends-only voice and video); embeds may not.
    value: "camera=(self), microphone=(self), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
];

const nextConfig: NextConfig = {
  distDir: process.env.ILLUMINATED_PREVIEW === "1" ? ".next-city-preview" : ".next",
  pageExtensions: ["js", "jsx", "mdx", "ts", "tsx"],
  images: {
    unoptimized: true,
  },
  // The browser can't read VERCEL_ENV, so copy it across at build time in case
  // "Automatically expose System Environment Variables" is switched off. The version
  // lets an open game see that a newer release is live.
  env: {
    NEXT_PUBLIC_APP_VERSION: process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.VERCEL_DEPLOYMENT_ID ?? "dev",
    ...(process.env.VERCEL_ENV && !process.env.NEXT_PUBLIC_VERCEL_ENV ? { NEXT_PUBLIC_VERCEL_ENV: process.env.VERCEL_ENV } : {}),
  },
  // Keep direct game routes available while Tiggy leads the main site.
  async redirects() {
    const retire = (paths: string[], destination: string) =>
      paths.flatMap((p) => [
        { source: p, destination, permanent: false },
        { source: `${p}/:path*`, destination, permanent: false },
      ]);
    return [
      ...retire(["/data", "/library", "/reading", "/resources"], "/learn"),
      ...retire(["/quizzes", "/flashcards", "/revision", "/exam-mode", "/calculator", "/tutors", "/jobs"], "/pathways"),
      { source: "/tiggy", destination: "/tiggy-study/index.html", permanent: false },
      ...retire(["/agent", "/revision-games"], "/world"),
      { source: "/social", destination: "/games/world", permanent: false },
      // Moderation stays: contact and safeguarding messages are read there.
      { source: "/social/:path((?!guidelines|moderation).*)", destination: "/games/world", permanent: false },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/ask-tiggy", headers: [
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Content-Security-Policy", value: csp.replace("frame-ancestors 'none'", "frame-ancestors 'self'") },
      ] },
      // Only the isolated tutor worker compiles WebAssembly.
      { source: "/tiggy-study/tutor-worker.mjs", headers: [{
        key: "Content-Security-Policy",
        value: "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'",
      }] },
      { source: "/tiggy-study/engine/:path*", headers: [{ key: "Cache-Control", value: "private, max-age=604800" }] },
      // Public model files can be reused across visits without refetching every
      // building, vehicle and character. HTML and account data are not cached.
      { source: "/world3d/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" }] },
    ];
  },
};
const withMDX = createMDX({
  options: {
    remarkPlugins: [],
    rehypePlugins: [],
  },
});

export default withMDX(nextConfig);
