/**
 * Sets up Stripe for Plus and Plus+ Experience: products, prices, the webhook
 * and the customer portal. Safe to run again: anything that already matches is
 * kept, and nothing is ever deleted.
 *
 *   STRIPE_SECRET_KEY=sk_test_... node scripts/setup-stripe.mjs            shows the plan, changes nothing
 *   STRIPE_SECRET_KEY=sk_test_... node scripts/setup-stripe.mjs --apply    makes the changes
 *   STRIPE_SECRET_KEY=sk_live_... node scripts/setup-stripe.mjs --live --apply
 *
 * Amounts, names and events come from src/lib/stripe-catalogue.json, the same
 * file checkout and the webhook use. Never put a key in this file.
 */
import fs from "node:fs";
import { pathToFileURL } from "node:url";

import Stripe from "stripe";

const TAG = "illuminated";
export const catalogue = JSON.parse(fs.readFileSync(new URL("../src/lib/stripe-catalogue.json", import.meta.url), "utf8"));

/** Which mode a key is for, or an error if it can't be used as asked. */
export function checkKey(key, { live }) {
  const mode = /^(sk|rk)_(live|test)_[A-Za-z0-9]+$/.exec(key ?? "")?.[2];
  if (!mode) throw new Error("Set STRIPE_SECRET_KEY to a Stripe secret or restricted key (sk_… or rk_…).");
  if (mode === "live" && !live) throw new Error("This is a live key. Add --live if you really mean the live account.");
  if (mode === "test" && live) throw new Error("--live was given, but this is a test key.");
  return mode;
}

const all = async (list) => {
  const out = [];
  for await (const item of list) out.push(item);
  return out;
};

/** Finds or creates everything. With apply: false it only reads. */
export async function setUpStripe(stripe, { apply, log = () => {} }) {
  const env = {};
  const did = (exists, what, id) => log(`${exists ? "keep   " : apply ? "created" : "create "} ${what}${id ? `  ${id}` : ""}`);

  const products = await all(stripe.products.list({ active: true, limit: 100 }));
  const existing = await all(stripe.prices.list({ lookup_keys: catalogue.prices.map((p) => p.lookupKey), limit: 100 }));

  for (const [tier, details] of Object.entries(catalogue.products)) {
    let product = products.find((p) => p.metadata?.app === TAG && p.metadata?.tier === tier);
    const found = Boolean(product);
    if (!product && apply)
      product = await stripe.products.create({ ...details, metadata: { app: TAG, tier } }, { idempotencyKey: `${TAG}-product-${tier}` });
    did(found, `product ${details.name}`, product?.id);

    for (const want of catalogue.prices.filter((p) => p.tier === tier)) {
      const same = existing.find(
        (p) => p.lookup_key === want.lookupKey && p.active && p.unit_amount === want.amount && p.currency === catalogue.currency && p.recurring?.interval === want.cadence && p.recurring.interval_count === 1,
      );
      let price = same;
      // A price's amount can't be edited, so a changed amount makes a new price and moves the lookup key to it.
      if (!price && apply)
        price = await stripe.prices.create(
          { product: product.id, currency: catalogue.currency, unit_amount: want.amount, recurring: { interval: want.cadence }, lookup_key: want.lookupKey, transfer_lookup_key: true, tax_behavior: "inclusive", metadata: { app: TAG, tier } },
          { idempotencyKey: `${TAG}-price-${want.lookupKey}-${want.amount}` },
        );
      did(Boolean(same), `price £${(want.amount / 100).toFixed(2)} a ${want.cadence} (${want.lookupKey})`, price?.id);
      if (price) env[want.env] = price.id;
    }
  }

  const { url, events } = catalogue.webhook;
  const hooks = (await all(stripe.webhookEndpoints.list({ limit: 100 }))).filter((h) => h.url === url);
  const hook = hooks.find((h) => h.status === "enabled") ?? hooks[0];
  let webhookSecret = null;
  if (!hook) {
    did(false, `webhook ${url} (${events.length} events)`);
    if (apply) webhookSecret = (await stripe.webhookEndpoints.create({ url, enabled_events: events, description: "IlluminatED plans", metadata: { app: TAG } })).secret;
  } else {
    const exact = hook.status === "enabled" && hook.enabled_events.length === events.length && events.every((e) => hook.enabled_events.includes(e));
    if (!exact && apply) await stripe.webhookEndpoints.update(hook.id, { enabled_events: events, disabled: false });
    log(`${exact ? "keep   " : apply ? "updated" : "update "} webhook ${url}  ${hook.id}`);
  }

  const configs = await all(stripe.billingPortal.configurations.list({ active: true, limit: 100 }));
  let portal = configs.find((c) => c.metadata?.app === TAG);
  const hadPortal = Boolean(portal);
  if (!portal && apply)
    portal = await stripe.billingPortal.configurations.create({
      business_profile: { headline: "IlluminatED plans", privacy_policy_url: "https://www.illumed.co.uk/privacy", terms_of_service_url: "https://www.illumed.co.uk/terms" },
      default_return_url: "https://www.illumed.co.uk/billing",
      features: {
        customer_update: { enabled: true, allowed_updates: ["email", "address"] },
        invoice_history: { enabled: true },
        payment_method_update: { enabled: true },
        subscription_cancel: { enabled: true, mode: "at_period_end" },
      },
      metadata: { app: TAG },
    });
  did(hadPortal, "customer portal: change card, invoices, cancel at period end", portal?.id);
  if (portal) env.STRIPE_PORTAL_CONFIGURATION_ID = portal.id;

  return { env, webhookSecret, webhookExisted: Boolean(hook) };
}

async function main() {
  const args = process.argv.slice(2);
  const unknown = args.filter((a) => !["--apply", "--live"].includes(a));
  if (unknown.length) throw new Error(`Unknown option: ${unknown.join(" ")}`);
  const apply = args.includes("--apply");
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  const mode = checkKey(key, { live: args.includes("--live") });
  console.log(`Stripe ${mode} mode. ${apply ? "Making changes." : "Dry run: nothing will change. Add --apply to make the changes."}\n`);
  const { env, webhookSecret, webhookExisted } = await setUpStripe(new Stripe(key), { apply, log: (line) => console.log(line) });

  console.log("\nPaste these into Vercel > Project > Settings > Environment Variables (Production), then redeploy:\n");
  for (const { env: name } of catalogue.prices) console.log(`${name}=${env[name] ?? "(made when you run with --apply)"}`);
  console.log(`STRIPE_PORTAL_CONFIGURATION_ID=${env.STRIPE_PORTAL_CONFIGURATION_ID ?? "(made when you run with --apply)"}`);
  if (webhookSecret) {
    console.log(`STRIPE_WEBHOOK_SECRET=${webhookSecret}`);
    console.log("\nWARNING: that webhook secret is private and is shown only this once. Paste it straight into Vercel, then clear this window. Don't send it to anyone.");
  } else {
    console.log(`STRIPE_WEBHOOK_SECRET=${webhookExisted ? "(already made: Stripe > Developers > Webhooks > the endpoint > Signing secret > Reveal)" : "(shown once when you run with --apply)"}`);
  }
  console.log("STRIPE_SECRET_KEY=(the key you ran this with, or a restricted key; see docs/settings-to-do.md)");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
