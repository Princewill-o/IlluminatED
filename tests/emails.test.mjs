import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import test from "node:test";
import { loadTs } from "./helpers/load-ts.mjs";

const L = loadTs("src/lib/email-layout.ts");
const M = loadTs("src/lib/email-messages.ts");

const MESSAGES = {
  welcome: M.welcomeEmail(),
  demo: M.demoConfirmationEmail({ name: "Sam Example", employer: false }),
  code: M.employerCodeEmail("Example Ltd", "042917"),
  guardian: M.guardianApprovalEmail("sample", "https://www.illumed.co.uk/guardian/messages?token=a&b=c"),
  pathway: M.certificateEmail({ kind: "pathway", title: "Data Analyst", href: "https://www.illumed.co.uk/pathways/data-analyst" }),
  simulation: M.certificateEmail({ kind: "simulation", title: "Data Analyst", href: "https://www.illumed.co.uk/world/my-work" }),
  trial: M.trialStartedEmail({ plan: "Plus+ Experience", price: "£12.99 a month", trialEnd: "30 December 2026" }),
  receipt: M.receiptEmail({ plan: "Plus", price: "£5.99 a month", amount: "£5.99", paidOn: "1 January 2027", number: null, renews: null, first: false }),
  failed: M.paymentFailedEmail({ plan: "Plus", amount: "£5.99", nextTry: null }),
};

test("every message has a subject, preview line, plain text, help link and at most one button", () => {
  for (const [name, m] of Object.entries(MESSAGES)) {
    const html = L.renderEmailHtml(m.subject, m.content);
    const text = L.renderEmailText(m.content);
    assert.ok(m.subject.length > 5 && m.subject.length <= 70, name);
    assert.ok(html.includes(`<title>${L.escapeHtml(m.subject)}</title>`), name);
    assert.ok(m.content.preheader, name);
    assert.ok((html.match(/class="button"/g) ?? []).length <= 1, name);
    assert.ok(html.includes("https://www.illumed.co.uk/contact") && text.includes("https://www.illumed.co.uk/contact"), name);
    if (m.content.button) assert.ok(text.includes(m.content.button.href), name);
    if (m.content.code) assert.ok(text.includes(m.content.code), name);
    // What Outlook and Gmail can't show, and what Supabase strips.
    assert.ok(!/<script|<link|display:\s*(flex|grid)|<!--|url\(/i.test(html), name);
    // Under Gmail's 102 KB cut-off.
    assert.ok(Buffer.byteLength(html) < 60_000, name);
    for (const [, src] of html.matchAll(/<img[^>]+src="([^"]+)"/g)) assert.match(src, /^https:\/\/www\.illumed\.co\.uk\//);
  }
  assert.ok(fs.existsSync(`public${new URL(L.EMAIL_LOGO).pathname}`));
});

test("text is escaped, and only safe links are kept", () => {
  const html = L.renderEmailHtml("<b>", { heading: "<script>alert(1)</script>", paragraphs: ['"><img src=x>', "See https://example.org/a?b=1&c=2."], button: { label: "Go", href: "javascript:alert(1)" } });
  assert.ok(!html.includes("<script>") && !html.includes("<img src=x") && !html.includes("javascript:"));
  assert.ok(html.includes('href="https://example.org/a?b=1&amp;c=2"'), "the full stop stays outside the link");
});

test("older plain-text emails are branded without changing the caller", () => {
  const c = L.contentFromText("New contact", "Someone wrote in.\n\nOpen it on IlluminatED:\nhttps://www.illumed.co.uk/social/moderation");
  assert.deepEqual(c.paragraphs, ["Someone wrote in.", "Open it on IlluminatED:"]);
  assert.equal(c.button.href, "https://www.illumed.co.uk/social/moderation");
});

test("a public form can't put words in our emails", () => {
  assert.equal(M.firstName("Sam Example"), "Sam");
  assert.equal(M.firstName("Zoë"), "Zoë");
  for (const bad of ["https://spam.example", "WIN£££", "", "x".repeat(60), "a.b@c.d"]) assert.equal(M.firstName(bad), null);
  const m = M.demoConfirmationEmail({ name: "http://spam.example buy", employer: false });
  assert.ok(!JSON.stringify(m).includes("spam"));
});

test("Supabase templates match the layout and keep their variables", () => {
  execFileSync("node", ["scripts/build-email-templates.mjs", "--check"]);
  const read = (n) => fs.readFileSync(`supabase/email-templates/${n}.html`, "utf8");
  for (const n of ["confirmation", "magic-link", "recovery", "email-change", "invite"]) assert.equal(read(n).split("{{ .ConfirmationURL }}").length, 4, n);
  assert.ok(read("reauthentication").includes("{{ .Token }}"));
});

/** The real sender with Resend replaced. */
async function sender(env, run) {
  const before = { ...process.env }, realFetch = globalThis.fetch, sent = [], later = [];
  Object.assign(process.env, env);
  globalThis.fetch = async (url, init) => { sent.push({ url, headers: init.headers, body: JSON.parse(init.body) }); if (env.FAIL) throw new Error("offline"); return { ok: true, status: 200 }; };
  try {
    await run(loadTs("src/lib/email.ts", { "next/server": { after: (fn) => later.push(fn) } }), sent, later);
  } finally { process.env = before; globalThis.fetch = realFetch; }
}
const ON = { RESEND_API_KEY: "re_fixture", EMAIL_FROM: "IlluminatED <hello@illumed.co.uk>" };

test("sending: branded HTML and text, reply-to, idempotency key, clean subject", () =>
  sender(ON, async (E, sent) => {
    assert.equal(await E.sendEmail({ to: "a@school.test", subject: "Hi\r\nBcc: x@y.z", text: "Hello.\n\nhttps://www.illumed.co.uk/x", replyTo: "b@school.test", idempotencyKey: "k/1" }), true);
    const [{ headers, body }] = sent;
    assert.equal(headers["Idempotency-Key"], "k/1");
    assert.equal(body.reply_to, "b@school.test");
    assert.ok(!/[\r\n]/.test(body.subject));
    assert.ok(body.html.includes("IlluminatED") && body.html.includes('class="button"') && body.text.startsWith("Hello."));
  }));

test("sending: never to school usernames or test accounts, never throws, and never blocks", async () => {
  await sender(ON, async (E, sent, later) => {
    for (const to of ["sam@pupils.illumed.co.uk", "yctest@example.com", "nope", ""]) assert.equal(await E.sendEmail({ to, subject: "s", text: "t" }), false);
    assert.equal(sent.length, 0);
    E.sendEmailLater({ to: "a@school.test", ...M.welcomeEmail() });
    assert.equal(sent.length, 0, "waits until the response has gone");
    await later[0]();
    assert.equal(sent.length, 1);
  });
  await sender({ ...ON, FAIL: "1" }, async (E) => assert.equal(await E.sendEmail({ to: "a@school.test", subject: "s", text: "t" }), false));
  await sender({ RESEND_API_KEY: "", EMAIL_FROM: "" }, async (E, sent, later) => {
    assert.equal(await E.sendEmail({ to: "a@school.test", subject: "s", text: "t" }), false);
    E.sendEmailLater({ to: "a@school.test", subject: "s", text: "t" });
    assert.equal(sent.length + later.length, 0);
  });
});

test("certificate emails go out when earned, not on later downloads", () => {
  const emails = [];
  const { emailCertificate } = loadTs("src/lib/illum-world/certificate-email.ts", { "@/lib/email": { sendEmailLater: (e) => emails.push(e) } });
  const award = { kind: "pathway", title: "Data Analyst", path: "/pathways/data-analyst" };
  emailCertificate("a@school.test", { id: "c1", completed_at: new Date().toISOString() }, award);
  emailCertificate("a@school.test", { id: "c1", completed_at: "2026-01-01T00:00:00Z" }, award);
  emailCertificate(null, { id: "c1", completed_at: new Date().toISOString() }, award);
  assert.equal(emails.length, 1);
  assert.equal(emails[0].idempotencyKey, "certificate/c1");
});
