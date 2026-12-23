# IlluminatED email setup

Moved to [settings-to-do.md](settings-to-do.md), which has every setting for app email, account email, Google and payments.

How it works: `src/lib/email-layout.ts` is the one branded layout, `src/lib/email-messages.ts` holds the wording, and `src/lib/email.ts` sends through Resend. `npm run emails:build` writes the Supabase templates from the same layout. To look at every email, run `node scripts/build-email-templates.mjs --preview <folder>` and open the files.

Never commit SMTP passwords, API keys or live verification links. Emails contain no message contents and no learner details beyond a first name or username.
