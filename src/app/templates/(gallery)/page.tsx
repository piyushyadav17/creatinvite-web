import { publicMetadata } from "@/lib/seo";
import {getActiveCatalog} from "@/lib/catalog-server";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/seo/breadcrumbs";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import TemplateGallery from "@/components/templates/template-gallery";
import { isEventId } from "@/lib/data";

const galleryMetadata: Metadata = publicMetadata("Free Video & Animated Invitation Templates", "Browse Royal Baraat and Ivory Garden wedding invitations. Customize your ceremony details and download a video or interactive invitation.", "/templates");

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
          Video & Animated Invitations
        </h1>
        <p className="mt-gutter-sm font-body text-body-lg text-light-on-surface-variant">
          Choose a wedding video and personalize it for free. Other occasions have wording guides while their videos are unavailable.
        </p>
        {favorites==="1"&&!templates&&<p role="alert">Saved designs are temporarily unavailable. Please refresh.</p>}
        <TemplateGallery key={initialEvent+":"+String(favorites==="1")+":"+String(restore==="1")} initialEvent={initialEvent} templates={templates??[]} restore={restore==="1"}/>
      </main>
      <SiteFooter />
    </>
  );
}

export const dynamic="force-dynamic";
