/**
 * The one branded email layout: used by every email the app sends
 * (src/lib/email.ts) and by the account emails Supabase sends
 * (scripts/build-email-templates.mjs). Pure, so it can be tested and previewed.
 *
 * Tables and inline CSS only, because Outlook and Gmail ignore most of a
 * stylesheet. The <style> block only adds dark mode and small-screen tweaks,
 * and the email still reads well where it is dropped. No HTML comments:
 * Supabase's template engine removes them.
 */
import { PUBLIC_WEB_URL } from "./site";

export interface EmailContent {
  /** The inbox preview line. Defaults to the first paragraph. */
  preheader?: string;
  /** Small label above the heading. */
  eyebrow?: string;
  heading: string;
  /** Plain text. Blank lines are not needed; each item is a paragraph. */
  paragraphs: string[];
  /** Label and value rows, e.g. a receipt. */
  facts?: [label: string, value: string][];
  /** A one-time code, shown large. */
  code?: string;
  button?: { label: string; href: string };
  /** Shows the button's address in full underneath, for security emails. */
  showLink?: boolean;
  /** Numbered or bulleted next steps, each with an optional link. */
  list?: { title: string; text: string; href?: string }[];
  /** Smaller print under the button. */
  notes?: string[];
  /** Why the person got this email. */
  reason?: string;
}

const C = {
  navy: "#1d1a4a",
  violet: "#5141b5",
  cream: "#fbf5e9",
  gold: "#f2d9a6",
  body: "#3b3860",
  muted: "#66638a",
  line: "#e6e1f2",
  tint: "#f4f1fc",
} as const;

const FONT = "'DM Sans','Segoe UI',Helvetica,Arial,sans-serif";
export const EMAIL_LOGO = `${PUBLIC_WEB_URL}/brand/lion-head-pdf.png`;

export const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/** Links must be web or mail addresses, or a Supabase template variable. */
const safeHref = (href: string) =>
  /^(https?:\/\/|mailto:)[^\s"'<>]+$/i.test(href) || /^\{\{ \.\w+ \}\}$/.test(href)
    ? escapeHtml(href)
    : PUBLIC_WEB_URL;

/** Escaped text with web addresses made clickable (not a full stop at the end). */
const inline = (s: string) =>
  s
    .split(/(https?:\/\/[^\s<>"']*[^\s<>"'.,;:!?)])/g)
    .map((part, i) =>
      i % 2
        ? `<a href="${safeHref(part)}" class="link" style="color:${C.violet};word-break:break-all;">${escapeHtml(part)}</a>`
        : escapeHtml(part).replace(/\n/g, "<br>"),
    )
    .join("");

const paragraph = (s: string) =>
  `<p class="body" style="margin:0 0 16px;font-family:${FONT};font-size:16px;line-height:26px;color:${C.body};">${inline(s)}</p>`;

function factsTable(facts: [string, string][]) {
  const rows = facts
    .map(([label, value], i) => {
      const edge = i ? `border-top:1px solid ${C.line};` : "";
      return `<tr>
<td class="muted line" valign="top" style="${edge}padding:12px 12px 12px 18px;font-family:${FONT};font-size:14px;line-height:22px;color:${C.muted};">${escapeHtml(label)}</td>
<td class="strong line" valign="top" align="right" style="${edge}padding:12px 18px 12px 0;font-family:${FONT};font-size:15px;line-height:22px;font-weight:bold;color:${C.navy};">${escapeHtml(value)}</td>
</tr>`;
    })
    .join("\n");
  return `<table role="presentation" class="tint" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.tint}" style="background-color:${C.tint};border-radius:14px;margin:4px 0 24px;">
${rows}
</table>`;
}

const codeBox = (code: string) =>
  `<table role="presentation" class="tint" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.tint}" style="background-color:${C.tint};border-radius:14px;margin:4px 0 24px;"><tr><td class="strong" align="center" style="padding:22px 12px;font-family:'Courier New',Courier,monospace;font-size:34px;line-height:40px;font-weight:bold;letter-spacing:8px;color:${C.navy};">${escapeHtml(code)}</td></tr></table>`;

const listTable = (items: NonNullable<EmailContent["list"]>) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 20px;">
${items
  .map(
    (item, i) => `<tr>
<td width="44" valign="top" style="padding:0 0 18px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="30" height="30" align="center" valign="middle" bgcolor="${C.gold}" style="width:30px;height:30px;background-color:${C.gold};border-radius:15px;font-family:${FONT};font-size:15px;line-height:30px;font-weight:bold;color:${C.navy};">${i + 1}</td></tr></table></td>
<td valign="top" style="padding:2px 0 18px;">
<p class="strong" style="margin:0;font-family:${FONT};font-size:16px;line-height:24px;font-weight:bold;color:${C.navy};">${item.href ? `<a href="${safeHref(item.href)}" class="strong" style="color:${C.navy};text-decoration:underline;">${escapeHtml(item.title)}</a>` : escapeHtml(item.title)}</p>
<p class="body" style="margin:2px 0 0;font-family:${FONT};font-size:15px;line-height:23px;color:${C.body};">${escapeHtml(item.text)}</p>
</td></tr>`,
  )
  .join("\n")}
</table>`;

const buttonTable = ({ label, href }: { label: string; href: string }) =>
  `<table role="presentation" class="button" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 26px;"><tr><td align="center" bgcolor="${C.violet}" style="background-color:${C.violet};border-radius:12px;border:2px solid ${C.navy};"><a href="${safeHref(href)}" style="display:block;padding:14px 28px;font-family:${FONT};font-size:17px;line-height:22px;font-weight:bold;color:#ffffff;text-decoration:none;">${escapeHtml(label)}</a></td></tr></table>`;

const STYLE = `:root{color-scheme:light dark;supported-color-schemes:light dark;}
body{margin:0;padding:0;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;}
table{border-collapse:separate;mso-table-lspace:0;mso-table-rspace:0;}
img{border:0;outline:none;text-decoration:none;}
@media (max-width:480px){.outer{padding:16px 10px 28px!important;}.pad{padding-left:22px!important;padding-right:22px!important;}.button{width:100%!important;}h1{font-size:26px!important;line-height:32px!important;}}
@media (prefers-color-scheme:dark){.bg{background-color:#121029!important;}.card{background-color:#1d1a3d!important;border-color:#4a4580!important;}.tint{background-color:#2a2653!important;}.strong,h1{color:#ffffff!important;}.body{color:#dcd9f2!important;}.muted{color:#b3afd6!important;}.link,.eyebrow{color:#c3b8ff!important;}.line{border-color:#403b70!important;}}
[data-ogsc] .strong,[data-ogsc] h1{color:#ffffff!important;}[data-ogsc] .body{color:#dcd9f2!important;}[data-ogsc] .muted{color:#b3afd6!important;}[data-ogsc] .link,[data-ogsc] .eyebrow{color:#c3b8ff!important;}`;

export function renderEmailHtml(subject: string, c: EmailContent): string {
  const preheader = c.preheader ?? c.paragraphs[0] ?? "";
  const reason = c.reason ?? "You got this email because of activity on your IlluminatED account.";
  const small = (s: string) =>
    `<p class="muted" style="margin:0 0 10px;font-family:${FONT};font-size:14px;line-height:22px;color:${C.muted};">${s}</p>`;
  const link = (href: string, label: string) =>
    `<a href="${href}" class="muted" style="color:${C.muted};text-decoration:underline;">${label}</a>`;
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<meta name="format-detection" content="telephone=no,date=no,address=no,email=no">
<title>${escapeHtml(subject)}</title>
<style>${STYLE}</style>
</head>
<body class="bg" style="margin:0;padding:0;background-color:${C.cream};">
<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:${C.cream};">${escapeHtml(preheader)}${"&#8199;&#65279;&#847; ".repeat(40)}</div>
<table role="presentation" class="bg" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.cream}" style="background-color:${C.cream};">
<tr><td class="outer" align="center" style="padding:32px 16px 40px;">
<table role="presentation" class="card" width="560" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="width:100%;max-width:560px;background-color:#ffffff;border:2px solid ${C.navy};border-radius:22px;">
<tr><td class="pad" bgcolor="${C.navy}" style="background-color:${C.navy};border-radius:19px 19px 0 0;padding:20px 36px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td width="44" valign="middle"><a href="${PUBLIC_WEB_URL}" style="text-decoration:none;"><img src="${EMAIL_LOGO}" width="44" height="44" alt="" style="display:block;width:44px;height:44px;"></a></td>
<td valign="middle" style="padding-left:12px;"><a href="${PUBLIC_WEB_URL}" style="font-family:${FONT};font-size:23px;line-height:28px;font-weight:bold;letter-spacing:-0.4px;color:#ffffff;text-decoration:none;">IlluminatED</a></td>
</tr></table>
</td></tr>
<tr><td height="5" bgcolor="${C.gold}" style="height:5px;background-color:${C.gold};font-size:1px;line-height:5px;">&nbsp;</td></tr>
<tr><td class="pad" style="padding:34px 36px 24px;">
${c.eyebrow ? `<p class="eyebrow" style="margin:0 0 8px;font-family:${FONT};font-size:14px;line-height:20px;font-weight:bold;color:${C.violet};">${escapeHtml(c.eyebrow)}</p>\n` : ""}<h1 style="margin:0 0 18px;font-family:${FONT};font-size:30px;line-height:36px;font-weight:bold;letter-spacing:-0.6px;color:${C.navy};">${escapeHtml(c.heading)}</h1>
${c.paragraphs.map(paragraph).join("\n")}
${c.code ? codeBox(c.code) : ""}${c.facts?.length ? factsTable(c.facts) : ""}${c.list?.length ? listTable(c.list) : ""}${c.button ? buttonTable(c.button) : ""}
${(c.notes ?? []).map((n) => small(inline(n))).join("\n")}
${c.button && c.showLink ? small(`Button not working? Copy this address into your browser:<br><a href="${safeHref(c.button.href)}" class="link" style="color:${C.violet};word-break:break-all;">${escapeHtml(c.button.href)}</a>`) : ""}
</td></tr>
</table>
<table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px;"><tr><td class="pad muted" align="center" style="padding:22px 36px 0;font-family:${FONT};font-size:13px;line-height:21px;color:${C.muted};">
${escapeHtml(reason)}<br>
${link(`${PUBLIC_WEB_URL}/contact`, "Get help")} &nbsp;&middot;&nbsp; ${link(`${PUBLIC_WEB_URL}/privacy`, "Privacy")} &nbsp;&middot;&nbsp; ${link(PUBLIC_WEB_URL, "illumed.co.uk")}
</td></tr></table>
</td></tr>
</table>
</body>
</html>
`;
}

/** The plain-text version, for people and programs that don't show HTML. */
export function renderEmailText(c: EmailContent): string {
  return [
    c.heading,
    ...c.paragraphs,
    c.code ?? "",
    (c.facts ?? []).map(([l, v]) => `${l}: ${v}`).join("\n"),
    (c.list ?? []).map((i, n) => `${n + 1}. ${i.title}: ${i.text}${i.href ? `\n   ${i.href}` : ""}`).join("\n"),
    c.button ? `${c.button.label}:\n${c.button.href}` : "",
    ...(c.notes ?? []),
    `--\n${c.reason ?? "You got this email because of activity on your IlluminatED account."}\nHelp: ${PUBLIC_WEB_URL}/contact`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

/**
 * Turns a caller's plain text into the branded layout. A paragraph that ends
 * with an address on its own line becomes the button.
 */
export function contentFromText(subject: string, text: string): EmailContent {
  let button: EmailContent["button"];
  const paragraphs: string[] = [];
  for (const block of text.trim().split(/\n{2,}/)) {
    const lines = block.split("\n");
    const last = lines.at(-1)?.trim() ?? "";
    if (!button && /^https?:\/\/\S+$/.test(last)) {
      button = { label: "Open IlluminatED", href: last };
      lines.pop();
    }
    const rest = lines.join("\n").trim();
    if (rest) paragraphs.push(rest);
  }
  return { heading: subject, paragraphs, button };
}
