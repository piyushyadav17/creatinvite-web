import type { Metadata } from "next";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
export const metadata: Metadata = {title: "Help & support", alternates: {canonical: "/support"}};
const CONTACT = "createinvite.support@gmail.com";
const topics = [{title:"Invitation or download problem",subject:"Invitation support"},{title:"Account access or data deletion",subject:"Account or data deletion request"},{title:"Report an invitation",subject:"Invitation abuse report"},{title:"Share feedback",subject:"CreateInvite feedback"}];
export default function SupportPage() {
 return <><SiteHeader/><main className="mx-auto max-w-3xl px-gutter-md py-section-sm"><h1 className="font-display text-display-md-mobile">How can we help?</h1><p className="mt-3 font-body text-body-md">Choose a topic to contact us by email. Please never send passwords, OTPs or payment credentials.</p><div className="mt-6 grid gap-3 sm:grid-cols-2">{topics.map(t=><a key={t.subject} href={"mailto:"+CONTACT+"?subject="+encodeURIComponent(t.subject)} className="flex min-h-24 items-center rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5 font-label text-label-lg">{t.title} →</a>)}</div><p className="mt-5 break-all">Email: {CONTACT}</p><p className="mt-3 text-sm">Your request is sent only when you send the email from your mail app. For deletion requests, use your registered email so ownership can be verified.</p></main><SiteFooter/></>;
}
