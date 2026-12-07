import { publicMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
export const metadata: Metadata = publicMetadata("Privacy Policy", "Learn how CreateInvite handles account information, invitation details, guest responses, browser drafts, optional analytics and published invitation links.", "/privacy");
export default function PrivacyPage() {
 return <><SiteHeader/><main className="mx-auto max-w-3xl space-y-6 px-gutter-md py-section-sm font-body text-body-md">
 <h1 className="font-display text-display-md-mobile">Privacy policy</h1>
 <p>CreateInvite helps you create and share digital invitations. This page explains how information is used by the current invitation service.</p>
 <h2 className="font-headline text-headline-md">Information you provide</h2><p>We process account information, invitation details, uploaded photos and guest responses to provide the requested features. Your working draft and favorites may also be stored in your browser. If you choose Save on this device, a copy is stored in browser storage and is eligible for recovery for 30 days. Use Clear device copy on the Resume page or sign out to remove it. Avoid saving private information on shared devices. Support tickets and responses are stored with your account.</p>
 <h2 className="font-headline text-headline-md">Saving and publishing</h2><p>Saved invitations are associated with your account. Publishing makes the chosen invitation details accessible to anyone with the link. Only publish information you have permission to share. Unpublishing disables the link but cannot recall screenshots or copies already shared.</p>
 <h2 className="font-headline text-headline-md">Service providers</h2><p>Hosting, authentication, storage and email delivery use service providers. Opening WhatsApp or map links takes you to external services with their own privacy policies.</p>
 <h2 className="font-headline text-headline-md">Website analytics</h2><p>We use Vercel Web Analytics to understand visits, popular pages, referral sources, general location, device and browser information. Analytics is limited to selected public website pages and does not include private account, admin or individual invitation routes. Query parameters and URL fragments are removed from page URLs before sending analytics events. We do not send invitation content, email verification codes or account details as custom analytics events. <a className="underline" href="https://vercel.com/docs/analytics/privacy-policy" rel="noreferrer" target="_blank">Learn about Vercel Web Analytics privacy.</a></p>
 <p>We also use optional Google Analytics on selected public marketing pages. It is enabled only if you allow it and may use analytics cookies. You can decline or change your preference using the Google Analytics controls on this page. Advertising personalization is disabled in our tag configuration. Our measurement configuration is intended to measure site usage, not invitation content or account details. See <a href="https://policies.google.com/privacy" className="underline" rel="noreferrer" target="_blank">Google’s privacy policy</a>.</p>
 <h2 className="font-headline text-headline-md">Your choices</h2><p>Manage or unpublish invitations from your dashboard. For account deletion, correction or data access, contact support from your registered email. Do not include passwords or verification codes.</p>
 <Link className="underline" href="/support">Contact support</Link>
 </main><SiteFooter/></>;
}
