# Invitation UX and search QA

Review branch: `fix/invitation-ux-search-discoverability`. Baseline: `c9f42451c4b32b8f2a6827ffc3defd55d56fe78a`.

## Local checks

Use the checked-in npm lockfile with Node 22 or newer:

```sh
npm ci
npm test
npm run typecheck
npm run lint
npm run build
```

The existing three lint warnings in admin MFA, ordinary OTP navigation and the unused recent-invitations component predate this change. No lint or TypeScript errors were suppressed.

## Browser tests

Playwright is supplied by the execution environment, rather than added to application dependencies. Set `PLAYWRIGHT_MODULE` to its absolute `index.mjs` path. If needed, set `PLAYWRIGHT_EXECUTABLE_PATH` and `PLAYWRIGHT_ARGS` (a JSON array of launch flags).

Run the catalog fixture in one terminal:

```sh
node scripts/customer-catalog-fixture.mjs --serve
```

Run the app in a second terminal:

```sh
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54329 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_fixture npm run dev -- --hostname 127.0.0.1
```

Run `npm run test:seo` and `npm run test:browser`. These check rendered HTML, canonical URLs, unique metadata, social image dimensions, private-route headers, invalid route status codes, mobile layouts, gallery/editor navigation, schedules, device recovery and PNG/JPG/PDF exports.

For the customer authentication/publication regression, replace the catalog fixture with:

```sh
node scripts/ux-test-fixture.mjs
```

Then run `npm run test:ux`. This fixture uses fictional email addresses and synthetic sessions, holds all state only in memory, and never sends an email or accesses Supabase. The test rejects non-local app origins. Do not configure a deployed application to use this service. Authentication, publication and unpublication results from this fixture do not establish live email delivery, real RLS behavior or live publication success.

`QA_SCREENSHOT_DIR` optionally saves screenshots. Browser widths: 320, 360, 375, 390, 414, 768, 1024 and 1440. Pixel 7 settings are Chromium emulation, not physical Android. No physical phone, Safari, WebKit or Firefox result is implied.

`npm run test:browser` includes the older broader customer regression at nine widths and all 69 built-in template previews. Assertions wait for gallery state transitions; browser history URL updates can precede React rendering.

## Optional performance lab

`scripts/performance-smoke.mjs` accepts a provided Lighthouse module path through `LIGHTHOUSE_MODULE`, the same Playwright variables, and optional `PERFORMANCE_ORIGIN` and `PERFORMANCE_OUTPUT`. Run it against a production build with an isolated catalog service. TBT is a lab measure; it is not field INP. A single run is diagnostic and not evidence of a real-user performance improvement.

## Required live follow-up

Use an authorized designated test inbox to verify both Supabase Confirm signup and Magic Link templates emit a six-digit `{{ .Token }}`. Do not change SMTP or authentication settings as part of this branch. Real delivery, expiry and provider resend limits cannot be established by the in-memory fixture.

With an authorized fictional invitation, verify publication, a separate signed-out guest session, identical Copy Link/WhatsApp URLs, RSVP/calendar where configured, unpublication and cleanup. Never use real customer invitations for QA. No WhatsApp message needs to be sent.

Check Search Console and Bing Webmaster Tools after approval and production deployment. Retain the existing verification token. Submit the canonical sitemap only after the production release. No rankings, indexing or AI citations are guaranteed.
