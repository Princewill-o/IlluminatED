import assert from "node:assert/strict";
import test from "node:test";
import { loadTs } from "./helpers/load-ts.mjs";

const A = loadTs("src/lib/account/auth-errors.ts");

test("Supabase errors become clear problems", () => {
  const cases = [
    [{ code: "email_not_confirmed", message: "Email not confirmed", status: 400 }, "unconfirmed"],
    [{ code: "invalid_credentials", message: "Invalid login credentials", status: 400 }, "credentials"],
    [{ code: "over_email_send_rate_limit", status: 429 }, "rate"],
    [{ message: "For security purposes, you can only request this after 40 seconds." }, "rate"],
    [{ code: "user_already_exists", message: "User already registered", status: 422 }, "exists"],
    [{ code: "weak_password", message: "Password should be at least 8 characters.", status: 422 }, "weak"],
    [{ code: "same_password" }, "same"],
    [{ code: "reauthentication_needed" }, "reauth"],
    [{ code: "signup_disabled" }, "closed"],
    [{ message: "Auth session missing!" }, "expired"],
    [{ message: "boom", status: 500 }, "other"],
    [null, "other"],
  ];
  for (const [error, want] of cases) assert.equal(A.authProblem(error), want, JSON.stringify(error));
  for (const message of Object.values(A.AUTH_MESSAGE)) assert.ok(message.length > 10);
});

test("failed links say why", () => {
  const q = (s) => new URLSearchParams(s);
  assert.equal(A.linkProblem(q("error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired")), "expired");
  assert.equal(A.linkProblem(q("error=access_denied&error_description=The+user+denied")), "cancelled");
  assert.equal(A.linkProblem(q("code=x"), { message: "PKCE code verifier not found in storage" }), "browser");
  assert.equal(A.linkProblem(q("code=x"), { code: "flow_state_expired", message: "expired" }), "expired");
  assert.equal(A.linkProblem(q("")), "failed");
  assert.ok(!A.isLinkProblem("toString") && A.isLinkProblem("expired"));
});

function callback(auth) {
  const route = loadTs("src/app/auth/callback/route.ts", {
    "next/server": { NextResponse: { redirect: (u) => String(u) } },
    "@/lib/social/server": { getSupabase: async () => ({ auth, rpc: async () => ({ data: null }), from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }) }) },
  });
  return (query) => route.GET({ url: `https://www.illumed.co.uk/auth/callback?${query}` });
}

test("the callback always leads somewhere useful", async () => {
  const fails = callback({ exchangeCodeForSession: async () => ({ data: {}, error: { message: "both auth code and code verifier should be non-empty" } }) });
  assert.equal(await fails("error=access_denied&error_code=otp_expired&next=/account/password"), "https://www.illumed.co.uk/sign-in?error=expired&mode=reset");
  assert.equal(await fails("code=abc&next=/pathways"), "https://www.illumed.co.uk/sign-in?error=browser&next=%2Fpathways");
  assert.equal(await fails("message=Confirmation+link+accepted"), "https://www.illumed.co.uk/sign-in?notice=email-step");
  assert.equal(await fails("next=//evil.example"), "https://www.illumed.co.uk/sign-in?error=failed&next=%2Fdashboard");
  const works = callback({ exchangeCodeForSession: async () => ({ data: { user: { id: "u" } }, error: null }) });
  assert.equal(await works("code=abc&next=/pathways"), "https://www.illumed.co.uk/onboarding?next=%2Fpathways");
});

test("Google shows only when a sign-in would really reach Google, and the answer is remembered", async () => {
  const real = globalThis.fetch;
  const ask = async (reply, start_) => {
    let calls = 0;
    const start = start_ ?? { status: 302, location: "https://accounts.google.com/o/oauth2/v2/auth?client_id=x" };
    globalThis.fetch = async (url) => {
      if (String(url).includes("/authorize?")) return { status: start.status, headers: new Headers(start.location ? { location: start.location } : {}) };
      calls++; return reply();
    };
    const { googleEnabled } = loadTs("src/lib/account/providers.ts", { "@/lib/social/config": { SUPABASE_URL: "https://db.test", SUPABASE_KEY: "k" } });
    const first = await googleEnabled();
    assert.equal(await googleEnabled(), first);
    assert.equal(calls, 1);
    return first;
  };
  const json = (body, ok = true) => () => ({ ok, json: async () => body });
  try {
    assert.equal(await ask(json({ external: { google: true } })), true);
    // Switched on with the client secret missing: Supabase answers 400 "missing OAuth secret".
    assert.equal(await ask(json({ external: { google: true } }), { status: 400 }), false);
    assert.equal(await ask(json({ external: { google: true } }), { status: 302, location: "https://www.illumed.co.uk/?error=server_error" }), false);
    assert.equal(await ask(json({ external: { google: false } })), false);
    assert.equal(await ask(json({ external: { google: "yes" } })), false);
    assert.equal(await ask(json({}, false)), false);
    assert.equal(await ask(() => { throw new Error("offline"); }), false);
  } finally { globalThis.fetch = real; }
});
