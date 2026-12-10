import Link from "next/link";
import InfoPage from "@/components/seo/info-page";
import { publicMetadata } from "@/lib/seo";
const path="/rsvp-invitation";
export const metadata=publicMetadata("Digital Invitation with RSVP","Create a digital invitation with RSVP options, share a published invitation link and manage guest responses when enabled.",path);
const sections=[
  [
    "What is an RSVP invitation?",
    "An RSVP invitation asks guests whether they can attend, usually by a deadline. Include a clear response request and correct event details."
  ],
  [
    "How hosts and guests use RSVP",
    "Sign in, create an invitation and publish its link. Use the available guest response options when enabled; share any guest-specific link only with its intended recipient. Review responses using the existing invitation management tools."
  ],
  [
    "Respect guest privacy",
    "Collect only the information needed for attendance. Do not assume that opening a link or reading a WhatsApp message counts as a confirmed RSVP."
  ]
];
const links=[
  [
    "/templates",
    "Choose an invitation template"
  ],
  [
    "/blog/what-is-rsvp",
    "Learn what RSVP means"
  ],
  [
    "/demo",
    "View a sample invitation"
  ],
  [
    "/pricing",
    "Check available features"
  ]
];
export default function Page(){return <InfoPage title={"Create an RSVP invitation"} path={path}><p>Create a digital invitation with RSVP options, share a published invitation link and manage guest responses when enabled.</p>{sections.map(([heading,body])=><section key={heading} className="space-y-2"><h2 className="font-headline text-headline-md">{heading}</h2><p>{body}</p></section>)}<nav aria-label="Related invitation resources" className="flex flex-wrap gap-4">{links.map(([href,label])=><Link key={href} href={href} className="underline underline-offset-4">{label}</Link>)}</nav><Link href="/templates" className="inline-flex min-h-12 items-center rounded-full bg-light-primary px-6 text-light-on-primary">Browse invitation designs</Link></InfoPage>;}
