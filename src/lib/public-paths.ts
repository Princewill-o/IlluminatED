import { productForPath } from "./learning/products";

/**
 * Which pages open without an account. Everything else asks people to sign in.
 * Pure, so tests/public-paths.test.mjs can check it against the navigation,
 * footer and sitemap.
 */
const PUBLIC_PATHS = new Set([
  "/tiggy-study/walkthrough.vtt",
  "/",
  "/sign-in",
  "/auth/callback",
  "/about",
  "/faq",
  "/accessibility",
  "/your-data",
  "/privacy",
  "/terms",
  "/cookies",
  "/contact",
  "/safeguarding",
  "/guardian/confirm",
  "/robots.txt",
  "/sitemap.xml",
  "/social/guidelines",
  "/social/sign-in",
  "/social/welcome",
  "/social/auth/callback",
  "/employers",
  "/guardian/messages",
  "/creators",
  "/book",
  "/schools",
  "/pricing",
  // Only sends people on to /pricing.
  "/premium",
  "/investors",
  "/ios/membership",
  "/curriculum",
  // Career information from public sources; nothing here is personal.
  "/careers",
  "/next-steps",
  "/pathways",
  "/verify",
]);

const PUBLIC_PATTERNS = [
  // Metadata images, which link previews fetch without signing in.
  /(^|\/)(opengraph-image|twitter-image)(-[\w-]+)?(\.\w+)?$/,
  // Shared game challenge cards, so a friend can see the challenge before signing up.
  /^\/games\/challenge\/[A-Za-z0-9]{6}$/,
  // Referral links.
  /^\/r\/[A-Za-z0-9_.-]{2,30}$/,
  /^\/curriculum\/./,
  /^\/learning-resources\/./,
  /^\/careers\/[^/]+$/,
  // A pathway's overview. Its weekly modules (/pathways/<id>/<module>) need an account.
  /^\/pathways\/[^/]+$/,
  // Certificate checks: an employer or university has no account here.
  /^\/verify\/[^/]+$/,
];

export function isPublicPath(path: string, development = false): boolean {
  const clean = path.length > 1 ? path.replace(/\/$/, "") : path;
  if (development && /^\/(dev|reader)\//.test(clean)) return true;
  if (productForPath(clean)) return clean !== "/world/my-work" && !clean.startsWith("/world/my-work/");
  return PUBLIC_PATHS.has(clean) || PUBLIC_PATTERNS.some((p) => p.test(clean));
}
