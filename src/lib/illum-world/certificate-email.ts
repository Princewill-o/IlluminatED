/** Emails the learner when a certificate is first earned. Downloading it again never sends another. */
import "server-only";

import { sendEmailLater } from "@/lib/email";
import { certificateEmail } from "@/lib/email-messages";
import { PUBLIC_WEB_URL } from "@/lib/site";

const JUST_NOW = 10 * 60_000;

export function emailCertificate(
  to: string | null | undefined,
  record: { id: string; completed_at: string },
  award: { kind: "pathway" | "simulation"; title: string; path: string },
) {
  if (!to || Date.now() - Date.parse(record.completed_at) > JUST_NOW) return;
  sendEmailLater({
    to,
    ...certificateEmail({ kind: award.kind, title: award.title, href: `${PUBLIC_WEB_URL}${award.path}` }),
    idempotencyKey: `certificate/${record.id}`,
  });
}
