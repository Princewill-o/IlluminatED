# The IllumWorld iPhone and iPad app

`ios/IlluminatED.xcodeproj`, bundle ID `uk.co.illumed.app`, Apple team `P7K4GD5C95`. Sideways only.

- **Title screen** (native): Play, Careers, Certificates and Practice, with today's practice goal. Practice and the Focus timer work offline. The design rules are in `docs/game/phone-ux-laws.md`.
- **Play** opens the 3D city full screen from www.illumed.co.uk, so the game updates without a new App Store version.
- Nothing is sold in this version. Pages that take payment show a notice instead (`src/lib/native-ios.ts`).
- Google sign-in is hidden in the app: Google blocks it inside apps, and Apple would then also ask for Sign in with Apple. People use email and password.

## Send a build to TestFlight

Do steps 1 and 2 once.

1. **App Store Connect** > Apps > **+** > New App: iOS, name `IllumWorld`, language English (UK), bundle ID `uk.co.illumed.app`, SKU `illumworld`.
   If the bundle ID isn't in the list, add it first at developer.apple.com > Identifiers.
2. **GitHub** > this repository > Settings > Secrets and variables > Actions, add three secrets (the same App Store Connect key your other apps use):
   `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_PRIVATE_KEY` (the whole `.p8` file).
3. **Actions** > "Send the iPhone app to TestFlight" > Run workflow, or push to the `testflight` branch. Builds number themselves.
4. The build appears in TestFlight after about 15 minutes. Add yourself under Internal Testing. A public link needs Apple's short beta review.

## Before the App Store

- Test on a real iPhone: frame rate and heat after 10 minutes, sound, sign in, one shift, one certificate.
- Privacy answers must match `PrivacyInfo.xcprivacy` and the privacy policy. Accounts are for ages 13 and over; there is chat between players, so answer the age questions to match.
- Give App Review a working test account and say where reporting, blocking and account deletion are.
- Company names and logos: attach the written permission you hold, or review may ask for it.

## Checks

Every change to `ios/` builds the app and runs the tests on a simulator (`.github/workflows/ios.yml`). The pictures they take are attached to the run as `iOS-pictures`.
