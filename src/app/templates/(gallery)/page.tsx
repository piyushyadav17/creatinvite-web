import { publicMetadata, IS_PREVIEW } from "@/lib/seo";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/seo/breadcrumbs";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import TemplateGallery from "@/components/templates/template-gallery";
import { isEventId } from "@/lib/data";

const galleryMetadata: Metadata = publicMetadata("Free Video & Animated Invitation Templates", "Make a video invitation for weddings, birthdays, festivals and more. Personalize the wording, add music and download an MP4 or animated invitation.", "/templates");

export async function generateMetadata({searchParams}:{searchParams:Promise<{favorites?:string;restore?:string;q?:string|string[]}>}):Promise<Metadata>{
 const {favorites,restore,q}=await searchParams;
 if(favorites==="1" || restore==="1")return {...galleryMetadata,robots:{index:false,follow:false}};
 if(q)return {...galleryMetadata,robots:{index:false,follow:!IS_PREVIEW}};
 return galleryMetadata;
}

export default async function TemplatesPage({
  searchParams,
}: {
  searchParams: Promise<{ event?: string; favorites?: string; restore?:string; pricing?:string }>;
}) {
  const { event, favorites, restore } = await searchParams;
  const initialEvent = typeof event==="string"&&isEventId(event)?event:"all";

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-gutter-md py-section-sm lg:px-gutter-xl">
        <Breadcrumbs items={[{name:"Home",path:"/"},{name:"Templates",path:"/templates"}]}/>
        <h1 className="font-display text-display-md-mobile text-balance md:text-display-md">
          Video & Animated Invitations
        </h1>
        <p className="mt-gutter-sm font-body text-body-lg text-light-on-surface-variant">
          Choose your occasion, edit the details and add your own music. Download a free MP4 or animated invitation.
        </p>
        <TemplateGallery key={initialEvent+":"+String(favorites==="1")+":"+String(restore==="1")} initialEvent={initialEvent} restore={restore==="1"}/>
      </main>
      <SiteFooter />
    </>
  );
}

export const dynamic="force-dynamic";
