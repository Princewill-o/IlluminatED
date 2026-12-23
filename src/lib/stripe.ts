import "server-only";

import Stripe from "stripe";

import catalogue from "./stripe-catalogue.json";

/**
 * Plus and Plus+ Experience subscriptions through Stripe Checkout.
 * Off unless STRIPE_SECRET_KEY, the webhook secret, BILLING_CALLBACK_SECRET and
 * the matching Price are all in place. scripts/setup-stripe.mjs creates the
 * Prices and webhook from the same stripe-catalogue.json these checks use.
 */
const SECRET_KEY = process.env.STRIPE_SECRET_KEY?.trim() || "";

export const stripeLive = /^(sk|rk)_live_/.test(SECRET_KEY);

let client: Stripe | null = null;

export function getStripe(): Stripe | null {
  if (!SECRET_KEY) return null;
  client ??= new Stripe(SECRET_KEY, { timeout: 10_000, maxNetworkRetries: 1 });
  return client;
}

export type PaidTier = "plus" | "plus_experience";
export type BillingCadence = "month" | "year";
export const PAID_TIERS: PaidTier[] = ["plus", "plus_experience"];
export const TIER_NAME: Record<PaidTier, string> = { plus: "Plus", plus_experience: "Plus+ Experience" };

const PRICES = catalogue.prices as { tier: PaidTier; cadence: BillingCadence; amount: number; env: string }[];
const priceFor = (tier: PaidTier, cadence: BillingCadence) => PRICES.find((p) => p.tier === tier && p.cadence === cadence)!;

export const subscriptionPriceId = (tier: PaidTier, cadence: BillingCadence) => process.env[priceFor(tier, cadence).env]?.trim() || "";
export const subscriptionAmount = (tier: PaidTier, cadence: BillingCadence) => priceFor(tier, cadence).amount;
export const subscriptionPriceTier = (priceId: string): PaidTier | undefined =>
  PRICES.find((p) => priceId && process.env[p.env]?.trim() === priceId)?.tier;

/** The Price must be exactly what the site advertises, in the same Stripe mode. */
export const priceMatches = (price: Stripe.Price, tier: PaidTier, cadence: BillingCadence) =>
  price.active &&
  price.unit_amount === subscriptionAmount(tier, cadence) &&
  price.currency === catalogue.currency &&
  price.recurring?.interval === cadence &&
  price.recurring.interval_count === 1 &&
  price.livemode === stripeLive;

const configured = (tier: PaidTier, cadence: BillingCadence) =>
  Boolean(SECRET_KEY && subscriptionPriceId(tier, cadence) && process.env.BILLING_CALLBACK_SECRET?.trim() && process.env.STRIPE_WEBHOOK_SECRET?.trim());

const cache = new Map<string, { ready: boolean; until: number }>();
async function remember(key: string, check: () => Promise<boolean>) {
  const hit = cache.get(key);
  if (hit && hit.until > Date.now()) return hit.ready;
  const ready = await check().catch(() => false);
  cache.set(key, { ready, until: Date.now() + (ready ? 10 * 60_000 : 60_000) });
  return ready;
}

/**
 * Live payments need a live webhook: without one, someone would be charged and
 * never get their plan. A restricted key that can't list webhooks is given the
 * benefit of the doubt, because the signing secret is set.
 */
const webhookReady = () =>
  remember("webhook", async () => {
    if (!stripeLive) return true;
    try {
      const { data } = await getStripe()!.webhookEndpoints.list({ limit: 100 });
      return data.some((w) => w.status === "enabled" && w.url === catalogue.webhook.url && (w.enabled_events.includes("*") || catalogue.webhook.events.every((e) => (w.enabled_events as string[]).includes(e))));
    } catch (error) {
      return (error as { type?: string }).type === "StripePermissionError";
    }
  });

/**
 * True only when this plan can really be bought now: the settings are present,
 * and Stripe confirms the Price. The pricing page and checkout both ask this,
 * so a button is never shown that can't work.
 */
export async function subscriptionCheckoutReady(tier: PaidTier, cadence: BillingCadence): Promise<boolean> {
  if (!configured(tier, cadence)) return false;
  const priceId = subscriptionPriceId(tier, cadence);
  const [price, webhook] = await Promise.all([
    remember(priceId, async () => priceMatches(await getStripe()!.prices.retrieve(priceId), tier, cadence)),
    webhookReady(),
  ]);
  return price && webhook;
}
