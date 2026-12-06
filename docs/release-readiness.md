# Release readiness and future payments
- Existing orders and payments tables are not a live payment integration. Keep checkout disabled.
- Future integration: derive amount and currency from server-side catalog, snapshot price in order, use unique provider order/payment references, verify webhook signatures and amount/currency, idempotently transition payment state, grant entitlements only after verified capture, record refunds and coupon redemption. Never trust client-side totals or mark an order paid from a browser callback.
- Before launch: test two independent customer accounts for owner isolation; publish/unpublish, share on another phone, RSVP, download PNG/JPG/PDF, Hindi and long names; test admin denial, MFA, email delivery, and sign-out.
- Monitor project usage (database, storage, egress, email), Vercel deployment/runtime errors and backup availability. Do not enable paid features without approval.
- Recovery: export and securely store backups; verify restore on an isolated project before changing production; use Vercel rollback to restore last known-good deployment. Do not roll back database migrations blindly.
- Beta: ask consenting wedding and birthday hosts to create, preview, publish and share; record completion and errors without invitation content or personal data. Use support feedback email for reports. Real beta and backup restore remain acceptance gates.
