import Link from "next/link";
import InfoPage from "@/components/seo/info-page";
import { publicMetadata } from "@/lib/seo";
const path="/whatsapp-invitation-maker";
export const metadata=publicMetadata("Free WhatsApp Invitation Card Maker","Make a WhatsApp invite card for weddings, birthdays and celebrations. Download a card or publish an invitation link and share it with guests.",path);
const sections=[
  [
    "Choose a WhatsApp invite card format",
    "A downloaded image or PDF is a static copy. A published wedding invitation link opens in a browser and can include the schedule, venue and guest response options where enabled."
  ],
  [
    "How to share a wedding card on WhatsApp",
    "Choose a template, add your event details and preview. Download a card to attach to a chat, or sign in to publish a link and use the sharing action. Test the card or link before sending."
  ],
  [
    "Share safely",
    "Anyone with an active published link can view its published content. Share only with intended guests; avoid personal information that does not belong on an invitation."
  ]
];
const links=[
  [
    "/templates",
    "Choose an invitation design"
  ],
  [
    "/demo",
    "View a sample invitation"
  ],
  [
    "/blog/send-invitations-on-whatsapp",
    "Read the WhatsApp sharing guide"
  ],
  [
    "/blog/wedding-invitation-messages-for-whatsapp",
    "Wedding invitation messages"
  ]
];
export default function Page(){return <InfoPage title={"Create and share invitations on WhatsApp"} path={path}><p>Make a WhatsApp invite card for weddings, birthdays and celebrations. Download a card or publish an invitation link and share it with guests.</p>{sections.map(([heading,body])=><section key={heading} className="space-y-2"><h2 className="font-headline text-headline-md">{heading}</h2><p>{body}</p></section>)}<nav aria-label="Related invitation resources" className="flex flex-wrap gap-4">{links.map(([href,label])=><Link key={href} href={href} className="underline underline-offset-4">{label}</Link>)}</nav><Link href="/templates" className="inline-flex min-h-12 items-center rounded-full bg-light-primary px-6 text-light-on-primary">Browse invitation designs</Link></InfoPage>;}
