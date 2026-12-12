import "../../../../public/motion/fonts.css";
import type { Metadata } from "next";
import { notFound,redirect } from "next/navigation";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import JsonLd from "@/components/seo/json-ld";
import Studio from "@/components/motion/studio";
import { absolute, publicMetadata, IS_PREVIEW } from "@/lib/seo";
import { motionById } from "@/lib/motion";
import { getActiveCatalog } from "@/lib/catalog-server";

type Props={params:Promise<{id:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const {id}=await params;
  const design=motionById(id);
  if(!design)return {title:"Template unavailable",robots:{index:false,follow:false}};
  const path="/templates/"+id;
  return {
    ...publicMetadata(design.name+" "+design.label+" Video Invitation",design.description+" Edit your invitation and download a free MP4.",path,path+"/og"),
    robots:{index:!IS_PREVIEW,follow:!IS_PREVIEW,"max-image-preview":"large"},
  };
}

export default async function TemplatePage({params}:Props){
  const {id}=await params;
  const design=motionById(id);
  if(!design){
    // Retain a path back from indexed card URLs without offering the retired cards.
    const previous=(await getActiveCatalog()).find(item=>item.id===id);
    if(!previous)notFound();
    redirect("/templates?event="+encodeURIComponent(previous.event));
  }
  return <>
    <SiteHeader/>
    <Studio key={id} initial={design}/>
    <JsonLd data={{"@context":"https://schema.org","@type":"WebPage",url:absolute("/templates/"+id),name:design.name,primaryImageOfPage:{"@type":"ImageObject",contentUrl:absolute(design.poster),description:design.alt}}}/>
    <SiteFooter/>
  </>;
}
