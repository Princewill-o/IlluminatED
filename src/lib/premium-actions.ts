"use server";
import { redirect } from "next/navigation";

import { getAccount } from "@/lib/account/server";
import { requireWebCheckout } from "@/lib/native-ios-server";
import { siteOrigin as origin } from "@/lib/site";
import { getSupabase } from "@/lib/social/server";
import { TIER_NAME, getStripe, stripeLive, subscriptionAmount, subscriptionCheckoutReady, subscriptionPriceId, type BillingCadence, type PaidTier } from "@/lib/stripe";

/** Back to the plans, where the message is shown. */
const backToPlans = (error: string) => redirect(`/pricing?error=${error}#plans`);

/** Starts one of the published individual learner plans. */
export async function startSubscriptionCheckout(fd: FormData) {
  await requireWebCheckout();
  const rawTier = fd.get("tier");
  const rawCadence = fd.get("cadence");
  const tier: PaidTier | null = rawTier === "plus" || rawTier === "plus_experience" ? rawTier : null;
  const cadence: BillingCadence | null = rawCadence === "month" || rawCadence === "year" ? rawCadence : null;
  if (!tier || !cadence) return backToPlans("plan");
  const account = await getAccount();
  const sb = await getSupabase();
  if (!account || !sb) redirect(`/sign-in?next=${encodeURIComponent("/pricing#plans")}`);
  if (!account.profile || !account.details) redirect("/onboarding?next=/pricing");
  const under18 = account.details.ageBand !== "18+";
  if (under18 && fd.get("guardian") !== "on") backToPlans("permission");
  if (fd.get("consent") !== "on") backToPlans("consent");
  const stripe = getStripe();
  const priceId = subscriptionPriceId(tier, cadence);
  if (!stripe || !priceId || !(await subscriptionCheckoutReady(tier, cadence))) return backToPlans("unavailable");
  const trialDays = tier === "plus_experience" && fd.get("trial") === "yes" ? 7 : 0;
  try {
    const { data: attempt, error: reserveError } = await sb.rpc("reserve_subscription_checkout", {
      p_live: stripeLive, p_tier: tier, p_cadence: cadence, p_trial_days: trialDays,
    });
    if (reserveError?.message.includes("existing_subscription")) backToPlans("existing");
    if (reserveError?.message.includes("trial_unavailable")) backToPlans("trial");
    if (reserveError || !attempt) backToPlans("checkout");
    if (Boolean(attempt.trial) !== (trialDays === 7)) backToPlans("trial");
    const { data: billing, error: readError } = await sb.from("billing_accounts").select("customer_id").eq("user_id", account.id).eq("livemode", stripeLive).maybeSingle();
    if (readError) throw readError;
    let customer = billing?.customer_id as string | undefined;
    if (!customer) {
      const created = await stripe.customers.create({ ...(account.email ? { email: account.email } : {}), metadata: { user_id: account.id } }, { idempotencyKey: `illuminated-customer-${account.id}` });
      const saved = await sb.rpc("billing_set_customer", { p_user: account.id, p_live: stripeLive, p_customer: created.id, p_secret: process.env.BILLING_CALLBACK_SECRET });
      if (saved.error) throw saved.error;
      customer = created.id;
    }
    const subscriptions = await stripe.subscriptions.list({ customer, status: "all", limit: 100 });
    if (subscriptions.has_more || subscriptions.data.some(subscription => !["canceled", "incomplete_expired"].includes(subscription.status))) backToPlans("existing");
    const paidPrice = `£${(subscriptionAmount(tier, cadence) / 100).toFixed(2)} a ${cadence}`;
    const session = await stripe.checkout.sessions.create({
      mode: "subscription", customer, client_reference_id: account.id,
      integration_identifier: "illumed_student_tiers_2026",
      line_items: [{ price: priceId, quantity: 1 }],
      payment_method_collection: "always",
      subscription_data: { billing_mode: { type: "flexible" }, metadata: { user_id: account.id, tier }, ...(attempt.trial ? { trial_period_days: 7, trial_settings: { end_behavior: { missing_payment_method: "cancel" as const } } } : {}) },
      metadata: { user_id: account.id, tier, guardian_permission: under18 ? "confirmed" : "not_needed", recurring_consent: "accepted", cadence },
      custom_text: { submit: { message: attempt.trial ? `£0 for 7 days, then ${paidPrice}. Cancel before the trial ends to avoid a charge.` : `${TIER_NAME[tier]} is ${paidPrice}, taken automatically until you cancel.` } },
      success_url: `${origin()}/premium/success?session_id={CHECKOUT_SESSION_ID}`, cancel_url: `${origin()}/pricing?cancelled=1#plans`,
    }, { idempotencyKey: `illuminated-subscription-${attempt.id}` });
    redirect(session.url ?? "/pricing?error=checkout#plans");
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    backToPlans("checkout");
  }
}

export async function openBillingPortal() {
  await requireWebCheckout();
  const sb = await getSupabase();
  const account = await getAccount();
  if (!sb || !account) redirect("/sign-in?next=/billing");
  const stripe = getStripe();
  if (!stripe) redirect("/billing?error=portal");
  const { data: sub } = await sb.from("billing_accounts").select("customer_id").eq("user_id", account.id).eq("livemode", stripeLive).maybeSingle();
  let url: string | null = null;
  if (sub?.customer_id) {
    try {
      const portal = await stripe.billingPortal.sessions.create({ customer: sub.customer_id, configuration: process.env.STRIPE_PORTAL_CONFIGURATION_ID || undefined, return_url: `${origin()}/billing` });
      url = portal.url;
    } catch { /* Keep support available if Stripe is temporarily unavailable. */ }
  }
  redirect(url ?? "/billing?error=portal");
}
