import Link from "next/link";
import InfoPage from "@/components/seo/info-page";
import { publicMetadata } from "@/lib/seo";
const path="/whatsapp-invitation-maker";
const title="Free WhatsApp Video Invitation Maker";
const description="Make a wedding, birthday or Roka invitation for WhatsApp. Personalise the video, preview it and download a free MP4 without signing in.";
export const metadata=publicMetadata(title,description,path);
const sections=[
  [
    "How to make a WhatsApp invitation video",
    "Open an occasion below and choose a design. Replace the sample names, date, time and venue, then add music if you like. Watch the full preview and select Download MP4 before closing the tab."
  ],
  [
    "Send the video with a useful caption",
    "Attach the MP4 in the guest’s chat. Include the date, venue and a map link in plain text so guests can find them without replaying the video. Try “Please join us for Aditi and Kabir’s Roka on 12 May at noon at Rose Hall, Jaipur. Can you let us know by 5 May how many will come?”"
  ],
  [
    "Check the invitation on a phone",
    "Send a test to yourself and check the names, sound and map pin. Share the address privately. If the venue changes, send the corrected file and a short note explaining what changed."
  ]
];
const links=[
  [
    "/occasions/wedding",
    "Wedding videos"
  ],
  [
    "/occasions/engagement",
    "Roka and engagement invitations"
  ],
  [
    "/occasions/birthday",
    "Birthday videos"
  ],
  [
    "/blog/send-invitations-on-whatsapp",
    "WhatsApp sharing guide"
  ],
  [
    "/blog/wedding-invitation-messages-for-whatsapp",
    "Wedding invitation messages"
  ]
];
export default function Page(){return <InfoPage title={title} path={path}><p>{description}</p>{sections.map(([heading,body])=><section key={heading} className="space-y-2"><h2 className="font-headline text-headline-md">{heading}</h2><p>{body}</p></section>)}<nav aria-label="Related invitation resources" className="flex flex-wrap gap-4">{links.map(([href,label])=><Link key={href} href={href} className="underline underline-offset-4">{label}</Link>)}</nav><Link href="/templates" className="inline-flex min-h-12 items-center rounded-full bg-light-primary px-6 text-light-on-primary">Browse invitation designs</Link></InfoPage>;}
