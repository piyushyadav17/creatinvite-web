import { occasionGuide } from "@/lib/design-guides";

import JsonLd from "@/components/seo/json-ld";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import MotionCollection from "@/components/motion/collection";
import Breadcrumbs from "@/components/seo/breadcrumbs";
import { motionDesigns } from "@/lib/motion";
import { EVENTS } from "@/lib/data";
import { OCCASION_CONTENT, isOccasionSlug } from "@/lib/occasion-content";
import { publicMetadata, absolute } from "@/lib/seo";


function occasion(event:keyof typeof OCCASION_CONTENT){
  const label=EVENTS.find(e=>e.id===event)?.label||"Event";
  const title=event==="wedding"?"Wedding Video Invitations":label+" Invitation Wording & Ideas";
  const intro=event==="wedding"?"Choose a wedding video with music and a ceremony schedule or a silent garden animation with your initials.":"Find "+label.toLowerCase()+" invitation examples in English and Hindi, with tips on which event details to include.";
  return {...OCCASION_CONTENT[event],title,intro};
}
type Props = {params:Promise<{event:string}>;searchParams:Promise<{favorites?:string}>};
export async function generateMetadata({params,searchParams}:Props):Promise<Metadata>{
  const {event}=await params;
  if(!isOccasionSlug(event))return {title:"Occasion not found",robots:{index:false,follow:false}};
  const item=occasion(event);
  const meta=publicMetadata(item.title,item.intro,"/occasions/"+event,"/occasions/"+event+"/og");

  if((await searchParams).favorites==="1")return {...meta,robots:{index:false,follow:false}};
  return meta;
}
export default async function OccasionPage({params}:Props){
  const {event}=await params;if(!isOccasionSlug(event))notFound();
  const item=occasion(event);

  const guide=occasionGuide(event);

  return <><SiteHeader/><main className="mx-auto max-w-7xl px-gutter-md py-section-sm lg:px-gutter-xl">
    <Breadcrumbs items={[{name:"Home",path:"/"},{name:"Templates",path:"/templates"},{name:item.title,path:"/occasions/"+event}]}/>
    <h1 className="font-display text-display-md-mobile text-balance lg:text-display-md">{item.title}</h1>
    <p className="mt-3 max-w-2xl font-body text-body-lg">{item.intro}</p>
    <div className="flex flex-wrap items-baseline gap-x-5">{event==="wedding"&&<Link href="#designs" className="mt-5 inline-flex min-h-12 items-center rounded-full bg-light-primary px-6 text-light-on-primary">Browse designs</Link>}
    {guide && <Link href={"/blog/"+guide.slug} className="inline-flex min-h-11 items-center text-sm font-medium text-light-tertiary underline underline-offset-4">{guide.title}</Link>}</div>
    <div id="designs" className="scroll-mt-24">
      <MotionCollection event={event}/>
    </div>
    <section className="mt-10 max-w-3xl space-y-4 font-body text-body-md">
      <h2 className="font-headline text-headline-md">What should the invitation include?</h2><p>{item.tip}</p>
      <h2 className="font-headline text-headline-md">Invitation wording examples</h2>
      <div className="space-y-3 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5"><p>{item.example}</p><p lang="hi" className="font-devanagari-serif">{item.hindi}</p><p className="text-sm text-light-on-surface-variant">Replace the example names and details with your own.</p></div>
      {event==="wedding"&&<p>Open a design, enter your names and wedding details, then preview each scene. Download the MP4 for WhatsApp or the animated HTML invitation for a browser.</p>}
      <h2 className="font-headline text-headline-md">{item.question}</h2><p>{item.answer}</p>
      <p><Link href="/blog" className="underline">Read invitation guides and wording ideas</Link> · <Link href="/pricing" className="underline">View current free features</Link></p>{["wedding","haldi","mehendi","sangeet","reception"].includes(event)&&<p><Link href="/hindi-wedding-invitation-maker" className="underline">Hindi wedding invitation maker</Link> · <Link href="/wedding-invitation-website" className="underline">Wedding invitation website</Link></p>}<p><Link href="/whatsapp-invitation-maker" className="underline">Share invitations on WhatsApp</Link> · <Link href="/rsvp-invitation" className="underline">RSVP invitations</Link></p>{<nav aria-label="Related occasions" className="flex flex-wrap gap-3">{Object.entries(OCCASION_CONTENT).filter(([id])=>id!==event).map(([id,content])=><Link key={id} href={"/occasions/"+id} className="underline">{content.title}</Link>)}</nav>}
    </section>
    {event==="wedding"&&<JsonLd data={{"@context":"https://schema.org","@type":"CollectionPage",name:item.title,url:absolute("/occasions/"+event),description:item.intro,mainEntity:{"@type":"ItemList",itemListElement:motionDesigns.map((t,i)=>({"@type":"ListItem",position:i+1,name:t.name,url:absolute("/templates/"+t.id)}))}}}/>}
  </main><SiteFooter/></>;
}
