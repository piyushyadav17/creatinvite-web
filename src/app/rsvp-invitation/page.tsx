import Link from "next/link";
import InfoPage from "@/components/seo/info-page";
import { publicMetadata } from "@/lib/seo";
const path="/rsvp-invitation";
const title="RSVP Invitation Wording for WhatsApp";
const description="Ask guests to confirm attendance with a short RSVP line. Find English and Hindi examples, a reply deadline and a way to collect headcounts for your event.";
export const metadata=publicMetadata(title,description,path);
const sections=[
  [
    "What should an RSVP request include?",
    "Name the event, who to reply to, when you need a response and whether you need separate adult and child counts. Put the request in your WhatsApp caption so guests can reply directly."
  ],
  [
    "RSVP lines for a wedding reception",
    "“Please reply to Meera by 8 May with the number of adults and children joining us for dinner on 15 May.” In Hindi, “कृपया 8 मई तक मीरा को बताएँ कि 15 मई के रात्रिभोज में कितने बड़े और बच्चे आएँगे।”"
  ],
  [
    "Where do the replies go?",
    "For a video invitation, count the replies in your chat. An MP4 cannot collect responses. If you have an earlier published card with RSVP enabled, check My Invitations for responses and send each personal guest link privately."
  ]
];
const links=[
  [
    "/blog/what-is-rsvp",
    "RSVP meaning and sample replies"
  ],
  [
    "/occasions/reception",
    "Wedding reception videos"
  ],
  [
    "/whatsapp-invitation-maker",
    "WhatsApp video invitation maker"
  ],
  [
    "/blog/invitation-card-checklist",
    "Check your invitation details"
  ]
];
export default function Page(){return <InfoPage title={title} path={path}><p>{description}</p>{sections.map(([heading,body])=><section key={heading} className="space-y-2"><h2 className="font-headline text-headline-md">{heading}</h2><p>{body}</p></section>)}<nav aria-label="Related invitation resources" className="flex flex-wrap gap-4">{links.map(([href,label])=><Link key={href} href={href} className="underline underline-offset-4">{label}</Link>)}</nav><Link href="/templates" className="inline-flex min-h-12 items-center rounded-full bg-light-primary px-6 text-light-on-primary">Browse invitation designs</Link></InfoPage>;}
