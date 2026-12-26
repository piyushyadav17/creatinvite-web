import Link from "next/link";
import InfoPage from "@/components/seo/info-page";
import { publicMetadata } from "@/lib/seo";
const path="/hindi-wedding-invitation-maker";
const title="Hindi Wedding Video Invitation Maker";
const description="Enter Hindi names and venue details in a wedding video. Preview the Devanagari text, download the MP4 and send a Hindi wedding message with it on WhatsApp.";
export const metadata=publicMetadata(title,description,path);
const sections=[
  [
    "हिंदी विवाह निमंत्रण",
    "सादर आमंत्रण। मीरा एवं आरव के शुभ विवाह के अवसर पर सपरिवार पधारकर वर-वधू को आशीर्वाद दें। 18 फ़रवरी को शाम 6 बजे, लोटस गार्डन, जयपुर। सप्रेम, शर्मा एवं वर्मा परिवार।"
  ],
  [
    "How to add Hindi details to a wedding video",
    "Enter the bride’s and groom’s names in Hindi. Add the venue and address, then check each scene for matras, spacing and family spellings. Royal Baraat has space for a pre-wedding schedule. Ivory Garden focuses on the wedding ceremony."
  ],
  [
    "Where to put a longer invitation",
    "Send the full family greeting in the WhatsApp caption with your MP4. Include the time and address there too. Some labels in the video remain in English, so watch the downloaded copy before sending it to relatives."
  ]
];
const links=[
  [
    "/occasions/wedding",
    "Compare wedding invitations"
  ],
  [
    "/blog/hindi-wedding-card-matter",
    "Hindi wedding card matter and examples"
  ],
  [
    "/blog/wedding-invitation-messages-for-whatsapp",
    "Wedding messages for WhatsApp"
  ]
];
export default function Page(){return <InfoPage title={title} path={path}><p>{description}</p>{sections.map(([heading,body])=><section lang={heading==="हिंदी विवाह निमंत्रण"?"hi":undefined} key={heading} className="space-y-2"><h2 className="font-headline text-headline-md">{heading}</h2><p>{body}</p></section>)}<nav aria-label="Related invitation resources" className="flex flex-wrap gap-4">{links.map(([href,label])=><Link key={href} href={href} className="underline underline-offset-4">{label}</Link>)}</nav><Link href="/templates" className="inline-flex min-h-12 items-center rounded-full bg-light-primary px-6 text-light-on-primary">Browse invitation designs</Link></InfoPage>;}
