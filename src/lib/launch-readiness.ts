/** Configuration checks are not evidence that a provider works in production. */
const LIVE_KEY = /^(sk|rk)_live_/;
const PRICES = ["STRIPE_PREMIUM_PRICE_ID", "STRIPE_PLUS_ANNUAL_PRICE_ID", "STRIPE_PLUS_EXPERIENCE_PRICE_ID", "STRIPE_PLUS_EXPERIENCE_ANNUAL_PRICE_ID"];

export function launchReadiness(env: Record<string,string|undefined>) {
  const present = (key:string) => Boolean(env[key]?.trim());
  const signed = (env.BILLING_CALLBACK_SECRET?.trim().length ?? 0)>=32;
  const missingPrices = PRICES.filter(p=>!present(p));
  return [
    {id:"account",label:"Account service configured",ready:present("NEXT_PUBLIC_SUPABASE_URL") && (present("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY") || present("NEXT_PUBLIC_SUPABASE_ANON_KEY")),action:"Verify production sign-in, invitation activation, recovery and persistence with a fresh account."},
    {id:"identity",label:"Operator and safeguarding contact configured",ready:present("NEXT_PUBLIC_OPERATOR_NAME") && present("NEXT_PUBLIC_CONTACT_EMAIL") && present("NEXT_PUBLIC_DSL_NAME"),action:"Publish the responsible operator and safeguarding lead; confirm the support inbox is monitored."},
    {id:"signing",label:"Server signing secret configured",ready:signed,action:"Configure the server secret and matching private database setting. Apply and test verified-career migration before enabling rewards."},
    {id:"email",label:"App email configured (Resend)",ready:present("RESEND_API_KEY") && present("EMAIL_FROM"),action:"Sends welcome, demo, certificate, receipt, employer-code and guardian emails. Request a demo with your own address and check both emails arrive. Account emails (confirm, reset) are sent by Supabase and need its own SMTP settings."},
    {id:"alerts",label:"Safeguarding alerts have a recipient",ready:present("RESEND_API_KEY") && present("EMAIL_FROM") && present("MODERATOR_EMAILS"),action:"Set MODERATOR_EMAILS to the people who read safeguarding messages. Without it, urgent contact-form messages wait in /social/moderation and nobody is told."},
    {id:"billing",label:"Live payments configured (Stripe)",ready:LIVE_KEY.test(env.STRIPE_SECRET_KEY ?? "") && missingPrices.length===0 && present("STRIPE_WEBHOOK_SECRET") && signed,action:`Optional for a free launch. ${missingPrices.length ? `Missing: ${missingPrices.join(", ")}. ` : ""}Run scripts/setup-stripe.mjs, then verify checkout, plan access, cancellation and a refund.`},
    {id:"portal",label:"Customer portal configured (Stripe)",ready:present("STRIPE_PORTAL_CONFIGURATION_ID"),action:"Learners cancel and change cards here. scripts/setup-stripe.mjs makes it."},
  ];
}
export const MANUAL_RELEASE_GATES = [
  "Verify the deployed commit and apply/test the verified-career migration. Confirm old score-taking RPCs are unavailable to learners and a repeated completion cannot pay twice.",
  "Test a fresh invited learner from activation through setup, first practice, saved progress, sign-out, return and password recovery.",
  "Test two separate accounts in the same multiplayer server, disconnect/reconnect and capacity limits.",
  "Record loading time and frame rate on Windows integrated graphics, a standard laptop and mobile. Test Auto, Low and 2D graphics.",
  "Complete applicable child-safety/privacy assessments and approve age/access controls, report handling, escalation and staffing before learner access.",
  "Audit database permissions and cross-account access; test account deletion and database recovery. Review provider data locations and policy promises.",
  "Assign launch support coverage, error monitoring and rollback responsibility. Record links to evidence and the release decision.",
] as const;
