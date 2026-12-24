# Settings still to do

The code is ready for all of this. These are the parts only the owner can do, because they need your logins. Never paste a key into chat, email or GitHub.

**Vercel** below means: vercel.com > the IlluminatED project > Settings > Environment Variables. Tick **Production**, save, then **Deployments > Redeploy**. Changes do nothing until you redeploy.

After that, `/admin/launch` on the site shows what is set and what is missing.

## 1. App email (do this first)

Until this is done, nobody gets a welcome, demo confirmation, certificate, receipt, employer code or guardian approval email, and you aren't emailed about demo requests. They are still saved in `/admin`.

1. Make an account at resend.com and add the domain `illumed.co.uk`. Add the DNS records it shows to your domain. Wait for "Verified".
2. Resend > API Keys > Create, with **Sending access** only.
3. Paste into Vercel:

| Name | Value |
| --- | --- |
| `RESEND_API_KEY` | The key from step 2 |
| `EMAIL_FROM` | `IlluminatED <hello@illumed.co.uk>` |
| `MODERATOR_EMAILS` | Who reads safeguarding messages, separated by commas |
| `DEMO_INBOX_EMAIL` | Where demo requests go. Leave it out to keep `okubep@gmail.com` |
| `NEXT_PUBLIC_CONTACT_EMAIL` | The public contact address shown on the site |

4. Check: request a demo at `/book` with your own address. You should get two emails.

## 2. Account emails (confirm, reset, sign-in link)

Supabase sends these. Go to supabase.com > project `wfcihsbgkbjfvphzuuyi` > Authentication.

1. **Emails > SMTP Settings:** turn on custom SMTP. Host `smtp.resend.com`, port `465`, username `resend`, password: a Resend API key. Sender name `IlluminatED`, sender `hello@illumed.co.uk`. Turn off click tracking in Resend.
2. **Emails > Templates:** paste each file from `supabase/email-templates/` and its subject:

| Supabase template | File | Subject |
| --- | --- | --- |
| Confirm signup | `confirmation.html` | Confirm your IlluminatED account |
| Invite user | `invite.html` | You’re invited to IlluminatED |
| Magic link | `magic-link.html` | Your IlluminatED sign-in link |
| Change email address | `email-change.html` | Confirm your new IlluminatED email |
| Reset password | `recovery.html` | Reset your IlluminatED password |
| Reauthentication | `reauthentication.html` | Your IlluminatED security code |

3. **URL Configuration:** Site URL `https://www.illumed.co.uk`. Redirect URLs: `https://illumed.co.uk/auth/callback**` and `https://www.illumed.co.uk/auth/callback**`.
4. **Sign In / Providers > Email:** turn on **Confirm email**, but only after a test email arrives. On 23 December 2026 it was off, so new accounts skip confirmation.
5. Check: reset your own password, and open the link in the same browser.

To change a template, edit `scripts/build-email-templates.mjs`, run `npm run emails:build`, then paste the file again.

## 3. Google sign-in

On 24 December 2026 the logs showed why it fails: `missing OAuth secret`. The client ID is saved in Supabase but the client secret isn't. The site now tests this itself: the button stays hidden until Google really opens, and comes back about a minute after you save the secret.

1. Check it: open `/sign-in` in a private window and press **Continue with Google**.
2. If it fails: console.cloud.google.com > APIs & Services > Credentials > your OAuth client. Add this redirect address: `https://wfcihsbgkbjfvphzuuyi.supabase.co/auth/v1/callback`
3. Paste the client ID and secret into Supabase > Authentication > Sign In / Providers > Google. They do not go into Vercel.
4. In Google's OAuth consent screen, publish the app. In testing mode only listed people can sign in.

## 4. Payments (optional: the site works free without this)

Until this is done, the pricing page says paid plans aren't on sale and offers "Tell me when it opens". Those messages arrive in `/admin` under billing support.

1. Finish activating your Stripe account (business details, bank account).
2. Try it in test mode first. On your computer, in the project folder, set `STRIPE_SECRET_KEY` to your **test** key for this window only, then:

   ```
   node scripts/setup-stripe.mjs             shows what it would do
   node scripts/setup-stripe.mjs --apply     does it
   ```

3. Then with your **live** key:

   ```
   node scripts/setup-stripe.mjs --live
   node scripts/setup-stripe.mjs --live --apply
   ```

   It makes two products, four prices, the webhook and the customer portal. Running it again changes nothing that's already right.

4. Paste what it prints into Vercel:

| Name | Value |
| --- | --- |
| `STRIPE_SECRET_KEY` | Your live key. Better: a restricted key with write access to Checkout Sessions, Customers and Customer portal, and read access to Prices, Subscriptions and Webhook Endpoints |
| `STRIPE_PREMIUM_PRICE_ID` | Plus, £5.99 a month |
| `STRIPE_PLUS_ANNUAL_PRICE_ID` | Plus, £59.90 a year |
| `STRIPE_PLUS_EXPERIENCE_PRICE_ID` | Plus+ Experience, £12.99 a month |
| `STRIPE_PLUS_EXPERIENCE_ANNUAL_PRICE_ID` | Plus+ Experience, £129.90 a year |
| `STRIPE_PORTAL_CONFIGURATION_ID` | From the script |
| `STRIPE_WEBHOOK_SECRET` | From the script. It's shown once |
| `BILLING_CALLBACK_SECRET` | At least 32 random characters. It must match `billing_callback_secret` in the database's `private.app_secrets`. It's probably set already, because the game uses it: don't change it without changing both |

5. In Stripe > Settings > Billing, switch on trial-ending reminders. In Settings > Customer emails, leave "Successful payments" off, because the site sends its own receipt.
6. Check: buy Plus with your own card, see the plan on `/billing`, cancel it there, and refund yourself in Stripe.

No longer used, so remove if you see them: `PAYMENT_CALLBACK_SECRET`. `HF_TOKEN` is no longer needed for payments. It still powers chat with characters in the game.

## 5. Your details on the legal pages

| Name (Vercel) | Value |
| --- | --- |
| `NEXT_PUBLIC_OPERATOR_NAME` | The person or company that runs IlluminatED |
| `NEXT_PUBLIC_DSL_NAME` | Your safeguarding lead |

Please read `/terms` and `/privacy` once. The terms were updated to match the plans on sale today (tutoring and Ask Tiggy were removed). The privacy policy still describes tutoring and Ask Tiggy, because old records may exist. Get advice before relying on either.

## 6. School outreach

Drafts and a checked list of 27 schools are in `docs/outreach/`. Nothing has been sent.
