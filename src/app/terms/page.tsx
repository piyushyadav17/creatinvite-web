import { publicMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
export const metadata: Metadata = publicMetadata("Terms of Use", "Read CreateInvite's terms for creating, downloading and publishing digital invitations, permitted content, current free access and customer support.", "/terms");
export default function TermsPage() {
 return <><SiteHeader/><main className="mx-auto max-w-3xl space-y-6 px-gutter-md py-section-sm font-body text-body-md">
 <h1 className="font-display text-display-md-mobile">Terms of use</h1>
 <p>CreateInvite provides tools for creating, downloading and sharing invitations.</p>
 <h2 className="font-headline text-headline-md">Your content</h2><p>Use only content and photos you have permission to share. Do not publish unlawful, abusive, fraudulent or misleading content, or use the service to spam recipients.</p>
 <h2 className="font-headline text-headline-md">Public links and exports</h2><p>Check your invitation before sharing. Anyone with a published link can view its published details. You can unpublish your link, but previously downloaded or shared copies remain outside our control.</p>
 <h2 className="font-headline text-headline-md">Pricing and availability</h2><p>Paid checkout is not available at present. A displayed premium design or price does not constitute a completed purchase. Keep a downloaded copy of important invitations in case the service becomes unavailable.</p>
 <h2 className="font-headline text-headline-md">Help and reports</h2><p>Contact support to report abuse, request account assistance or report a service problem.</p><Link className="underline" href="/support">Help & support</Link>
 </main><SiteFooter/></>;
}
