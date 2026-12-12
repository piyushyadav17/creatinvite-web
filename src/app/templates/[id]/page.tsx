import { luxeSpec } from "@/lib/luxe-artwork";
import { occasionGuide } from "@/lib/design-guides";
import StartTemplateLink from "@/components/seo/start-template-link";
import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import InvitationCard from "@/components/invitation-card";
import Breadcrumbs from "@/components/seo/breadcrumbs";
import JsonLd from "@/components/seo/json-ld";
import { templateArtworkAlt, templateArtworkUrl } from "@/lib/template-image-seo";
import { getActiveCatalog } from "@/lib/catalog-server";
import { DEFAULT_DRAFT, draftFromTemplate } from "@/lib/draft-store";
import { absolute, indexableTemplates, IS_PREVIEW, publicMetadata } from "@/lib/seo";
import { OCCASION_CONTENT, isOccasionSlug } from "@/lib/occasion-content";

export const dynamic="force-dynamic";
const catalogForPage=cache(getActiveCatalog);
type Props={params:Promise<{id:string}>};
const designTitles: Record<string, string> = {
 "blush-rose-engagement": "Blush Rose Roka & Ring Ceremony Invitation",
 "birthday-kids-5": "Jungle First Birthday Invitation – Little Wonders Garden",
 "birthday-kids-6": "Castle First Birthday Invitation – Little Wonders Grand",
};

export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {id}=await params;const catalog=await catalogForPage();const t=catalog.find(t=>t.id===id);
 if(!t)return {title:"Template unavailable",robots:{index:false,follow:false}};
 const title = designTitles[t.id] ?? (t.name.includes(" · ")
   ? t.name.replace(" · ", " – ")+" Invitation"
   : t.name.toLowerCase().includes(t.eventLabel.toLowerCase()) ? t.name+" Invitation" : t.name+" | "+t.eventLabel+" Invitation");
 const meta=publicMetadata(title, "Edit "+t.name+" in English or Hindi. Add a date and venue, preview your invitation and download it free or publish a link.", "/templates/"+id, "/templates/"+id+"/og");
 // Alternate variants and custom categories without unique landing content stay accessible but out of the index.
 return indexableTemplates(catalog).some(item=>item.id===id)&&isOccasionSlug(t.event)?{...meta,robots:{index:!IS_PREVIEW,follow:!IS_PREVIEW,"max-image-preview":"large"}}:{...meta,robots:{index:false,follow:true}};
}
export default async function TemplatePage({params}:Props){
 const {id}=await params;const catalog=await catalogForPage();const t=catalog.find(t=>t.id===id);if(!t)notFound();
 const occasion=isOccasionSlug(t.event)?OCCASION_CONTENT[t.event]:null;
 const category=occasion?"/occasions/"+t.event:"/templates?event="+t.event;
 const draft={...DEFAULT_DRAFT,...draftFromTemplate(t.id,t),message:"",rsvp:""};
 const artworkAlt=templateArtworkAlt(t);
 const artworkUrl=templateArtworkUrl(t);
 const guide = isOccasionSlug(t.event) ? occasionGuide(t.event) : undefined;
 const siblings = indexableTemplates(catalog).filter(v=>v.event===t.event);
 const start = siblings.findIndex(v=>v.id===id)+1;
 const related = [...siblings.slice(start), ...siblings.slice(0,start)].filter(v=>v.id!==id).slice(0,4);
 return <><SiteHeader/><main className="mx-auto max-w-5xl px-gutter-md py-section-sm lg:px-gutter-xl">
  <JsonLd data={{"@context":"https://schema.org","@type":"WebPage",url:absolute("/templates/"+id),name:t.name,primaryImageOfPage:{"@type":"ImageObject",contentUrl:artworkUrl,description:artworkAlt}}}/>
  <Breadcrumbs items={[{name:"Home",path:"/"},{name:"Templates",path:"/templates"},{name:t.eventLabel,path:category},{name:t.name,path:"/templates/"+id}]}/>
  <div className="grid min-w-0 gap-8 md:grid-cols-2 md:items-start">
   <InvitationCard draft={draft} artworkAlt={artworkAlt} className="mx-auto max-w-md"/>
   <section className="min-w-0 space-y-5"><p className="font-label text-label-sm uppercase tracking-widest text-light-tertiary">{t.eventLabel} · {t.styles.join(" · ")}</p>
   <h1 className="font-display text-display-md-mobile text-balance">{t.name}</h1>
   {!t.id.startsWith("custom-")&&<p>{luxeSpec(t.id).description}.</p>}
   <p>Add your own names, date, message and venue in English or Hindi. This preview shows sample details.</p>
   {occasion&&<p>{occasion.tip}</p>}
   <div className="flex flex-wrap gap-3"><StartTemplateLink template={t}/><Link href={"/preview?template="+id} className="inline-flex min-h-12 items-center rounded-full border px-6">Preview</Link></div>
   <p className="text-sm text-light-on-surface-variant">Available designs can be previewed and downloaded. Sign in to save to your account, publish links or manage RSVPs.</p>
   {occasion&&<div className="rounded-xl border border-light-outline-variant p-4"><h2 className="font-headline text-headline-sm">Sample wording</h2><p className="mt-2">{occasion.example}</p><p lang="hi" className="mt-2 font-devanagari-serif">{occasion.hindi}</p></div>}
   </section>
  </div>
  <section className="mt-10 space-y-3">{related.length>0&&<><h2 className="font-headline text-headline-md">More {t.eventLabel.toLowerCase()} designs</h2><ul className="flex flex-wrap gap-3">{related.map(item=><li key={item.id}><Link className="underline" href={"/templates/"+item.id}>{item.name}</Link></li>)}</ul></>}<p><Link href={category} className="underline">Explore this occasion</Link> · <Link href={guide?"/blog/"+guide.slug:"/blog"} className="underline">{guide?.title??"Invitation guides"}</Link></p></section>
 </main><SiteFooter/></>;
}
