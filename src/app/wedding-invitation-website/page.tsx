import Link from "next/link";
import InfoPage from "@/components/seo/info-page";
import { publicMetadata } from "@/lib/seo";
const path="/wedding-invitation-website";
export const metadata=publicMetadata("Wedding Invitation Website Maker India","Create a digital wedding invitation website using an available design, event schedule, venue and published invitation link.",path);
const sections=[
  [
    "One link for your wedding details",
    "Publish a personalized invitation link with your event details and ceremony schedule. Guests can open the link in a browser; no app is required."
  ],
  [
    "Plan your Indian wedding functions",
    "Include the date, time and venue for Haldi, Mehndi, Sangeet, the wedding and reception. Share the relevant invitation with each guest."
  ],
  [
    "Preview, publish and share",
    "Choose a wedding design and preview it on a phone. Sign in to publish the link. Available features are free today; paid checkout has not launched. This is an invitation page, not a full custom wedding website builder."
  ]
];
const links=[
  [
    "/occasions/wedding",
    "Choose a wedding invitation"
  ],
  [
    "/demo",
    "See a sample invitation"
  ],
  [
    "/blog/one-invitation-for-multiple-wedding-functions",
    "Plan multiple wedding functions"
  ],
  [
    "/pricing",
    "Check current features"
  ]
];
export default function Page(){return <InfoPage title={"Create a shareable wedding invitation website"} path={path}><p>Create a digital wedding invitation website using an available design, event schedule, venue and published invitation link.</p>{sections.map(([heading,body])=><section key={heading} className="space-y-2"><h2 className="font-headline text-headline-md">{heading}</h2><p>{body}</p></section>)}<nav aria-label="Related invitation resources" className="flex flex-wrap gap-4">{links.map(([href,label])=><Link key={href} href={href} className="underline underline-offset-4">{label}</Link>)}</nav><Link href="/templates" className="inline-flex min-h-12 items-center rounded-full bg-light-primary px-6 text-light-on-primary">Browse invitation designs</Link></InfoPage>;}
