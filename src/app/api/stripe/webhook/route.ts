import { type NextRequest, NextResponse } from "next/server";

import { type SupabaseClient, createClient } from "@supabase/supabase-js";
import type Stripe from "stripe";

import { billingEmail } from "@/lib/billing-emails";
import { sendEmailLater } from "@/lib/email";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/social/config";
import { TIER_NAME, getStripe, stripeLive, subscriptionPriceTier } from "@/lib/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Synced = { ok: boolean; sub?: Stripe.Subscription; item?: Stripe.SubscriptionItem; plan?: string };

/**
 * Writes the subscription's current state (always re-read from Stripe, so
 * events arriving out of order can't leave a stale plan behind).
 * ok: false means it couldn't be recorded and Stripe should retry.
 * sub is set only when a learner's plan was really recorded.
 */
async function syncSubscription(
  stripe: Stripe,
  sb: SupabaseClient,
  callbackSecret: string,
  subscriptionId: string,
  paidAt?: number | null,
): Promise<Synced> {
  let sub: Stripe.Subscription;
  try {
    sub = await stripe.subscriptions.retrieve(subscriptionId);
  } catch {
    return { ok: false };
  }
  const items = sub.items?.data ?? [];
  const item = items.find((i) => i.price?.id && subscriptionPriceTier(i.price.id));
  const tier = item && subscriptionPriceTier(item.price.id);
  if (!item || !tier) {
    // A different Stripe product never grants learner access. But one of our own
    // plans with a Price we don't know means a setting is wrong and someone has
    // paid for nothing: fail, so Stripe retries and shows it in its dashboard.
    if (!sub.metadata?.tier || !sub.metadata.user_id) return { ok: true };
    // eslint-disable-next-line no-console
    console.error("Paid plan has an unknown Stripe price. Check the STRIPE_*_PRICE_ID settings.");
    return { ok: false };
  }

  const periodEnd = items
    .map((i) => i.current_period_end)
    .filter((n): n is number => typeof n === "number")
    .sort((a, b) => b - a)[0];
  const customer =
    typeof sub.customer === "string" ? sub.customer : sub.customer?.id;
  if (sub.livemode !== stripeLive || !customer) return { ok: true };
  const owner = await sb.rpc("billing_owner", { p_customer: customer, p_live: sub.livemode, p_secret: callbackSecret });
  if (owner.error) return { ok: false };
  if (!owner.data) return { ok: true }; // Unmapped customers never grant account access.
  const { data: recorded, error } = await sb.rpc("sync_billing_account", {
    p_user: owner.data, p_live: sub.livemode, p_customer: customer,
    p_subscription: sub.id, p_status: sub.status,
    p_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
    p_trial_end: sub.trial_end ? new Date(sub.trial_end * 1000).toISOString() : null,
    p_cancel: sub.cancel_at_period_end,
    p_paid_at: paidAt ? new Date(paidAt * 1000).toISOString() : null,
    p_tier: tier,
    p_secret: callbackSecret,
  });
  if (!error && recorded === false && ["canceled", "incomplete_expired"].includes(sub.status))
    return { ok: true }; // An old, finished subscription; the account already has a newer one.
  if (error || recorded !== true) {
    // eslint-disable-next-line no-console
    console.error("Billing subscription sync failed");
    return { ok: false };
  }
  return { ok: true, sub, item, plan: TIER_NAME[tier] };
}

/** The subscription an event is about, or null if it isn't about one. */
function subscriptionOf(event: Stripe.Event): { id: string; paidAt?: number | null } | null {
  switch (event.type) {
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      return { id: event.data.object.id };
    case "checkout.session.completed": {
      const session = event.data.object;
      const id = typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
      return session.mode === "subscription" && id ? { id } : null;
    }
    case "invoice.paid":
    case "invoice.payment_failed": {
      const invoice = event.data.object;
      const ref = invoice.parent?.subscription_details?.subscription;
      const id = typeof ref === "string" ? ref : ref?.id;
      const paidAt = event.type === "invoice.paid" && invoice.amount_paid > 0 ? invoice.status_transitions.paid_at : null;
      return id ? { id, paidAt } : null;
    }
    default:
      return null;
  }
}

/**
 * Stripe calls this when a Checkout finishes, a subscription changes or an
 * invoice is paid or fails. Plans are recorded through sync_billing_account,
 * which only accepts BILLING_CALLBACK_SECRET. No service role key is used.
 * The events to subscribe to are listed in src/lib/stripe-catalogue.json.
 */
export async function POST(req: NextRequest) {
  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  const callbackSecret = process.env.BILLING_CALLBACK_SECRET?.trim();
  if (
    !stripe ||
    !webhookSecret ||
    !callbackSecret ||
    !SUPABASE_URL ||
    !SUPABASE_KEY
  )
    return NextResponse.json(
      { error: "Payments aren't configured." },
      { status: 503 },
    );

  const signature = req.headers.get("stripe-signature");
  if (!signature)
    return NextResponse.json({ error: "Missing signature." }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      await req.text(),
      signature,
      webhookSecret,
    );
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }
  if (event.livemode !== stripeLive)
    return NextResponse.json({ error: "Wrong payment environment." }, { status: 400 });

  const target = subscriptionOf(event);
  if (!target) return NextResponse.json({ received: true });

  const sb = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const synced = await syncSubscription(stripe, sb, callbackSecret, target.id, target.paidAt);
  if (!synced.ok) return NextResponse.json({ error: "Not recorded." }, { status: 500 });

  if (synced.sub && synced.item && synced.plan) {
    try {
      const email = billingEmail(event, synced.sub, synced.item, synced.plan);
      if (email) sendEmailLater(email);
    } catch {
      // The plan is recorded; an email must never make Stripe retry.
    }
  }
  return NextResponse.json({ received: true });
}
