import Link from "next/link";
import { publicMetadata } from "@/lib/seo";
import {getActiveCatalog} from "@/lib/catalog-server";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/seo/breadcrumbs";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import TemplateGallery from "@/components/templates/template-gallery";
import { isEventId } from "@/lib/data";

const galleryMetadata: Metadata = publicMetadata("Free Editable Invitation Card Templates", "Browse free invitation card templates, card designs and invitation formats for weddings, birthdays, engagement and Indian ceremonies. Edit in English or Hindi.", "/templates");

export async function generateMetadata({searchParams}:{searchParams:Promise<{favorites?:string;restore?:string}>}):Promise<Metadata>{
 const {favorites,restore}=await searchParams;
 return favorites==="1"||restore==="1"?{...galleryMetadata,robots:{index:false,follow:false}}:galleryMetadata;
}

export default async function TemplatesPage({
  searchParams,
}: {
  searchParams: Promise<{ event?: string; favorites?: string; restore?:string; pricing?:string }>;
}) {
  const { event, favorites, restore } = await searchParams;
  const templates = await getActiveCatalog().catch(() => null);
  const initialEvent = typeof event==="string"&&isEventId(event)?event:"all";

  return (
    <>
      <SiteHeader availableEvents={templates?Array.from(new Map(templates.map(t=>[t.event,{id:t.event,label:t.eventLabel}])).values()):undefined} />
      <main className="mx-auto max-w-7xl px-gutter-md py-section-sm lg:px-gutter-xl">
        <Breadcrumbs items={[{name:"Home",path:"/"},{name:"Templates",path:"/templates"}]}/>
        <h1 className="font-display text-display-md-mobile text-balance md:text-display-md">
          Find an Invitation Template for Your Occasion
        </h1>
        <p className="mt-gutter-sm font-body text-body-lg text-light-on-surface-variant">
          Find a design by occasion, colour or theme. Try “ring ceremony”, “first birthday” or “गृह प्रवेश”, then add your own words and event details.
        </p>
        {templates && templates.length > 0 && <nav aria-label="Invitation occasions" className="mt-5 flex flex-wrap gap-3">{Array.from(new Map(templates.map(t=>[t.event,t.eventLabel])).entries()).filter(([id])=>["wedding","birthday","engagement","haldi","mehendi","sangeet","reception","housewarming","baby-shower","anniversary","festival","party","other"].includes(id)).map(([id,label])=><Link key={id} href={"/occasions/"+id} className="underline underline-offset-4">{label} invitation templates</Link>)}</nav>}
        {templates ? <TemplateGallery key={initialEvent+":"+String(favorites==="1")+":"+String(restore==="1")} initialEvent={initialEvent} templates={templates} restore={restore==="1"} /> : <div role="alert" className="mt-8 rounded-xl border border-light-outline-variant p-6 text-center"><p>We could not load invitation designs right now. Your saved invitations are safe.</p><Link href="/templates" className="mt-4 inline-flex min-h-12 items-center rounded-full bg-light-primary px-6 text-light-on-primary">Try again</Link></div>}
      </main>
      <SiteFooter />
    </>
  );
}

export const dynamic="force-dynamic";
