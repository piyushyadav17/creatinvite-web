import { occasionGuide } from "@/lib/design-guides";
import {cache} from "react";
import JsonLd from "@/components/seo/json-ld";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import TemplateGallery from "@/components/templates/template-gallery";
import Breadcrumbs from "@/components/seo/breadcrumbs";
import { getActiveCatalog } from "@/lib/catalog-server";
import { OCCASION_CONTENT, isOccasionSlug } from "@/lib/occasion-content";
import { publicMetadata, indexableTemplates, absolute } from "@/lib/seo";

const catalogForPage=cache(getActiveCatalog);
type Props = {params:Promise<{event:string}>;searchParams:Promise<{favorites?:string}>};
export async function generateMetadata({params,searchParams}:Props):Promise<Metadata>{
  const {event}=await params;
  if(!isOccasionSlug(event))return {title:"Occasion not found",robots:{index:false,follow:false}};
  const item=OCCASION_CONTENT[event];
  const meta=publicMetadata(item.title,item.intro,"/occasions/"+event,"/occasions/"+event+"/og");
  const catalog=await catalogForPage().catch(()=>[]);
  if((await searchParams).favorites==="1")return {...meta,robots:{index:false,follow:false}};
  return catalog.some(t=>t.event===event)?meta:{...meta,robots:{index:false,follow:true}};
}
export default async function OccasionPage({params}:Props){
  const {event}=await params;if(!isOccasionSlug(event))notFound();
  const item=OCCASION_CONTENT[event];
  const catalog=await catalogForPage().catch(()=>null);
  const guide=occasionGuide(event);
  const templates=catalog?.filter(t=>t.event===event);
  return <><SiteHeader/><main className="mx-auto max-w-7xl px-gutter-md py-section-sm lg:px-gutter-xl">
    <Breadcrumbs items={[{name:"Home",path:"/"},{name:"Templates",path:"/templates"},{name:item.title,path:"/occasions/"+event}]}/>
    <h1 className="font-display text-display-md-mobile text-balance lg:text-display-md">{item.title}</h1>
    <p className="mt-3 max-w-2xl font-body text-body-lg">{item.intro}</p>
    <div className="flex flex-wrap items-baseline gap-x-5"><Link href="#designs" className="mt-5 inline-flex min-h-12 items-center rounded-full bg-light-primary px-6 text-light-on-primary">Browse designs</Link>
    {guide && <Link href={"/blog/"+guide.slug} className="inline-flex min-h-11 items-center text-sm font-medium text-light-tertiary underline underline-offset-4">{guide.title}</Link>}</div>
    <div id="designs" className="scroll-mt-24">
    {templates?<TemplateGallery initialEvent={event} templates={templates}/>:<p role="alert" className="mt-6">Designs are temporarily unavailable. Please try again.</p>}</div>
    {!!templates?.length&&<section className="mt-8"><h2 className="font-headline text-headline-md">Explore individual designs</h2><ul className="mt-3 flex flex-wrap gap-2">{indexableTemplates(templates).map(t=><li key={t.id}><Link href={"/templates/"+t.id} className="inline-flex min-h-11 items-center rounded-full border border-light-outline-variant px-4 text-sm underline-offset-4 hover:underline">{t.name}</Link></li>)}</ul></section>}
    <section className="mt-10 max-w-3xl space-y-4 font-body text-body-md">
      <h2 className="font-headline text-headline-md">What should the invitation include?</h2><p>{item.tip}</p>
      <h2 className="font-headline text-headline-md">Invitation wording examples</h2>
      <div className="space-y-3 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-5"><p>{item.example}</p><p lang="hi" className="font-devanagari-serif">{item.hindi}</p><p className="text-sm text-light-on-surface-variant">Replace the example names and details with your own.</p></div>
      <h2 className="font-headline text-headline-md">How to create and share your card</h2><ol className="list-decimal space-y-2 pl-5"><li>Choose a design for this occasion.</li><li>Personalize your names, message, venue and date. Preview the card.</li><li>Download PNG, JPG or PDF, or sign in to publish a link for WhatsApp.</li></ol>
      <h2 className="font-headline text-headline-md">{item.question}</h2><p>{item.answer}</p>
      <p><Link href="/blog" className="underline">Read invitation guides and wording ideas</Link> · <Link href="/pricing" className="underline">View current free features</Link></p>{["wedding","haldi","mehendi","sangeet","reception"].includes(event)&&<p><Link href="/hindi-wedding-invitation-maker" className="underline">Hindi wedding invitation maker</Link> · <Link href="/wedding-invitation-website" className="underline">Wedding invitation website</Link></p>}<p><Link href="/whatsapp-invitation-maker" className="underline">Share invitations on WhatsApp</Link> · <Link href="/rsvp-invitation" className="underline">RSVP invitations</Link></p>{!!catalog?.length&&<nav aria-label="Related occasions" className="flex flex-wrap gap-3">{Object.entries(OCCASION_CONTENT).filter(([id])=>id!==event&&catalog.some(t=>t.event===id)).map(([id,content])=><Link key={id} href={"/occasions/"+id} className="underline">{content.title}</Link>)}</nav>}
    </section>
    {!!templates?.length&&<JsonLd data={{"@context":"https://schema.org","@type":"CollectionPage",name:item.title,url:absolute("/occasions/"+event),description:item.intro,mainEntity:{"@type":"ItemList",itemListElement:indexableTemplates(templates).map((t,i)=>({"@type":"ListItem",position:i+1,name:t.name,url:absolute("/templates/"+t.id)}))}}}/>}
  </main><SiteFooter/></>;
}
