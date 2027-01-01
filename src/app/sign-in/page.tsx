import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";

import type { Metadata } from "next";

import { SignInForm } from "@/components/account/sign-in-form";
import { ProductMark } from "@/components/products/product-brand";
import { LINK_MESSAGE, isLinkProblem } from "@/lib/account/auth-errors";
import { safeNext } from "@/lib/account/paths";
import { appleEnabled, googleEnabled } from "@/lib/account/providers";
import { PRODUCTS, isLearningDestination } from "@/lib/learning/products";
import { isNativeIOS, nativeAppleSignIn } from "@/lib/native-ios";
import { socialConfigured } from "@/lib/social/config";
import { getViewer } from "@/lib/social/server";

export const metadata: Metadata = { title: "Sign in to IlluminatED", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string; mode?: string; notice?: string }> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next, "/tiggy-study/index.html");
  const study = next === "/tiggy-study/index.html" || next === "/tiggy";
  const viewer = await getViewer();
  const emailStep = sp.notice === "email-step";
  if (viewer && !emailStep) redirect(viewer.profile || !isLearningDestination(next) ? next : `/onboarding?next=${encodeURIComponent(next)}`);
  // Google refuses to sign people in inside an app's own web view.
  const agent = (await headers()).get("user-agent");
  const native = isNativeIOS(agent);
  const apple = nativeAppleSignIn(agent) && (await appleEnabled());
  const google = !native && (await googleEnabled());
  const mode = sp.mode === "sign-up" || sp.mode === "reset" || sp.mode === "link" ? sp.mode : "sign-in";
  if (emailStep)
    return <div className="mx-auto max-w-xl px-4 py-16 sm:px-6"><h1 className="text-4xl font-semibold tracking-tight">One more step</h1><p className="mt-5 leading-7 text-muted-foreground">That link worked. We also emailed your other address. Open the link in that email to finish changing your email. Until then, keep using your current one.</p><Link href={viewer ? "/dashboard/settings" : "/sign-in"} className="mt-7 inline-flex min-h-11 items-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground">{viewer ? "Back to your details" : "Sign in"}</Link></div>;
  // In the iPhone app, held sideways, the form has to be the first thing on the screen.
  if (native)
    return <div className="mx-auto max-w-lg px-4 py-5"><h1 className="text-2xl font-extrabold tracking-tight">{mode === "sign-up" ? "Create your account" : "Sign in"}</h1>
      {sp.error && <p role="alert" className="mt-3 rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-sm leading-6">{LINK_MESSAGE[isLinkProblem(sp.error) ? sp.error : "failed"]}</p>}
      <div className="mt-4"><SignInForm next={next} disabled={!socialConfigured} apple={apple} initialMode={mode} /></div>
      <p className="mt-5 text-sm text-muted-foreground">Accounts are for ages 13 and over. Read our <Link href="/privacy" className="underline">privacy policy</Link> and <Link href="/terms" className="underline">terms</Link>.</p></div>;
  return <div className="mx-auto grid max-w-5xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2">
    <div><p className="text-sm font-semibold text-muted-foreground">ILLUMINATED LEARNING</p><h1 className="mt-4 text-4xl font-semibold tracking-tight">{study ? "Study with Tiggy" : "Welcome to IlluminatED"}</h1><p className="mt-5 leading-7 text-muted-foreground">{study ? "Sign in to open your study dashboard. Your notes and marks are saved in this browser." : "Use your IlluminatED account to continue."}</p><p className="mt-3 text-sm text-muted-foreground">New here? Create a free account. Accounts are for ages 13 and over.</p>
      {sp.error && <p role="alert" className="mt-5 rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm leading-6">{LINK_MESSAGE[isLinkProblem(sp.error) ? sp.error : "failed"]}</p>}
      {!socialConfigured && <p className="mt-5 text-sm">Accounts are not connected in this preview.</p>}
      <div className="mt-7"><SignInForm next={next} disabled={!socialConfigured} google={google} initialMode={mode} /></div>
    </div>
    <aside className="rounded-3xl border-2 border-[#1d1a4a] bg-card p-7 shadow-[5px_5px_0_#1d1a4a] dark:border-white/75 dark:shadow-[5px_5px_0_rgba(179,175,255,0.4)]"><h2 className="text-xl font-semibold">{study ? "Your study space" : "Your learning tools"}</h2>{study ? <p className="mt-6">Add a module and feed Tiggy your lecture slides. You can check your grade target even before you start practising.</p> : <ul className="mt-6 space-y-5">{PRODUCTS.filter(p=>p.id!=="world").map(p => <li key={p.id} className="flex gap-3"><ProductMark product={p.id} className="size-11" /><span><Link href={p.path} className="font-semibold">{p.name}</Link><span className="mt-1 block text-sm leading-6 text-muted-foreground">{p.label}</span></span></li>)}</ul>}<p className="mt-7 border-t pt-5 text-sm leading-7 text-muted-foreground">{!study && <>Teachers manage classes and assignments through the <Link href="/school" className="font-semibold underline">school dashboard</Link>. </>}Read our <Link href="/privacy" className="underline">privacy policy</Link> and <Link href="/terms" className="underline">terms</Link>.</p></aside>
  </div>;
}
