# Customer experience release
No database migrations, paid services, payment activation or admin redesign in this batch.
## Validation
Run npm ci, typecheck, lint and build on the exact commit; verify deployment and real-device interaction at 320, 375, 390, 768, 1024 and 1440 CSS pixels. Check gallery state restoration, category routing, long English and Hindi text, export files, OTP, draft recovery, publish/update, guest links and RSVP with authorized test accounts. Do not use real customer invitations for tests.
## Template artwork
Existing template and published snapshot renderers are retained; audit each active design separately before replacing artwork. Current hero uses the user-approved cropped reference asset, not a verified licensed full-resolution original; replace with owner-approved original/licensed artwork before public launch.
## Measurement
GA4 uses optional consent and direct measurement ID G-N84RE1RESM. Disable enhanced measurement in GA4 and verify Realtime after deployment. No simultaneous GTM loader. Public template_preview and invitation_create events use fixed names and sanitized public locations; invitation_download, invitation_publish and whatsapp_share are reserved for a later verified privacy-safe implementation. Never send personal data or invitation URLs. Vercel Analytics dashboard activation and consent verification are owner checks. No tracking on the fictional RSVP demo.
## Outstanding owner decisions
Confirm support email delivery, official social links, hero artwork license, final premium pricing and access rules. Razorpay and comprehensive SEO are separate phases.
