import "server-only";

import { after } from "next/server";

import { contentFromText, renderEmailHtml, renderEmailText, type EmailContent } from "@/lib/email-layout";
import { PUPIL_DOMAIN } from "@/lib/school/pupils";
import { siteOrigin as canonicalOrigin } from "@/lib/site";

/**
 * Transactional email through Resend's REST API. Off unless RESEND_API_KEY
 * and EMAIL_FROM are set, in which case sendEmail does nothing and returns false.
 *
 * Every email gets the branded layout. Pass `content` (see email-messages.ts),
 * or plain `text`. Never include message contents or anyone's contact details.
 */
const API_KEY = process.env.RESEND_API_KEY?.trim() || "";
const FROM = process.env.EMAIL_FROM?.trim() || "";

export const emailEnabled = Boolean(API_KEY && FROM);

export type Email = {
  to: string | string[];
  subject: string;
  replyTo?: string;
  /** The same key within 24 hours is only sent once, e.g. when Stripe retries. */
  idempotencyKey?: string;
} & ({ content: EmailContent; text?: never } | { text: string; content?: never });

const EMAIL = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;
/** School logins and reviewer accounts use addresses that have no inbox. */
const deliverable = (e: string) => EMAIL.test(e) && !new RegExp(`@(${PUPIL_DOMAIN}|example\\.(com|org|net))$`, "i").test(e);

export async function sendEmail(email: Email): Promise<boolean> {
  if (!emailEnabled) return false;
  const recipients = (Array.isArray(email.to) ? email.to : [email.to]).map((t) => t.trim()).filter(deliverable);
  if (!recipients.length) return false;
  const subject = email.subject.replace(/[\r\n]+/g, " ").slice(0, 200);
  const content = email.content ?? contentFromText(subject, email.text ?? "");
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
        ...(email.idempotencyKey ? { "Idempotency-Key": email.idempotencyKey.slice(0, 256) } : {}),
      },
      body: JSON.stringify({
        from: FROM,
        to: recipients,
        subject,
        text: email.text ?? renderEmailText(content),
        html: renderEmailHtml(subject, content),
        ...(email.replyTo && EMAIL.test(email.replyTo.trim()) ? { reply_to: email.replyTo.trim() } : {}),
      }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    // eslint-disable-next-line no-console
    if (!res.ok) console.error(`Email not sent (${res.status})`);
    return res.ok;
  } catch {
    return false;
  }
}

/** Sends once the response has gone, so an email can never slow down or fail what the person was doing. */
export function sendEmailLater(email: Email): void {
  if (!emailEnabled) return;
  try {
    after(() => sendEmail(email));
  } catch {
    void sendEmail(email);
  }
}

/** Addresses from MODERATOR_EMAILS (comma-separated). */
export function moderatorEmails(): string[] {
  return (process.env.MODERATOR_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim())
    .filter((e) => EMAIL.test(e));
}

/**
 * Tells the moderators something needs their attention, e.g. an urgent
 * safeguarding contact. Links to a page; never put the learner's words or
 * contact details in `summary`.
 */
export async function notifyModerators(
  subject: string,
  summary: string,
  path: string,
): Promise<boolean> {
  const to = moderatorEmails();
  if (!to.length) return false;
  const link = `${await siteOrigin()}${path}`;
  return sendEmail({
    to,
    subject,
    text: `${summary}\n\n${link}`,
  });
}

/** The site's own address, for links in emails. */
export async function siteOrigin(): Promise<string> {
  return canonicalOrigin();
}
