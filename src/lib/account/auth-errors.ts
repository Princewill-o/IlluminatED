/** Plain-English messages for Supabase sign-in errors. Pure, so every case is tested. */
export interface AuthErrorLike {
  message?: string;
  code?: string;
  status?: number;
}

export type AuthProblem = "unconfirmed" | "credentials" | "rate" | "exists" | "weak" | "same" | "reauth" | "email" | "closed" | "expired" | "banned" | "other";

export function authProblem(e: AuthErrorLike | null | undefined): AuthProblem {
  const code = e?.code ?? "";
  const m = (e?.message ?? "").toLowerCase();
  if (e?.status === 429 || /rate_limit/.test(code) || m.includes("rate limit") || m.includes("for security purposes")) return "rate";
  if (code === "email_not_confirmed" || m.includes("not confirmed")) return "unconfirmed";
  if (code === "user_banned") return "banned";
  if (code === "same_password" || m.includes("different from the old")) return "same";
  if (code === "reauthentication_needed" || m.includes("reauthenticat")) return "reauth";
  if (code === "user_already_exists" || code === "email_exists" || m.includes("already registered") || m.includes("already been registered")) return "exists";
  if (code === "weak_password" || m.includes("password should")) return "weak";
  if (code === "email_address_invalid" || code === "email_address_not_authorized" || m.includes("invalid format")) return "email";
  if (code === "signup_disabled" || code === "email_provider_disabled" || code === "over_quota") return "closed";
  if (code === "otp_expired" || code === "session_expired" || code === "session_not_found" || m.includes("session missing")) return "expired";
  if (code === "invalid_credentials" || m.includes("invalid login")) return "credentials";
  return "other";
}

export const AUTH_MESSAGE: Record<AuthProblem, string> = {
  unconfirmed: "Confirm your email before you sign in. We sent a link when you signed up.",
  credentials: "Those details don't match an account. Check them and try again. If you joined with Google or an email link, use that instead.",
  rate: "Too many tries. Wait a few minutes, then try again.",
  exists: "There's already an account with that email. Sign in instead.",
  weak: "Choose a stronger password: at least 8 characters, and not a common one.",
  same: "That's your current password. Choose a new one.",
  reauth: "For your security, sign out and sign in again, then change it.",
  email: "We can't send email to that address. Check it, or use a different one.",
  closed: "New accounts are closed at the moment. Contact us if you need one.",
  expired: "Your sign-in has expired. Sign in again.",
  banned: "This account has been suspended. Contact us if you think that's a mistake.",
  other: "Something went wrong at our end. Try again in a moment.",
};

export type LinkProblem = "expired" | "browser" | "cancelled" | "failed";

/**
 * Why an email link or Google sign-in came back without a session, from the
 * parameters Supabase adds to /auth/callback.
 */
export function linkProblem(params: URLSearchParams, exchange?: AuthErrorLike | null): LinkProblem {
  const code = params.get("error_code") ?? "";
  const error = params.get("error") ?? "";
  if (code === "otp_expired" || /expired|already been used/i.test(params.get("error_description") ?? "")) return "expired";
  if (error === "access_denied") return "cancelled";
  if (exchange) {
    const why = `${exchange.code ?? ""} ${exchange.message ?? ""}`;
    // The link works only in the browser that asked for it.
    if (/verifier|flow_state_not_found|bad_code_verifier/i.test(why)) return "browser";
    if (/expired/i.test(why)) return "expired";
  }
  return "failed";
}

export const LINK_MESSAGE: Record<LinkProblem, string> = {
  expired: "That link has expired or has already been used. Ask for a new one below.",
  browser: "That link was opened in a different browser from the one you started in. If you were confirming your email, it's done: sign in below. Otherwise, ask for a new link here.",
  cancelled: "Sign-in was cancelled. Try again, or use your email instead.",
  failed: "We couldn't sign you in with that link. Ask for a new one below.",
};

export const isLinkProblem = (v: unknown): v is LinkProblem => typeof v === "string" && Object.hasOwn(LINK_MESSAGE, v);
