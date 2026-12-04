# Authentication setup

Supabase configuration is supplied through environment variables. Production and preview values are configured in Vercel; development uses localhost:3000 for the site origin. Missing Supabase values disable authentication safely. Never commit a privileged secret key. The application requires a Supabase publishable key (sb_publishable_ prefix). To run locally, copy .env.example to .env.local or use Vercel env pull. Keep local environment files out of Git.

Requires Node.js 22 or newer. Copy .env.example to .env.local; obtain the publishable key from the Supabase project's Connect panel. Configure the same variables in the hosting environment. Do not use a service role or secret key. Set NEXT_PUBLIC_SITE_URL to the exact HTTPS deployment origin.

In Supabase Authentication URL Configuration, set Site URL and add the exact /auth/callback and /auth/callback?flow=recovery redirect URLs for localhost and the production origin. Enable email/password and email confirmation. For confirmation and recovery across devices, configure email templates to point to {{ .RedirectTo }} or {{ .SiteURL }}/auth/callback with token_hash={{ .TokenHash }} and type=email or recovery respectively (use the SiteURL form for a single production origin). Check that the links do not contain duplicate query strings. Default PKCE links need the browser that initiated the request.

Supabase's built-in email sender is restricted; configure a suitable SMTP provider and test real delivery before public launch. Google OAuth is off by default; configure provider credentials and allowed redirect URI in Google and Supabase, then set NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true. Never commit OAuth secrets.

The profiles migration was applied remotely; do not rerun manually on the same project. RLS restricts profile reads and writes to the owner. Drafts remain browser-local, and explicit logout clears them. The account page is protected server-side; the existing guest creation/dashboard flow remains available.

Before deployment run npm ci, npm run typecheck, npm run lint, npm run build and test signup, confirmation, sign-in, password reset, logout, expired sessions and separate-user profile isolation. The lockfile was updated offline using existing registry lock metadata; npm installation/build have not been verified in this environment.

## Point 02 password recovery

Configure the hosted **Reset password** email template to use `<a href="{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=recovery">Reset password</a>`. Confirmation template uses the same route with `type=email`. Use the canonical production domain in Site URL. The verified recovery token sets a ten-minute, HttpOnly session-bound marker. Normal signed-in password changes require the current password. Old PKCE-only recovery links do not grant password-change authorization; request a fresh token-hash recovery email after template configuration. Successful password changes revoke refresh sessions globally and return to sign-in. Previously issued access tokens can remain valid until expiry. Do not enable public signup until real SMTP delivery and recovery have been tested.

## Customer email OTP

Hosted Supabase dashboard: set both Confirm signup and Magic Link email templates to include `{{ .Token }}` (six digits) instead of a confirmation URL; keep email confirmation enabled, set OTP expiry to 300 seconds and resend interval to 60 seconds. Use authenticated Brevo sender `noreply@createinvite.in`. The customer login and registration routes now share the OTP flow. Admin password login remains separate; legacy password recovery routes remain for admin recovery. Save currently means browser-tab draft, not permanent storage. Publishing is not implemented yet. Test new and existing user OTP delivery before declaring the feature complete.

## Database naming convention

Use camelCase for new application-owned table columns (e.g. `firstName`, `createdAt`, `updatedAt`). Quote mixed-case identifiers in PostgreSQL SQL. Keep Supabase-managed auth columns and existing RPC response contracts unchanged. `profiles.createdAt` defaults to now; `profiles.updatedAt` is maintained by its update trigger.

## Customer profile management

/account displays verified email, member date, updated date and editable firstName, lastName, mobileNumber and gender. Email is read-only. Profile changes use the authenticated owner's id, shared Zod validation and owner-only RLS; createdAt and updatedAt are database managed. Existing legacy profiles may have missing fields; no names are guessed. Invitation drafts remain browser-local. City/state are deferred.
