import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import Stripe from "stripe";
import { catalogue, checkKey, setUpStripe } from "../scripts/setup-stripe.mjs";
import { loadTs } from "./helpers/load-ts.mjs";

const SECRET = "whsec_test_fixture";
const ENV = {
  STRIPE_SECRET_KEY: "sk_test_fixture",
  STRIPE_WEBHOOK_SECRET: SECRET,
  BILLING_CALLBACK_SECRET: "fixture-only-callback-secret-000000000",
  STRIPE_PREMIUM_PRICE_ID: "price_pm",
  STRIPE_PLUS_ANNUAL_PRICE_ID: "price_py",
  STRIPE_PLUS_EXPERIENCE_PRICE_ID: "price_em",
  STRIPE_PLUS_EXPERIENCE_ANNUAL_PRICE_ID: "price_ey",
};
function withEnv(values, fn) {
  const before = { ...process.env };
  for (const k of Object.keys(ENV)) delete process.env[k];
  Object.assign(process.env, values);
  return Promise.resolve(fn()).finally(() => { process.env = before; });
}

const price = (over = {}) => ({ id: "price_pm", active: true, unit_amount: 599, currency: "gbp", livemode: false, recurring: { interval: "month", interval_count: 1 }, ...over });
const subscription = (over = {}) => ({
  id: "sub_1", status: "active", livemode: false, customer: "cus_1", trial_end: null, cancel_at_period_end: false,
  metadata: { user_id: "user-1", tier: "plus" },
  items: { data: [{ price: price(), current_period_end: 1_800_000_000 }] }, ...over,
});

/** The real route and the real signature check, with Stripe's API, the database and email replaced. */
function webhook({ sub = subscription(), recorded = true, owner = "user-1", retrieveFails = false } = {}) {
  const calls = [], emails = [];
  const { getStripe, ...stripeLib } = loadTs("src/lib/stripe.ts");
  const client = getStripe();
  client.subscriptions.retrieve = async () => { if (retrieveFails) throw new Error("down"); return sub; };
  const route = loadTs("src/app/api/stripe/webhook/route.ts", {
    "@/lib/stripe": { ...stripeLib, getStripe: () => client },
    "@/lib/email": { sendEmailLater: (e) => emails.push(e) },
    "@/lib/social/config": { SUPABASE_URL: "https://db.test", SUPABASE_KEY: "key" },
    "@supabase/supabase-js": { createClient: () => ({ rpc: async (name, args) => { calls.push({ name, args }); return name === "billing_owner" ? { data: owner, error: null } : { data: recorded, error: null }; } }) },
  });
  const send = (type, object, { secret = SECRET, livemode = false } = {}) => {
    const payload = JSON.stringify({ id: "evt_1", object: "event", type, livemode, created: 1_798_000_000, data: { object } });
    const signature = Stripe.webhooks.generateTestHeaderString({ payload, secret });
    return route.POST(new Request("https://www.illumed.co.uk/api/stripe/webhook", { method: "POST", body: payload, headers: { "stripe-signature": signature } }));
  };
  return { route, send, calls, emails, sync: () => calls.find((c) => c.name === "sync_billing_account")?.args };
}
const invoice = (over = {}) => ({
  id: "in_1", number: "SAMPLE-0001", customer_email: "learner@school.test", amount_paid: 599, amount_due: 599, currency: "gbp", attempt_count: 1, billing_reason: "subscription_cycle",
  next_payment_attempt: 1_798_300_000, status_transitions: { paid_at: 1_798_000_000 }, parent: { subscription_details: { subscription: "sub_1" } }, ...over,
});

test("webhook rejects missing, forged and wrong-mode events before touching the database", () => withEnv(ENV, async () => {
  const h = webhook();
  const missing = await h.route.POST(new Request("https://x.test", { method: "POST", body: "{}" }));
  assert.equal(missing.status, 400);
  assert.equal((await h.send("invoice.paid", invoice(), { secret: "whsec_other" })).status, 400);
  assert.equal((await h.send("invoice.paid", invoice(), { livemode: true })).status, 400);
  assert.equal(h.calls.length, 0);
  assert.equal(h.emails.length, 0);
}));

test("a renewal records the plan and sends one receipt, keyed by invoice", () => withEnv(ENV, async () => {
  const h = webhook();
  assert.equal((await h.send("invoice.paid", invoice())).status, 200);
  assert.equal(h.sync().p_tier, "plus");
  assert.equal(h.sync().p_user, "user-1");
  assert.equal(h.sync().p_paid_at, new Date(1_798_000_000_000).toISOString());
  assert.equal(h.emails.length, 1);
  assert.equal(h.emails[0].to, "learner@school.test");
  assert.equal(h.emails[0].idempotencyKey, "receipt/in_1");
  assert.match(h.emails[0].subject, /£5\.99/);
  await h.send("invoice.paid", invoice());
  assert.equal(h.emails[1].idempotencyKey, h.emails[0].idempotencyKey);
}));

test("starting a paid plan sends one email in total, and so does starting a trial", () => withEnv(ENV, async () => {
  const session = { id: "cs_1", mode: "subscription", subscription: "sub_1", customer_details: { email: "learner@school.test" } };
  const paid = webhook();
  await paid.send("customer.subscription.created", { id: "sub_1" });
  await paid.send("checkout.session.completed", session);
  await paid.send("invoice.paid", invoice({ billing_reason: "subscription_create" }));
  assert.deepEqual(paid.emails.map((e) => e.subject), ["Your Plus plan has started"]);

  const trial = webhook({ sub: subscription({ status: "trialing", trial_end: 1_798_600_000, metadata: { user_id: "user-1", tier: "plus_experience" }, items: { data: [{ price: price({ id: "price_em", unit_amount: 1299 }), current_period_end: 1_798_600_000 }] } }) });
  await trial.send("checkout.session.completed", session);
  await trial.send("invoice.paid", invoice({ amount_paid: 0, billing_reason: "subscription_create" }));
  assert.equal(trial.sync().p_tier, "plus_experience");
  assert.equal(trial.calls.filter((c) => c.name === "sync_billing_account").at(-1).args.p_paid_at, null, "a £0 trial invoice is not a payment");
  assert.deepEqual(trial.emails.map((e) => e.subject), ["Your Plus+ Experience trial has started"]);
}));

test("a failed renewal tells the learner once per attempt; a declined checkout does not", () => withEnv(ENV, async () => {
  const h = webhook({ sub: subscription({ status: "past_due" }) });
  await h.send("invoice.payment_failed", invoice({ billing_reason: "subscription_create" }));
  assert.equal(h.emails.length, 0);
  await h.send("invoice.payment_failed", invoice({ attempt_count: 2 }));
  assert.equal(h.emails[0].idempotencyKey, "payment-failed/in_1/2");
  assert.equal(h.sync().p_status, "past_due");
}));

test("Stripe is asked to retry when a plan can't be recorded, and no email goes out", () => withEnv(ENV, async () => {
  for (const h of [webhook({ recorded: false }), webhook({ retrieveFails: true }), webhook({ sub: subscription({ items: { data: [{ price: price({ id: "price_unknown" }), current_period_end: 1 }] } }) })]) {
    assert.equal((await h.send("invoice.paid", invoice())).status, 500);
    assert.equal(h.emails.length, 0);
  }
}));

test("other products, unknown customers and finished old subscriptions are ignored without retries", () => withEnv(ENV, async () => {
  const other = webhook({ sub: subscription({ metadata: {}, items: { data: [{ price: price({ id: "price_shop" }), current_period_end: 1 }] } }) });
  assert.equal((await other.send("invoice.paid", invoice())).status, 200);
  assert.equal(other.calls.length, 0);
  const unknown = webhook({ owner: null });
  assert.equal((await unknown.send("invoice.paid", invoice())).status, 200);
  assert.equal(unknown.sync(), undefined);
  const old = webhook({ recorded: false, sub: subscription({ status: "canceled" }) });
  assert.equal((await old.send("customer.subscription.deleted", { id: "sub_1" })).status, 200);
  const oneOff = webhook();
  assert.equal((await oneOff.send("checkout.session.completed", { id: "cs_2", mode: "payment", metadata: { request_id: "7" } })).status, 200);
  assert.equal(oneOff.calls.length, 0);
  assert.equal(unknown.emails.length + other.emails.length + oneOff.emails.length, 0);
}));

test("the webhook handles exactly the events the setup script subscribes to", () => {
  const source = fs.readFileSync("src/app/api/stripe/webhook/route.ts", "utf8");
  const handled = [...source.matchAll(/case "([a-z_.]+)":/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(handled)].sort(), [...catalogue.webhook.events].sort());
});

test("checkout is offered only when Stripe confirms the exact price", () => withEnv(ENV, async () => {
  const ready = async (over, tier = "plus", cadence = "month") => {
    const S = loadTs("src/lib/stripe.ts");
    S.getStripe().prices.retrieve = async () => { if (over === "missing") throw new Error("No such price"); return price(over); };
    return S.subscriptionCheckoutReady(tier, cadence);
  };
  assert.equal(await ready({}), true);
  assert.equal(await ready({}, "plus", "year"), false);
  for (const bad of ["missing", { unit_amount: 499 }, { active: false }, { currency: "usd" }, { livemode: true }, { recurring: { interval: "month", interval_count: 3 } }])
    assert.equal(await ready(bad), false, JSON.stringify(bad));
  delete process.env.STRIPE_WEBHOOK_SECRET;
  assert.equal(await ready({}), false);
}));

test("live checkout stays shut without a live webhook, and never needs an AI token", () => withEnv({ ...ENV, STRIPE_SECRET_KEY: "sk_live_fixture" }, async () => {
  const ready = async (list) => {
    const S = loadTs("src/lib/stripe.ts");
    S.getStripe().prices.retrieve = async () => price({ livemode: true });
    S.getStripe().webhookEndpoints.list = list;
    return S.subscriptionCheckoutReady("plus", "month");
  };
  const hook = { status: "enabled", url: catalogue.webhook.url, enabled_events: catalogue.webhook.events };
  assert.equal(process.env.HF_TOKEN, undefined);
  assert.equal(await ready(async () => ({ data: [hook] })), true);
  assert.equal(await ready(async () => ({ data: [] })), false);
  assert.equal(await ready(async () => ({ data: [{ ...hook, url: "https://illumed.co.uk/api/stripe/webhook" }] })), false, "the bare domain redirects, and Stripe doesn't follow redirects");
  assert.equal(await ready(async () => { throw new Stripe.errors.StripePermissionError({ message: "restricted" }); }), true);
  assert.equal(await ready(async () => { throw new Error("network"); }), false);
}));

test("advertised prices match what Stripe will charge", () => {
  const { planById } = loadTs("src/lib/plans.ts");
  for (const p of catalogue.prices) {
    const plan = planById(p.tier);
    assert.equal(p.cadence === "month" ? plan.monthly : plan.yearly, `£${(p.amount / 100).toFixed(2)}`);
  }
  const words = JSON.stringify(loadTs("src/lib/plans.ts").PLANS);
  for (const gone of ["Tiggy", "flashcard", "quiz", "tutor", "worked solutions"]) assert.ok(!words.includes(gone), gone);
});

// ── scripts/setup-stripe.mjs, against an in-memory account ──
function fakeStripe() {
  const db = { products: [], prices: [], hooks: [], portals: [] };
  let n = 0, writes = 0;
  const list = (rows) => async function* () { yield* rows(); }();
  const add = (rows, prefix, extra = {}) => async (data) => { writes++; const row = { id: `${prefix}_${++n}`, active: true, ...data, ...extra }; rows.push(row); return row; };
  return {
    db, writes: () => writes,
    products: { list: () => list(() => db.products), create: add(db.products, "prod") },
    prices: {
      list: ({ lookup_keys }) => list(() => db.prices.filter((p) => lookup_keys.includes(p.lookup_key))),
      create: async (d) => { db.prices.forEach((p) => { if (p.lookup_key === d.lookup_key) p.lookup_key = null; }); return add(db.prices, "price")({ ...d, recurring: { ...d.recurring, interval_count: 1 } }); },
    },
    webhookEndpoints: {
      list: () => list(() => db.hooks),
      create: async (d) => { const row = await add(db.hooks, "we", { status: "enabled" })(d); return { ...row, secret: "whsec_new" }; },
      update: async (id, d) => { writes++; return Object.assign(db.hooks.find((h) => h.id === id), { enabled_events: d.enabled_events, status: "enabled" }); },
    },
    billingPortal: { configurations: { list: () => list(() => db.portals), create: add(db.portals, "bpc") } },
  };
}

test("setup script: a dry run changes nothing, and applying twice creates everything once", async () => {
  const s = fakeStripe();
  await setUpStripe(s, { apply: false });
  assert.equal(s.writes(), 0);
  const first = await setUpStripe(s, { apply: true });
  assert.equal(first.webhookSecret, "whsec_new");
  assert.deepEqual(Object.keys(first.env).sort(), [...catalogue.prices.map((p) => p.env), "STRIPE_PORTAL_CONFIGURATION_ID"].sort());
  assert.deepEqual(s.db.hooks[0].enabled_events, catalogue.webhook.events);
  const writes = s.writes();
  const second = await setUpStripe(s, { apply: true });
  assert.equal(s.writes(), writes);
  assert.deepEqual(second.env, first.env);
  assert.equal(second.webhookSecret, null);
  // A price edited by hand is replaced; a webhook missing an event is repaired.
  s.db.prices[0].unit_amount = 1;
  s.db.hooks[0].enabled_events = ["invoice.paid"];
  const third = await setUpStripe(s, { apply: true });
  assert.notEqual(third.env.STRIPE_PREMIUM_PRICE_ID, first.env.STRIPE_PREMIUM_PRICE_ID);
  assert.deepEqual(s.db.hooks[0].enabled_events, catalogue.webhook.events);
});

test("setup script: refuses live keys without --live, and anything that isn't a key", () => {
  assert.equal(checkKey("sk_test_abc", {}), "test");
  assert.throws(() => checkKey("sk_live_abc", {}), /--live/);
  assert.equal(checkKey("rk_live_abc", { live: true }), "live");
  assert.throws(() => checkKey("sk_test_abc", { live: true }), /test key/);
  for (const bad of [undefined, "", "pk_live_abc", "whsec_abc"]) assert.throws(() => checkKey(bad, {}), /STRIPE_SECRET_KEY/);
});
