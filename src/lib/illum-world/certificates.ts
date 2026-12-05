import { roleContract, type RoleContract } from "./role-contracts";

import { PUBLIC_WEB_URL } from "@/lib/site";


const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Accepts "IW-<uuid>", a bare uuid, or a pasted verification URL. Returns the uuid or null. */
export function parseCertificateId(input: string | null | undefined) {
  const raw = (input ?? "").trim().split(/[/?#\s]/).filter(Boolean).at(-1) ?? "";
  const id = raw.replace(/^IW-/i, "");
  return UUID.test(id) ? id.toLowerCase() : null;
}

export const certificateCode = (id: string) => `IW-${id.toLowerCase()}`;

/** Recognises both certificate kinds: IW- (simulation) and IP- (career pathway). */
export function parseAnyCertificate(input: string | null | undefined): { kind: "IW" | "IP"; id: string } | null {
  const raw = (input ?? "").trim().split(/[/?#\s]/).filter(Boolean).at(-1) ?? "";
  const kind = /^IP-/i.test(raw) ? "IP" : "IW";
  const id = parseCertificateId(raw.replace(/^IP-/i, ""));
  return id ? { kind, id } : null;
}
export const verificationPath = (id: string) => `/verify/${certificateCode(id)}`;
export const verificationUrl = (id: string) => `${PUBLIC_WEB_URL}${verificationPath(id)}`;
/** Short form for print, without the protocol. */
export const verificationPrint = (id: string) => `${PUBLIC_WEB_URL.replace(/^https?:\/\//, "")}${verificationPath(id)}`;

/** LinkedIn's "Add licence or certification" link, pre-filled. */
export function linkedInAddUrl(course: RoleContract, id: string, completedAt: string) {
  const when = new Date(completedAt);
  const params = new URLSearchParams({
    startTask: "CERTIFICATION_NAME",
    name: `${course.title} simulation, IllumWorld`,
    organizationName: "IlluminatED",
    issueYear: String(when.getUTCFullYear()),
    issueMonth: String(when.getUTCMonth() + 1),
    certUrl: verificationUrl(id),
    certId: certificateCode(id),
  });
  return `https://www.linkedin.com/profile/add?${params}`;
}

export type VerifiedCertificate = { id: string; course: RoleContract; learner: string; completedAt: string };

export function toVerified(id: string, row: { role_id: string; learner: string; completed_at: string } | null | undefined): VerifiedCertificate | null {
  const course = row ? roleContract(row.role_id) : null;
  return row && course ? { id, course, learner: row.learner, completedAt: row.completed_at } : null;
}
