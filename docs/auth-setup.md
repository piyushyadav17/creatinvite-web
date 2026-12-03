# Authentication setup

Temporary public defaults are configured in `src/lib/supabase/config.ts` so this project can initialize without deployment environment variables. Explicit environment values override these defaults. Development defaults to localhost:3000 and production to https://createinvite.in. Remove the defaults when deployment variables are configured; never commit a privileged secret key.

Requires Node.js 22 or newer. Copy .env.example to .env.local; obtain the publishable key from the Supabase project's Connect panel. Configure the same variables in the hosting environment. Do not use a service role or secret key. Set NEXT_PUBLIC_SITE_URL to the exact HTTPS deployment origin.

In Supabase Authentication URL Configuration, set Site URL and add the exact /auth/callback and /auth/callback?flow=recovery redirect URLs for localhost and the production origin. Enable email/password and email confirmation. For confirmation and recovery across devices, configure email templates to point to {{ .RedirectTo }} or {{ .SiteURL }}/auth/callback with token_hash={{ .TokenHash }} and type=email or recovery respectively (use the SiteURL form for a single production origin). Check that the links do not contain duplicate query strings. Default PKCE links need the browser that initiated the request.

Supabase's built-in email sender is restricted; configure a suitable SMTP provider and test real delivery before public launch. Google OAuth is off by default; configure provider credentials and allowed redirect URI in Google and Supabase, then set NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true. Never commit OAuth secrets.

The profiles migration was applied remotely; do not rerun manually on the same project. RLS restricts profile reads and writes to the owner. Drafts remain browser-local, and explicit logout clears them. The account page is protected server-side; the existing guest creation/dashboard flow remains available.

Before deployment run npm ci, npm run typecheck, npm run lint, npm run build and test signup, confirmation, sign-in, password reset, logout, expired sessions and separate-user profile isolation. The lockfile was updated offline using existing registry lock metadata; npm installation/build have not been verified in this environment.
