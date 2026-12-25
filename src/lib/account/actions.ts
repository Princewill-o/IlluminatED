"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { AUTH_MESSAGE, authProblem } from "./auth-errors";
import { AGE_BANDS, STAGES, type StudySubject, YEAR_GROUPS } from "./details";
import { safeNext } from "./paths";

import { COURSES } from "@/lib/data/courses";
import { TOPICS } from "@/lib/data/topics";
import { CAREER_ROUTES } from "@/lib/education/state";
import { sendEmailLater } from "@/lib/email";
import { welcomeEmail } from "@/lib/email-messages";
import { isLearningDestination } from "@/lib/learning/products";
import { getSchoolAccess } from "@/lib/school/access";
import { PUPIL_DOMAIN } from "@/lib/school/pupils";
import { siteOrigin as canonicalOrigin } from "@/lib/site";
import { getSupabase, getViewer } from "@/lib/social/server";

export type FormState = {
  ok?: boolean;
  error?: string;
  message?: string;
  step?: number;
  /** Typed address, so the form keeps it after an error. */
  email?: string;
  /** Offers a way forward next to the message. */
  help?: "resend" | "sign-in" | "reset";
} | null;

const NOT_CONNECTED =
  "Accounts aren't connected to the database yet, so this can't be saved.";

/** The site's own address, for links in emails. */
async function siteOrigin(): Promise<string> {
  if (process.env.NODE_ENV === "development") {
    const host = (await headers()).get("host") ?? "";
    if (/^(localhost|127\.0\.0\.1):\d+$/.test(host)) return `http://${host}`;
  }
  return canonicalOrigin();
}

/** Where password reset emails send people once the link has signed them in. */
const PASSWORD_PATH = "/account/password";

export async function sendSignInLink(
  _: FormState,
  fd: FormData,
): Promise<FormState> {
  const sb = await getSupabase();
  if (!sb) return { error: NOT_CONNECTED };
  const email = String(fd.get("email") ?? "").trim();
  if (!validEmail(email)) return { error: "Enter a valid email address.", email };
  const origin = await siteOrigin();
  const next = safeNext(fd.get("next"));
  const { error } = await sb.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });
  if (error) {
    const problem = authProblem(error);
    return {
      email,
      error: ["rate", "email", "closed", "banned"].includes(problem)
        ? AUTH_MESSAGE[problem]
        : "We couldn't send the email. Try again in a moment.",
    };
  }
  return {
    ok: true,
    email,
    message: `We've sent a sign-in link to ${email}. Open it in this browser. It works once and expires in an hour.`,
  };
}

/** After signing in, send people to onboarding until their account is set up. */
async function afterSignIn(userId: string, next: string): Promise<never> {
  const sb = (await getSupabase())!;
  const { data: school } = await sb.rpc("school_access");
  const access = Array.isArray(school) ? school[0] : school;
  if (access && !access.active) redirect("/school-access");
  if (access?.role === "teacher" && next === "/dashboard") redirect("/school");
  const [{ data: profile }, { data: details }] = await Promise.all([
    sb.from("profiles").select("id").eq("id", userId).maybeSingle(),
    sb
      .from("learner_details")
      .select("user_id,tutorial_completed_at")
      .eq("user_id", userId)
      .maybeSingle(),
  ]);
  // Keep account consent and age setup; the city tutorial is optional for these products.
  if (access?.role === "teacher" && isLearningDestination(next)) redirect(profile ? next : "/teacher");
  if (isLearningDestination(next) && profile && details) redirect(next);
  redirect(
    profile && details
      ? details.tutorial_completed_at
        ? next
        : `/getting-started?next=${encodeURIComponent(next)}`
      : `/onboarding?next=${encodeURIComponent(next)}`,
  );
}



const validEmail = (e: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 200;

export async function signInWithPassword(
  _: FormState,
  fd: FormData,
): Promise<FormState> {
  const sb = await getSupabase();
  if (!sb) return { error: NOT_CONNECTED };
  const identifier = String(fd.get("email") ?? "").trim();
  // Reviewer alias uses normal Supabase password authentication.
  // School-created student logins use a username; their account email is internal.
  const email =
    identifier.toLowerCase() === "yctest"
      ? "yctest@example.com"
      : /^[a-z0-9._-]{3,40}$/i.test(identifier) && !identifier.includes("@")
        ? `${identifier.toLowerCase()}@${PUPIL_DOMAIN}`
        : identifier;
  const password = String(fd.get("password") ?? "");
  if (!validEmail(email)) return { error: "Enter your email address or school username.", email: identifier };
  if (!password) return { error: "Enter your password.", email: identifier };
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    const problem = authProblem(error);
    if (problem === "credentials" && email.endsWith(`@${PUPIL_DOMAIN}`))
      return { error: "That username and password don't match. Your teacher can reset your password.", email: identifier };
    return {
      error: AUTH_MESSAGE[problem],
      email: identifier,
      help: problem === "unconfirmed" ? "resend" : problem === "credentials" ? "reset" : undefined,
    };
  }
  return afterSignIn(data.user.id, safeNext(fd.get("next")));
}

/** From the iPhone app: Apple's own sheet gives us a signed token. Supabase checks the signature, the app and the nonce. */
export async function signInWithApple(token: string, nonce: string, next: string): Promise<{ error: string }> {
  const sb = await getSupabase();
  if (!sb) return { error: NOT_CONNECTED };
  if (typeof token !== "string" || typeof nonce !== "string" || token.length > 8000 || !/^[a-f0-9]{64}$/.test(nonce) || !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token))
    return { error: "Apple sign-in didn't finish. Try again." };
  const { data, error } = await sb.auth.signInWithIdToken({ provider: "apple", token, nonce });
  if (error || !data.user) return { error: "Apple sign-in isn't available right now. Use your email and password instead." };
  await afterSignIn(data.user.id, safeNext(next));
  return { error: "" };
}

export async function signUpWithPassword(
  _: FormState,
  fd: FormData,
): Promise<FormState> {
  const sb = await getSupabase();
  if (!sb) return { error: NOT_CONNECTED };
  const email = String(fd.get("email") ?? "").trim();
  const password = String(fd.get("password") ?? "");
  if (!validEmail(email)) return { error: "Enter a valid email address.", email };
  if (email.toLowerCase().endsWith(`@${PUPIL_DOMAIN}`))
    return { error: "School logins are made by your teacher. Sign in with your username instead.", email };
  if (password.length < 8)
    return { error: "Use a password with at least 8 characters.", email };
  if (password.length > 72)
    return { error: "Use a password with 72 characters or fewer.", email };
  const next = safeNext(fd.get("next"));
  const origin = await siteOrigin();
  const { data, error } = await sb.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });
  if (error) {
    const problem = authProblem(error);
    return {
      email,
      error: problem === "other" ? "We couldn't create your account just now. Try again in a moment, or contact us if it keeps happening." : AUTH_MESSAGE[problem],
      help: problem === "exists" ? "sign-in" : undefined,
    };
  }
  // If email confirmation is switched on, there's no session until they click the link.
  if (!data.session || !data.user)
    return {
      ok: true,
      email,
      help: "resend",
      // Supabase gives the same answer for an address that already has an account, so say what to do then too.
      message: `Nearly there. We've sent a confirmation link to ${email}. Open it in this browser to finish. Already have an account with this email? Sign in instead.`,
    };
  return afterSignIn(data.user.id, next);
}

/** Sends the sign-up confirmation again. Gives the same reply whether or not the account exists. */
export async function resendConfirmation(
  _: FormState,
  fd: FormData,
): Promise<FormState> {
  const sb = await getSupabase();
  if (!sb) return { error: NOT_CONNECTED };
  const email = String(fd.get("email") ?? "").trim();
  if (!validEmail(email)) return { error: "Enter a valid email address." };
  const origin = await siteOrigin();
  const { error } = await sb.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(safeNext(fd.get("next")))}` },
  });
  if (error && authProblem(error) === "rate")
    return { error: "We've only just sent one. Wait a minute, then try again." };
  return { ok: true, message: "Sent. Check your inbox and your spam folder." };
}

/** "Forgot your password?": emails a link that signs them in and opens the new password page. */
export async function sendPasswordReset(
  _: FormState,
  fd: FormData,
): Promise<FormState> {
  const sb = await getSupabase();
  if (!sb) return { error: NOT_CONNECTED };
  const email = String(fd.get("email") ?? "").trim();
  if (!validEmail(email) || email.toLowerCase().endsWith(`@${PUPIL_DOMAIN}`))
    return { error: "Enter the email address you signed up with. If you use a school username, ask your teacher to reset your password.", email };
  const site = await siteOrigin();
  const { error } = await sb.auth.resetPasswordForEmail(email, {
    redirectTo: `${site}/auth/callback?next=${PASSWORD_PATH}`,
  });
  if (error && authProblem(error) === "rate") return { error: AUTH_MESSAGE.rate, email };
  // Same reply whether or not the account exists, so nobody can use this to check who's signed up.
  return {
    ok: true,
    message: `If there's an account for ${email}, we've sent it a link to reset your password. Open it in this browser. It works once and expires in an hour.`,
  };
}

/** Sets a new password for whoever is signed in (including straight after a reset link). */
export async function updatePassword(
  _: FormState,
  fd: FormData,
): Promise<FormState> {
  const sb = await getSupabase();
  if (!sb) return { error: NOT_CONNECTED };
  const viewer = await getViewer();
  if (!viewer)
    return { error: "Your sign-in has expired. Please sign in again." };
  const password = String(fd.get("password") ?? "");
  const confirm = String(fd.get("confirm") ?? "");
  if (password.length < 8)
    return { error: "Use a password with at least 8 characters." };
  if (password.length > 72)
    return { error: "Use a password with 72 characters or fewer." };
  if (password !== confirm)
    return { error: "The two passwords don't match. Type them again." };
  const { error } = await sb.auth.updateUser({ password });
  if (error) {
    const problem = authProblem(error);
    return { error: problem === "other" ? "We couldn't change your password. Try again in a moment." : AUTH_MESSAGE[problem] };
  }
  return { ok: true, message: "Your password has been changed." };
}

/** Starts an email change. Supabase only switches it over once the confirmation link is opened. */
export async function changeEmail(
  _: FormState,
  fd: FormData,
): Promise<FormState> {
  const sb = await getSupabase();
  if (!sb) return { error: NOT_CONNECTED };
  const viewer = await getViewer();
  if (!viewer)
    return { error: "Your sign-in has expired. Please sign in again." };
  const email = String(fd.get("email") ?? "").trim();
  if (!validEmail(email)) return { error: "Enter a valid email address." };
  if (email.toLowerCase() === viewer.email?.toLowerCase())
    return { error: "That's already your email address." };
  const site = await siteOrigin();
  const { error } = await sb.auth.updateUser(
    { email },
    {
      emailRedirectTo: `${site}/auth/callback?next=${encodeURIComponent("/dashboard/settings")}`,
    },
  );
  if (error) {
    const problem = authProblem(error);
    return {
      error:
        problem === "exists"
          ? "That email address is already used by another account."
          : problem === "other"
            ? "We couldn't change your email. Try again in a moment."
            : AUTH_MESSAGE[problem],
    };
  }
  return {
    ok: true,
    message: `We've sent a confirmation link to ${email}. Open it to finish the change. You might get one at your current address too; if so, open both. Until then, keep signing in with your current email.`,
  };
}

export async function signOut() {
  const sb = await getSupabase();
  await sb?.auth.signOut();
  redirect("/");
}

/** Onboarding and "edit your details" both save through here. */
export async function saveDetails(
  _: FormState,
  fd: FormData,
): Promise<FormState> {
  const sb = await getSupabase();
  if (!sb) return { error: NOT_CONNECTED };
  const viewer = await getViewer();
  if (!viewer)
    return { error: "Your sign-in has expired. Please sign in again." };

  const schoolAccess = await getSchoolAccess();
  if (schoolAccess && !schoolAccess.active) return {error:"Your school licence needs attention. Contact your teacher."};
  const schoolName = schoolAccess?.name ?? String(fd.get("privateSchool")??"").trim().replace(/\s+/g," ");
  if (schoolName.length<2 || schoolName.length>100) return {step:0,error:"Enter your school or college, or Independent learner."};
  const needsProfile = !viewer.profile;
  const username = String(fd.get("username") ?? "").trim();
  if (needsProfile) {
    if (!/^[A-Za-z0-9_]{3,20}$/.test(username))
      return {
        step: 0,
        error:
          "Usernames are 3 to 20 characters: letters, numbers and underscores only.",
      };
  }

  // Once an age range is saved it's locked (a database trigger enforces this too), so don't send it again.
  const { data: existing } = await sb
    .from("learner_details")
    .select("age_band")
    .eq("user_id", viewer.id)
    .maybeSingle();
  const lockedAgeBand = (existing?.age_band as string | null) ?? null;

  const ageBand = String(fd.get("ageBand") ?? "");
  const stage = String(fd.get("stage") ?? "");
  const yearGroup = String(fd.get("yearGroup") ?? "");
  if (!lockedAgeBand && !AGE_BANDS.some((a) => a.id === ageBand))
    return { step: 0, error: "Tell us your age range." };
  if (!STAGES.some((s) => s.id === stage))
    return { step: 0, error: "Choose what you're studying." };
  if (!YEAR_GROUPS.some((y) => y.id === yearGroup))
    return { step: 0, error: "Choose your year group." };

  const careerRoute = String(fd.get("careerRoute") ?? "unsure");
  if (!CAREER_ROUTES.some((r) => r === careerRoute))
    return {
      step: 0,
      error: "Choose your next step, or select still deciding.",
    };
  const subjects: StudySubject[] = [];
  for (const raw of fd.getAll("subject")) {
    const courseId = String(raw);
    const course = COURSES.find((c) => c.id === courseId);
    if (!course || subjects.some((s) => s.courseId === courseId)) continue;
    const board = String(fd.get(`board:${courseId}`) ?? "unsure");
    subjects.push({
      courseId,
      board: (course.boards as string[]).includes(board)
        ? (board as StudySubject["board"])
        : "unsure",
    });
  }
  if (!subjects.length)
    return { step: 1, error: "Choose at least one subject." };
  if (subjects.length > 15)
    return { step: 1, error: "Choose up to 15 subjects." };

  const topicIds = new Set(TOPICS.map((t) => t.id));
  const helpTopics = [...new Set(fd.getAll("helpTopic").map(String))].filter(
    (t) => topicIds.has(t),
  );
  const helpNote =
    String(fd.get("helpNote") ?? "")
      .trim()
      .slice(0, 500) || null;
  const examDateRaw = String(fd.get("examDate") ?? "");
  const examDate = /^\d{4}-\d{2}-\d{2}$/.test(examDateRaw) ? examDateRaw : null;

  if (needsProfile) {
    if (fd.get("age") !== "on")
      return { step: 2, error: "You need to be 13 or over to join." };
    if (fd.get("rules") !== "on")
      return { step: 2, error: "Please agree to the community guidelines." };
    if (fd.get("terms") !== "on")
      return {
        step: 2,
        error: "Please agree to the Terms and Privacy policy.",
      };
    const { error } = await sb
      .from("profiles")
      .insert({ id: viewer.id, username });
    if (error)
      return {
        step: 0,
        error:
          error.code === "23505"
            ? "That username is taken. Try another."
            : "We couldn't create your account. Please try again.",
      };
  }

  const { error: careerError } = await sb.rpc("set_education_state_item", {
    p_namespace: "career",
    p_item: "route",
    p_value: careerRoute,
  });
  if (careerError)
    return {
      step: 0,
      error: "We couldn't save your next-step preference. Please try again.",
    };
  const row = {
    stage,
    year_group: yearGroup,
    subjects,
    help_topics: helpTopics,
    help_note: helpNote,
    exam_date: examDate,
    updated_at: new Date().toISOString(),
  };
  // A plain update when the row exists: an upsert without age_band would trip its NOT NULL check.
  const { error } = lockedAgeBand
    ? await sb.from("learner_details").update(row).eq("user_id", viewer.id)
    : await sb
        .from("learner_details")
        .upsert({ ...row, user_id: viewer.id, age_band: ageBand });
  if (error)
    return { error: "We couldn't save your details. Please try again." };

  // First save only: editing details, or coming back later, never sends it again.
  if (!existing && viewer.email)
    sendEmailLater({ to: viewer.email, ...welcomeEmail(), idempotencyKey: `welcome/${viewer.id}` });

  const {error:schoolError}=await sb.from("private_school").upsert({user_id:viewer.id,school_name:schoolName,updated_at:new Date().toISOString()});
  if(schoolError)return {error:"We could not save your private school details. Please try again."};
  revalidatePath("/dashboard");
  if (fd.get("mode") === "edit")
    return { ok: true, message: "Your details are saved." };
  const dest = safeNext(fd.get("next"));
  if (isLearningDestination(dest)) redirect(dest);
  redirect(`/getting-started?next=${encodeURIComponent(dest)}`);
}

/** Mark the guided first-use tour complete for the signed-in learner. */
export async function completeFirstRunTutorial(fd: FormData) {
  const sb = await getSupabase();
  const viewer = await getViewer();
  if (!sb || !viewer) redirect("/sign-in?next=/getting-started");
  if (!viewer.profile) redirect("/onboarding");
  const { data: details, error: readError } = await sb
    .from("learner_details")
    .select("user_id")
    .eq("user_id", viewer.id)
    .maybeSingle();
  if (readError || !details) redirect("/onboarding");
  const { error } = await sb
    .from("learner_details")
    .update({ tutorial_completed_at: new Date().toISOString() })
    .eq("user_id", viewer.id)
    .is("tutorial_completed_at", null);
  if (error) redirect("/getting-started?error=save");
  const next = safeNext(fd.get("next"));
  revalidatePath("/dashboard");
  redirect(`/personalising?next=${encodeURIComponent(next)}`);
}

/** Sets (or clears) the learner's first exam date from the dashboard. */
export async function setExamDate(
  _: FormState,
  fd: FormData,
): Promise<FormState> {
  const sb = await getSupabase();
  if (!sb) return { error: NOT_CONNECTED };
  const viewer = await getViewer();
  if (!viewer) return { error: "Please sign in again." };
  const raw = String(fd.get("examDate") ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return { error: "Choose a date." };
  const d = new Date(`${raw}T12:00:00`);
  const now = Date.now();
  if (d.getTime() < now - 864e5 || d.getTime() > now + 3 * 365 * 864e5)
    return { error: "Choose a date in the next three years." };
  const { error } = await sb
    .from("learner_details")
    .update({ exam_date: raw, updated_at: new Date().toISOString() })
    .eq("user_id", viewer.id);
  if (error) return { error: "We couldn't save the date. Please try again." };
  revalidatePath("/dashboard");
  return { ok: true, message: "Countdown started." };
}
