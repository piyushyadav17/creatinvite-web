# Admin user dashboard

Routes: /admin (dedicated administrator login), /admin/dashboard (protected directory). No admin signup form. Sign in using a verified administrator account. Administrators must be granted individually by a trusted database operator, using the exact verified account UUID.

No automatic first-user admin access. Do not grant admin based on an unverified email or customer-controlled metadata. No secret API key is required.

The private.admin_members table is inaccessible to ordinary customers. The authenticated RPC validates administrator membership on every request and returns only selected user metadata. No passwords, tokens or session secrets are returned.

To grant access, use the Supabase SQL editor as a trusted operator, substituting the verified account UUID:

```sql
insert into private.admin_members (user_id)
select id from auth.users
where id = 'VERIFIED_ACCOUNT_UUID'::uuid
and email_confirmed_at is not null
on conflict (user_id) do nothing;
```

To revoke access, delete the matching membership as a trusted operator.

Dashboard counts are live database snapshots; last sign-in is not online presence. Search and pagination are server-side. Dates are shown in IST. The migration is already applied remotely; do not rerun manually there.

Validate npm ci, typecheck, lint and build, and test anonymous, ordinary user and authorized administrator access before public deployment.

## Mandatory admin TOTP

Admin password sessions are limited to 12 hours from session creation and must reference an active session belonging to a verified, non-banned admin. /admin/mfa enrolls or verifies a native TOTP factor. Do not share the QR, setup secret, or codes. Dashboard requires password + verified TOTP (aal2). Enable TOTP enrollment and verification in hosted Supabase Auth settings if disabled. Supabase Auth rate limits apply; no SMS is used. Keep a securely backed up authenticator device. For lost factors, use verified project-owner recovery through Supabase dashboard, revoke affected sessions and review audit logs before re-enrollment; never bypass MFA with customer OTP. No application recovery-code system is provided. Test real enrollment and fresh sign-in with the administrator. Customer email OTP flow unchanged.
