import Link from "next/link";

import { CheckCircle2, Clock3, Sparkles } from "lucide-react";
import type { Metadata } from "next";

import { ActivationRefresh } from "./activation-refresh";

import { requireAccount } from "@/lib/account/server";
import { getBilling } from "@/lib/billing";
import { confirmedSubscription } from "@/lib/checkout-confirmation";
import { TIER_NAME, getStripe, stripeLive, subscriptionPriceTier } from "@/lib/stripe";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Your plan",
  robots: { index: false, follow: false },
};

export default async function PremiumSuccess({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const params = await searchParams;
  const sessionId =
    typeof params.session_id === "string" &&
    /^cs_(test_|live_)?[A-Za-z0-9]{10,250}$/.test(params.session_id)
      ? params.session_id
      : null;
  const path = `/premium/success${sessionId ? `?session_id=${encodeURIComponent(sessionId)}` : ""}`;
  const account = await requireAccount(path);
  let billing: Awaited<ReturnType<typeof getBilling>> = null;
  let subscription: ReturnType<typeof confirmedSubscription> = null;
  let plan = "your plan";
  let price = "";
  try {
    billing = await getBilling(account.id);
    const stripe = getStripe();
    if (stripe && sessionId) {
      const session = await stripe.checkout.sessions.retrieve(sessionId, {
        expand: ["subscription"],
      });
      // Any of our four prices counts: monthly or yearly, Plus or Plus+ Experience.
      const item =
        session.subscription && typeof session.subscription !== "string"
          ? session.subscription.items.data.find((i) => subscriptionPriceTier(i.price.id))
          : undefined;
      if (item) {
        plan = TIER_NAME[subscriptionPriceTier(item.price.id)!];
        price = `£${((item.price.unit_amount ?? 0) / 100).toFixed(2)} a ${item.price.recurring?.interval === "year" ? "year" : "month"}`;
      }
      subscription = confirmedSubscription(
        session,
        account.id,
        billing?.customer_id,
        item?.price.id ?? "",
        stripeLive,
      );
    }
  } catch {
    /* Never show payment or customer details when verification is unavailable. */
  }
  const verified = Boolean(subscription);
  const trial = subscription?.status === "trialing";
  const activated =
    stripeLive &&
    verified &&
    billing?.subscription_id === subscription?.id &&
    billing?.status === subscription?.status;
  const date = subscription?.trial_end
    ? new Date(subscription.trial_end * 1000).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Europe/London",
      })
    : null;
  const title = !verified
    ? "Let’s check your plan"
    : !stripeLive
      ? "Test checkout complete"
      : trial
        ? `Your ${plan} trial has started`
        : `Welcome to ${plan}`;

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <section className="overflow-hidden rounded-3xl border border-blue-200 bg-white text-slate-900 shadow-xl">
        <div className="bg-gradient-to-br from-blue-700 to-indigo-900 px-8 py-10 text-white">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold">
            <Sparkles size={16} /> IlluminatED plans
          </span>
          <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
          <p className="mt-4 text-blue-100">
            {verified
              ? "Thank you. Here’s what happens next."
              : "We can’t see a finished checkout for this account yet. Check Billing for your current plan."}
          </p>
        </div>
        <div className="space-y-6 p-8">
          {verified && (
            <div className="flex gap-3 rounded-2xl bg-blue-50 p-5">
              {activated ? (
                <CheckCircle2 className="shrink-0 text-blue-700" />
              ) : (
                <Clock3 className="shrink-0 text-blue-700" />
              )}
              <div>
                <h2 className="font-semibold">
                  {!stripeLive
                    ? "Sandbox confirmation"
                    : activated
                      ? "It’s ready to use"
                      : "Stripe confirmed your checkout"}
                </h2>
                <p className="mt-2 text-sm text-slate-700">
                  {!stripeLive
                    ? "This was a test checkout. No real payment was taken and it doesn’t unlock a real plan."
                    : activated
                      ? "Your extras are switched on in IllumWorld."
                      : "This usually takes a few seconds. Your extras switch on as soon as it reaches your account."}
                </p>
                {stripeLive && !activated && <ActivationRefresh />}
              </div>
            </div>
          )}
          {verified && (
            <div className="rounded-2xl border border-slate-200 p-5">
              <h2 className="font-semibold">
                {trial
                  ? "Your trial and upcoming billing"
                  : "Your plan"}
              </h2>
              <p className="mt-2 text-sm text-slate-700">
                {trial
                  ? `£0 during your trial${date ? `, which ends on ${date}` : ""}. After that it’s ${price}, taken automatically unless you cancel before it ends.`
                  : `${plan} is ${price}. Your renewal date, invoices and card are in Billing.`}
              </p>
              <p className="mt-2 text-sm text-slate-700">
                {subscription?.cancel_at_period_end
                  ? "Your subscription is set to cancel at the end of its current period."
                  : "You can manage or cancel your subscription through Billing."}
              </p>
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            <Link
              href={activated ? "/world" : "/billing"}
              className="rounded-xl bg-blue-700 px-6 py-3 font-semibold text-white"
            >
              {activated ? "Open IllumWorld" : "View billing status"}
            </Link>
            <Link
              href={activated ? "/billing" : path}
              className="rounded-xl border border-slate-300 px-6 py-3 font-semibold"
            >
              {activated ? "Manage subscription" : "Check again"}
            </Link>
          </div>
          <p className="text-sm text-slate-600">
            Need help?{" "}
            <Link href="/contact" className="underline">
              Contact our support team
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
