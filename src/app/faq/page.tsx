import Link from "next/link";
import InfoPage from "@/components/seo/info-page";
import { FAQS } from "@/lib/data";
import { publicMetadata } from "@/lib/seo";
export const metadata=publicMetadata("Digital Invitation FAQs","Get direct answers about free invitation creation, Hindi and English text, downloads, WhatsApp sharing, published links, RSVP and invitation privacy.","/faq");
export default function Page(){return <InfoPage title="Frequently asked questions" path="/faq"><p>Find answers about creating, downloading and sharing your invitation.</p>{FAQS.map(({q,a})=><section key={q} className="space-y-2 border-b border-light-outline-variant pb-4"><h2 className="font-headline text-headline-md">{q}</h2><p>{a}</p></section>)}<p>See the <Link className="underline" href="/how-it-works">creation guide</Link>, learn <Link className="underline" href="/blog/what-is-rsvp">how RSVP works</Link>, or <Link className="underline" href="/contact">contact support</Link>.</p></InfoPage>;}
