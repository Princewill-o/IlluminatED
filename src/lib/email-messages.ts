/**
 * The wording of every email the app sends. Pure: no sending, no secrets.
 * Never put message contents in here, and nothing about a learner beyond a
 * first name. Text typed into a public form is never repeated back, so the
 * form can't be used to send someone else's words from our address.
 */
import type { EmailContent } from "./email-layout";
import { PUBLIC_WEB_URL as SITE } from "./site";

export interface EmailMessage {
  subject: string;
  content: EmailContent;
}

/** A first name that is safe to greet someone with, or null. */
export function firstName(name: string | null | undefined): string | null {
  const first = (name ?? "").trim().split(/\s+/)[0] ?? "";
  return /^\p{L}[\p{L}'’-]{0,29}$/u.test(first) ? first : null;
}

export const money = (minor: number, currency = "gbp") =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: currency.toUpperCase() }).format(minor / 100);

export const longDate = (seconds: number) =>
  new Date(seconds * 1000).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });

export const welcomeEmail = (): EmailMessage => ({
  subject: "Welcome to IlluminatED",
  content: {
    preheader: "Three good places to start, all free.",
    heading: "You’re in. Let’s try some careers.",
    paragraphs: ["Your account is ready. Everything below is free, so pick whichever sounds fun."],
    list: [
      { title: "Try a job in about 30 minutes", text: "Live simulations put you in a working day, with real decisions to make.", href: `${SITE}/world/contracts` },
      { title: "Explore the city", text: "Walk around IllumWorld and visit its workplaces.", href: `${SITE}/games/world?map=city` },
      { title: "Learn a career properly", text: "Career pathways take a few weeks and end with a certificate.", href: `${SITE}/pathways` },
    ],
    button: { label: "Open IllumWorld", href: `${SITE}/world` },
    notes: ["Keep yourself safe: never share your password, address or phone number with anyone on IlluminatED."],
    reason: "You got this email because you set up an IlluminatED account. We only send it once.",
  },
});

export const demoConfirmationEmail = (d: { name: string; employer: boolean }): EmailMessage => {
  const first = firstName(d.name);
  return {
    subject: "We’ve got your IllumWorld demo request",
    content: {
      preheader: "We’ll email you to agree a time for a 20-minute call.",
      heading: first ? `Thanks, ${first}. We’ve got your request.` : "Thanks. We’ve got your request.",
      paragraphs: ["We’ll reply to this address to agree a time for a 20-minute video call. You don’t need to prepare anything."],
      list: d.employer
        ? [
            { title: "See the world", text: "A walk through the districts and a workplace simulation." },
            { title: "Talk about your roles", text: "What you’d like young people to learn about your work." },
            { title: "Agree next steps", text: "Packages and prices are confirmed in writing after the call." },
          ]
        : [
            { title: "See what students do", text: "A walk through the districts and a workplace simulation." },
            { title: "See what you get", text: "The careers dashboard, assignments and reports." },
            { title: "Talk about a pilot", text: "Year groups, seats, safeguarding and price, all agreed in writing." },
          ],
      button: { label: "Try a simulation first", href: `${SITE}/world/contracts` },
      notes: ["Want to add something? Just reply to this email."],
      reason: "You got this email because someone asked for a demo at illumed.co.uk using this address. If it wasn’t you, you can ignore it.",
    },
  };
};

export const employerCodeEmail = (company: string, code: string): EmailMessage => ({
  subject: `Your IlluminatED employer code: ${code}`,
  content: {
    preheader: "It expires in 15 minutes.",
    heading: "Your verification code",
    paragraphs: [`Enter this code to verify ${company} on IlluminatED. It expires in 15 minutes.`],
    code,
    notes: ["If you didn’t ask for this, you can ignore this email. Never share the code with anyone, including us."],
    reason: "You got this email because someone entered this work address on IlluminatED.",
  },
});

export const guardianApprovalEmail = (username: string | null, link: string): EmailMessage => ({
  subject: "Please approve a careers conversation on IlluminatED",
  content: {
    preheader: "A learner needs your permission before they can message an employer.",
    eyebrow: "For a parent or guardian",
    heading: "Can they ask an employer for careers advice?",
    paragraphs: [
      `${username ? `@${username}` : "Your child"} would like to ask a verified employer for careers advice on IlluminatED. They’re under 18, so nothing is sent until you agree.`,
      "Messages are checked for safety and our moderators can see them. Contact details can’t be shared.",
    ],
    button: { label: "Check and decide", href: link },
    notes: ["This link is only for you. It expires in 7 days.", "Don’t recognise this? Choose “decline”, or ignore this email and nothing will happen."],
    reason: "You got this email because a learner gave this address as their parent or guardian’s.",
  },
});

export const certificateEmail = (c: { kind: "pathway" | "simulation"; title: string; href: string }): EmailMessage => ({
  subject: `You earned a certificate: ${c.title}`,
  content: {
    preheader: "It’s saved to your account, ready to download.",
    eyebrow: c.kind === "pathway" ? "Career pathway complete" : "Simulation complete",
    heading: "You did it. Your certificate is ready.",
    paragraphs: [
      c.kind === "pathway"
        ? `You finished the ${c.title} career pathway: every module, every project and the live simulation.`
        : `You finished the ${c.title} simulation and passed its checks.`,
      "It’s saved to your account. You can download it again any time, or share its verification page with a school, college or employer.",
    ],
    button: { label: "See your certificate", href: c.href },
    notes: ["This certificate records learning on IlluminatED. It isn’t employment or a regulated qualification."],
  },
});

export interface PlanFacts {
  plan: string;
  /** e.g. "£5.99 a month" */
  price: string;
}

export const trialStartedEmail = (p: PlanFacts & { trialEnd: string }): EmailMessage => ({
  subject: `Your ${p.plan} trial has started`,
  content: {
    preheader: `Free until ${p.trialEnd}. Cancel before then and you won’t be charged.`,
    heading: "Your free trial has started",
    paragraphs: [`You have ${p.plan} free until ${p.trialEnd}. Then it’s ${p.price}, taken automatically until you cancel.`],
    facts: [["Plan", p.plan], ["To pay today", "£0"], ["First payment", p.trialEnd], ["Then", p.price]],
    button: { label: "Manage your plan", href: `${SITE}/billing` },
    notes: ["To avoid any charge, cancel in Billing before the trial ends."],
    reason: "You got this email because a trial was started on your IlluminatED account.",
  },
});

export const receiptEmail = (p: PlanFacts & { amount: string; paidOn: string; number: string | null; renews: string | null; first: boolean }): EmailMessage => ({
  subject: p.first ? `Your ${p.plan} plan has started` : `Your IlluminatED receipt: ${p.amount}`,
  content: {
    preheader: `We’ve received ${p.amount}. Thank you.`,
    eyebrow: p.first ? "Plan started" : "Payment received",
    heading: p.first ? `Welcome to ${p.plan}` : "Thanks, your payment went through",
    paragraphs: [p.first ? "Your plan is active. Here’s your receipt." : "Your plan carries on as normal. Here’s your receipt."],
    facts: [
      ["Plan", p.plan],
      ["Paid", p.amount],
      ["Date", p.paidOn],
      ...(p.number ? ([["Invoice", p.number]] as [string, string][]) : []),
      ...(p.renews ? ([["Next renewal", p.renews]] as [string, string][]) : []),
    ],
    button: { label: "Open billing", href: `${SITE}/billing` },
    notes: ["You can download the full invoice, change your card or cancel in Billing."],
    reason: "You got this email because a payment was made on your IlluminatED account.",
  },
});

export const paymentFailedEmail = (p: { plan: string; amount: string; nextTry: string | null }): EmailMessage => ({
  subject: "Your IlluminatED payment didn’t go through",
  content: {
    preheader: "Update your card to keep your plan.",
    heading: "We couldn’t take your payment",
    paragraphs: [
      `Your payment of ${p.amount} for ${p.plan} didn’t go through. Cards expire or get declined all the time, so this is usually quick to fix.`,
      p.nextTry ? `We’ll try again on ${p.nextTry}.` : "We won’t try this payment again automatically.",
    ],
    button: { label: "Update your card", href: `${SITE}/billing` },
    notes: ["If you’d rather stop, you can cancel in Billing. Your free account and certificates stay as they are.", "We never ask for card details by email."],
    reason: "You got this email because a payment is due on your IlluminatED account.",
  },
});
