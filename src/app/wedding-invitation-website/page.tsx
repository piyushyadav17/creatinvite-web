import Link from "next/link";
import InfoPage from "@/components/seo/info-page";
import { publicMetadata } from "@/lib/seo";
const path="/wedding-invitation-website";
const title="Wedding Invitation Website or Video?";
const description="Compare a hosted wedding invitation website, an MP4 for WhatsApp and an animated HTML file with directions. Choose a format for your wedding guests.";
export const metadata=publicMetadata(title,description,path);
const sections=[
  [
    "When you need a hosted wedding website",
    "A hosted page gives guests one address to revisit for updates. CreateInvite’s current video designs download as files. Downloading an HTML invitation does not publish a website or create a shareable URL."
  ],
  [
    "When to send a wedding video",
    "Send an MP4 when guests will open the invitation in WhatsApp. For a two-day programme, use Royal Baraat and check the pre-wedding and wedding schedules separately. Attach a map pin and a short written timetable."
  ],
  [
    "When to use an animated HTML invitation",
    "Guests can open the file in a compatible browser and use the directions. Test it on a second phone. If details change, send a revised file. For a card you published earlier, check its active link in My Invitations and republish any changes."
  ]
];
const links=[
  [
    "/occasions/wedding",
    "Compare wedding video designs"
  ],
  [
    "/templates/royal-baraat",
    "Royal Baraat wedding invitation"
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
export default function Page(){return <InfoPage title={title} path={path}><p>{description}</p>{sections.map(([heading,body])=><section key={heading} className="space-y-2"><h2 className="font-headline text-headline-md">{heading}</h2><p>{body}</p></section>)}<nav aria-label="Related invitation resources" className="flex flex-wrap gap-4">{links.map(([href,label])=><Link key={href} href={href} className="underline underline-offset-4">{label}</Link>)}</nav><Link href="/templates" className="inline-flex min-h-12 items-center rounded-full bg-light-primary px-6 text-light-on-primary">Browse invitation designs</Link></InfoPage>;}
