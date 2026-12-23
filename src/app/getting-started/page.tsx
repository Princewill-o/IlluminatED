import { redirect } from "next/navigation";

import type { Metadata } from "next";

import { FirstRunTutorial } from "@/components/account/first-run-tutorial";
import { safeNext } from "@/lib/account/paths";
import { getAccount } from "@/lib/account/server";

export const metadata: Metadata = { title: "Welcome" };
export const dynamic = "force-dynamic";

export default async function GettingStartedPage({ searchParams }: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const sp = await searchParams;
  const requested = safeNext(sp.next);
  const next = ["/getting-started", "/personalising", "/onboarding"].some((path) => requested.startsWith(path))
    ? "/games"
    : requested;
  const account = await getAccount();
  if (!account) redirect(`/sign-in?next=${encodeURIComponent("/getting-started")}`);
  if (!account.profile || !account.details)
    redirect(`/onboarding?next=${encodeURIComponent(next)}`);
  if (account.tutorialCompleted) redirect(next);

  return <FirstRunTutorial
    name={account.profile.username}
    next={next}
    saveError={sp.error === "save"}
  />;
}
