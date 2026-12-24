import { NextResponse } from "next/server";

import { linkProblem } from "@/lib/account/auth-errors";
import { safeNext } from "@/lib/account/paths";
import { isLearningDestination } from "@/lib/learning/products";
import { getSupabase } from "@/lib/social/server";

/** Email links and Google sign-in land here. Swap the one-time code for a session, then continue or finish setting up. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = safeNext(url.searchParams.get("next"));
  const sb = await getSupabase();
  // An email change needs a link from both addresses; the first one carries a message, not a code.
  if (!code && url.searchParams.get("message") && !url.searchParams.get("error"))
    return NextResponse.redirect(new URL("/sign-in?notice=email-step", url.origin));
  const { data, error } = sb && code
    ? await sb.auth.exchangeCodeForSession(code)
    : { data: { user: null }, error: null };
  if (!sb || error || !data.user) {
    const problem = linkProblem(url.searchParams, error);
    const back = new URL("/sign-in", url.origin);
    back.searchParams.set("error", problem);
    // A failed reset link reopens the reset form, so asking again is one step.
    if (next === "/account/password") back.searchParams.set("mode", "reset");
    else back.searchParams.set("next", next);
    return NextResponse.redirect(back);
  }

  const {data:schoolResult}=await sb.rpc("school_access");
  const school=Array.isArray(schoolResult)?schoolResult[0]:schoolResult;
  if(school&&!school.active)return NextResponse.redirect(new URL("/school-access",url.origin));
  if(school?.role==="teacher"&&next==="/dashboard")return NextResponse.redirect(new URL("/school",url.origin));
  const [{ data: profile }, { data: details }] = await Promise.all([
    sb.from("profiles").select("id").eq("id", data.user.id).maybeSingle(),
    sb
      .from("learner_details")
      .select("user_id,tutorial_completed_at")
      .eq("user_id", data.user.id)
      .maybeSingle(),
  ]);
  if(school?.role==="teacher"&&isLearningDestination(next))return NextResponse.redirect(new URL(profile?next:"/teacher",url.origin));
  if(isLearningDestination(next)&&profile&&details)return NextResponse.redirect(new URL(next,url.origin));
  const dest =
    profile && details
      ? details.tutorial_completed_at
        ? next
        : `/getting-started?next=${encodeURIComponent(next)}`
      : `/onboarding?next=${encodeURIComponent(next)}`;
  return NextResponse.redirect(new URL(dest, url.origin));
}
