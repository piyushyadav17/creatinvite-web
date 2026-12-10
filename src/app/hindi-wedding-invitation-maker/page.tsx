import Link from "next/link";
import InfoPage from "@/components/seo/info-page";
import { publicMetadata } from "@/lib/seo";
const path="/hindi-wedding-invitation-maker";
export const metadata=publicMetadata("Free Hindi Wedding Invitation Card Maker","Create a digital wedding invitation card in Hindi with editable names, venue and marriage card template wording. Preview your Hindi text before downloading.",path);
const sections=[
  [
    "हिंदी विवाह निमंत्रण",
    "सादर आमंत्रण। [नाम] एवं [नाम] के शुभ विवाह के अवसर पर सपरिवार पधारकर वर-वधू को आशीर्वाद दें। दिनांक: [दिनांक]। समय: [समय]। स्थान: [स्थान]।"
  ],
  [
    "How to personalize a Hindi marriage invitation card",
    "Choose an available wedding design. Add Hindi names, family details, venue and ceremony wording. Preview the Devanagari text for readability before downloading or publishing."
  ],
  [
    "Choose the right format",
    "Download an available PNG, JPG or PDF or sign in to publish a shareable link. Hindi text support does not mean every screen is translated."
  ]
];
const links=[
  [
    "/occasions/wedding",
    "Browse wedding invitation templates"
  ],
  [
    "/blog/hindi-wedding-card-matter",
    "Read Hindi wedding card matter"
  ]
];
export default function Page(){return <InfoPage title={"Make a wedding invitation in Hindi"} path={path}><p>Create a digital wedding invitation card in Hindi with editable names, venue and marriage card template wording. Preview your Hindi text before downloading.</p>{sections.map(([heading,body])=><section key={heading} className="space-y-2"><h2 className="font-headline text-headline-md">{heading}</h2><p>{body}</p></section>)}<nav aria-label="Related invitation resources" className="flex flex-wrap gap-4">{links.map(([href,label])=><Link key={href} href={href} className="underline underline-offset-4">{label}</Link>)}</nav><Link href="/templates" className="inline-flex min-h-12 items-center rounded-full bg-light-primary px-6 text-light-on-primary">Browse invitation designs</Link></InfoPage>;}
