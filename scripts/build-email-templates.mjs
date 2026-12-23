/**
 * Writes supabase/email-templates/*.html from the same layout the app's own
 * emails use (src/lib/email-layout.ts), so every email looks the same.
 *
 *   node scripts/build-email-templates.mjs           write the templates
 *   node scripts/build-email-templates.mjs --check   fail if they are out of date
 *   node scripts/build-email-templates.mjs --preview <folder>
 *       also write a sample of every email, app and account, to look at
 *
 * The templates still have to be pasted into Supabase: docs/settings-to-do.md.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { projectData } from "./lib/project-data.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
process.chdir(root);
const { renderEmailHtml } = projectData("src/lib/email-layout.ts");
const M = projectData("src/lib/email-messages.ts");

const LINK = "{{ .ConfirmationURL }}";
const SAME_DEVICE = "Open it on the same device and browser you asked from. It works once, so don’t share it.";
const security = "You got this email because of a request on illumed.co.uk using this address.";

export const TEMPLATES = {
  confirmation: {
    subject: "Confirm your IlluminatED account",
    content: { preheader: "One tap and your account is ready.", heading: "Confirm your email", paragraphs: ["Welcome to IlluminatED. Confirm this is your address and we’ll finish setting up your free account."], button: { label: "Confirm my email", href: LINK }, showLink: true, notes: [SAME_DEVICE, "Didn’t create an account? You can ignore this email."], reason: security },
  },
  "magic-link": {
    subject: "Your IlluminatED sign-in link",
    content: { preheader: "Sign in without a password.", heading: "Here’s your sign-in link", paragraphs: ["Use this button to sign in. No password needed."], button: { label: "Sign in", href: LINK }, showLink: true, notes: [SAME_DEVICE, "Didn’t ask for this? You can ignore this email. Nobody can sign in without the link."], reason: security },
  },
  recovery: {
    subject: "Reset your IlluminatED password",
    content: { preheader: "Choose a new password.", heading: "Choose a new password", paragraphs: ["Someone asked to reset the password for this account. If that was you, use the button to choose a new one."], button: { label: "Reset my password", href: LINK }, showLink: true, notes: [SAME_DEVICE, "Didn’t ask for this? You can ignore this email. Your password stays the same."], reason: security },
  },
  "email-change": {
    subject: "Confirm your new IlluminatED email",
    content: { preheader: "Confirm the change to your account.", heading: "Confirm your new email", paragraphs: ["Someone asked to change the email address on this IlluminatED account. If that was you, confirm it here.", "We may email your old and new addresses. If you get two emails, open the link in both."], button: { label: "Confirm the change", href: LINK }, showLink: true, notes: [SAME_DEVICE, "Didn’t ask for this? Don’t press the button. Change your password, then contact us."], reason: security },
  },
  invite: {
    subject: "You’re invited to IlluminatED",
    content: { preheader: "Set up your account to get started.", heading: "You’re invited", paragraphs: ["You’ve been invited to join IlluminatED, where you can try real careers in a virtual world. Set up your account to get started."], button: { label: "Accept the invitation", href: LINK }, showLink: true, notes: ["This link is only for you. It works once.", "Not expecting this? You can ignore this email."], reason: "You got this email because someone invited this address to IlluminatED." },
  },
  reauthentication: {
    subject: "Your IlluminatED security code",
    content: { preheader: "Use this code to confirm it’s you.", heading: "Confirm it’s you", paragraphs: ["Enter this code on IlluminatED to carry on with your change."], code: "{{ .Token }}", notes: ["Never share this code with anyone, including us.", "Didn’t ask for this? Change your password straight away."], reason: security },
  },
};

const dir = "supabase/email-templates";
const files = Object.fromEntries(Object.entries(TEMPLATES).map(([name, t]) => [`${name}.html`, renderEmailHtml(t.subject, t.content)]));
files["subjects.json"] = `${JSON.stringify(Object.fromEntries(Object.entries(TEMPLATES).map(([n, t]) => [n, t.subject])), null, 2)}\n`;

const args = process.argv.slice(2);
if (args.includes("--check")) {
  const stale = Object.entries(files).filter(([f, body]) => !fs.existsSync(path.join(dir, f)) || fs.readFileSync(path.join(dir, f), "utf8") !== body);
  if (stale.length) {
    console.error(`Out of date: ${stale.map(([f]) => f).join(", ")}. Run node scripts/build-email-templates.mjs`);
    process.exit(1);
  }
  console.log("Email templates are up to date.");
} else {
  for (const [f, body] of Object.entries(files)) fs.writeFileSync(path.join(dir, f), body);
  console.log(`Wrote ${Object.keys(files).length} files to ${dir}`);
}

const preview = args[args.indexOf("--preview") + 1];
if (args.includes("--preview") && preview) {
  fs.mkdirSync(preview, { recursive: true });
  const plus = { plan: "Plus", price: "£5.99 a month" };
  const app = {
    welcome: M.welcomeEmail(),
    "demo-confirmation": M.demoConfirmationEmail({ name: "Sam Example", employer: false }),
    "demo-confirmation-employer": M.demoConfirmationEmail({ name: "Sam Example", employer: true }),
    "employer-code": M.employerCodeEmail("Example Ltd", "042917"),
    "guardian-approval": M.guardianApprovalEmail("sample_player", "https://www.illumed.co.uk/guardian/messages?token=sample"),
    "certificate-pathway": M.certificateEmail({ kind: "pathway", title: "Data Analyst", href: "https://www.illumed.co.uk/pathways" }),
    "certificate-simulation": M.certificateEmail({ kind: "simulation", title: "Junior Data Analyst · Example Ltd", href: "https://www.illumed.co.uk/world/my-work" }),
    "trial-started": M.trialStartedEmail({ plan: "Plus+ Experience", price: "£12.99 a month", trialEnd: "30 December 2026" }),
    "plan-started": M.receiptEmail({ ...plus, amount: "£5.99", paidOn: "23 December 2026", number: "SAMPLE-0001", renews: "23 January 2027", first: true }),
    receipt: M.receiptEmail({ ...plus, amount: "£5.99", paidOn: "23 January 2027", number: "SAMPLE-0002", renews: "23 February 2027", first: false }),
    "payment-failed": M.paymentFailedEmail({ plan: "Plus", amount: "£5.99", nextTry: "26 January 2027" }),
    "plain-text-notification": (() => {
      const subject = "Urgent: new safeguarding contact";
      return { subject, content: projectData("src/lib/email-layout.ts").contentFromText(subject, "Someone has sent a safeguarding or safety concern through the contact form.\n\nhttps://www.illumed.co.uk/social/moderation") };
    })(),
  };
  for (const [name, m] of Object.entries(app)) fs.writeFileSync(path.join(preview, `app-${name}.html`), renderEmailHtml(m.subject, m.content));
  for (const [name, t] of Object.entries(TEMPLATES))
    fs.writeFileSync(path.join(preview, `account-${name}.html`), files[`${name}.html`].replaceAll(LINK, "https://wfcihsbgkbjfvphzuuyi.supabase.co/auth/v1/verify?token=sample&amp;type=signup").replaceAll("{{ .Token }}", "381204"));
  console.log(`Previews in ${preview}`);
}
