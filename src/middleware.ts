import { type NextRequest, NextResponse } from "next/server";

import { createServerClient } from "@supabase/ssr";

import { localPreviewPath } from "@/lib/game/local-preview";
import { isLearningDestination, productForPath, productRewrite, sharedCookieOptions } from "@/lib/learning/products";
import { isNativeIOS, nativeMembershipPath, NATIVE_MEMBERSHIP_PATH } from "@/lib/native-ios";
import {
  SUPABASE_KEY,
  SUPABASE_URL,
  socialConfigured,
} from "@/lib/social/config";

/** Pages anyone can open. Everything else needs an account. */
const PUBLIC_PATHS = [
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
  "/opengraph-image",
  "/opengraph-image.png",
  "/twitter-image",
  "/twitter-image.png",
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
  "/investors",
  "/revision-games",
  "/ios/membership",
];

/** Metadata image routes (e.g. /opengraph-image or /social/opengraph-image-abc123), which link previews fetch without signing in. */
const METADATA_IMAGE =
  /(^|\/)(opengraph-image|twitter-image)(-[\w-]+)?(\.\w+)?$/;

/** Shared game challenge cards, so a friend can see the challenge before signing up. */
const GAME_CHALLENGE = /^\/games\/challenge\/[A-Za-z0-9]{6}\/?$/;

const isPublic = (path: string) =>
  (process.env.NODE_ENV !== "production" && (path.startsWith("/dev/") || path.startsWith("/reader/"))) ||
  path.startsWith("/learning-resources/") ||
  (Boolean(productForPath(path)) && !path.startsWith("/world/my-work")) ||
  path === "/curriculum" || path.startsWith("/curriculum/") ||
  PUBLIC_PATHS.some((p) => path === p || path === `${p}/`) ||
  METADATA_IMAGE.test(path) ||
  GAME_CHALLENGE.test(path) ||
  /^\/r\/[A-Za-z0-9_.-]{2,30}\/?$/.test(path);

/**
 * Keeps the Supabase session fresh, sends signed-out visitors to sign in,
 * and sends signed-in people from the landing page to their dashboard.
 */
export async function middleware(request: NextRequest) {
  const host = request.headers.get("host") ?? request.nextUrl.host;
  const rewrite = productRewrite(host, request.nextUrl.pathname);
  const path = rewrite ?? request.nextUrl.pathname;
  const nextResponse = () => {
    if (!rewrite) return NextResponse.next({ request });
    const url = request.nextUrl.clone();
    url.pathname = rewrite;
    return NextResponse.rewrite(url, { request });
  };
  // The iOS build consumes existing memberships; it does not sell them.
  // RSC/client navigation requests carry the native user agent too.
  if (isNativeIOS(request.headers.get("user-agent")) && nativeMembershipPath(path)) {
    return NextResponse.redirect(new URL(NATIVE_MEMBERSHIP_PATH, request.url), 303);
  }

  if (localPreviewPath(path,process.env.NODE_ENV,process.env.ILLUMINATED_PREVIEW)) return NextResponse.next();
  // API routes enforce their own account and webhook checks.
  if (path.startsWith("/api/")) return NextResponse.next();
  // Public pages don't need a verified session. Referral links and the landing
  // page should render immediately instead of waiting for a Supabase round trip.
  // Signed-in visitors can still open their dashboard from the account button.
  const hasSessionCookie = request.cookies
    .getAll()
    .some((c) => c.name.startsWith("sb-"));
  if (isPublic(path) && !hasSessionCookie) return nextResponse();
  let response = nextResponse();
  if (!socialConfigured) return response;

  let signedIn = false;
  let supabase: ReturnType<typeof createServerClient> | null = null;
  if (hasSessionCookie) {
    supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
      cookieOptions: sharedCookieOptions(host),
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(toSet, headers) {
          toSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = nextResponse();
          toSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers ?? {}).forEach(([k, v]) =>
            response.headers.set(k, v as string),
          );
        },
      },
    });
    const { data } = await supabase.auth.getUser();
    signedIn = Boolean(data.user);
  }

  const redirectTo = (url: URL) => {
    const r = NextResponse.redirect(url);
    // Keep any refreshed session cookies.
    response.cookies.getAll().forEach((c) => r.cookies.set(c));
    return r;
  };

  // New learners finish their guided setup before opening any study page.
  // Legal/help pages and the setup flow remain available throughout.
  const setupPath = path === "/onboarding" || path === "/getting-started" ||
    path === "/personalising" || path === "/account/password" ||
    // Employers verify their work email before they have learner details.
    path === "/employers/join" || path === "/teacher" || path === "/school-access" || path.startsWith("/homework/class/");
  if (signedIn && supabase && !isPublic(path) && !setupPath && !isLearningDestination(path)) {
    const { data: details, error } = await supabase
      .from("learner_details")
      .select("tutorial_completed_at")
      .maybeSingle();
    if (!error && !details)
      return redirectTo(new URL(`/onboarding?next=${encodeURIComponent(path + request.nextUrl.search)}`, request.url));
    if (!error && details && !details.tutorial_completed_at)
      return redirectTo(new URL(`/getting-started?next=${encodeURIComponent(path + request.nextUrl.search)}`, request.url));
  }

  if (!signedIn && !isPublic(path)) {
    const url = new URL("/sign-in", request.url);
    url.searchParams.set("next", path + request.nextUrl.search);
    return redirectTo(url);
  }
  return response;
}

export const config = {
  matcher: [
    // Refresh sessions and protect account pages while allowing public assets.
    "/((?!_next/static|_next/image|brand/|favicon|.*\\.(?:svg|png|jpg|jpeg|gif|webp|webm|mp4|ico|webmanifest)$).*)",
  ],
};
