import type { MetadataRoute } from "next";
import { ARTICLES } from "@/lib/blog-content";
import { OCCASION_CONTENT } from "@/lib/occasion-content";
import { motionDesigns } from "@/lib/motion";
import { absolute } from "@/lib/seo";

export const dynamic="force-dynamic";
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 if(process.env.VERCEL_ENV === "preview")return [];
 const pages=["/","/templates","/pricing","/about","/contact","/faq","/how-it-works","/privacy","/terms","/blog","/hindi-wedding-invitation-maker","/whatsapp-invitation-maker","/wedding-invitation-website","/rsvp-invitation",...Object.keys(OCCASION_CONTENT).map(event=>"/occasions/"+event)];
 return [
  ...[...new Set(pages)].map(path=>({url:absolute(path)})),
  ...motionDesigns.map(t=>({url:absolute("/templates/"+t.id),images:[absolute(t.poster)]})),
  ...ARTICLES.map(a=>({url:absolute("/blog/"+a.slug),lastModified:a.updated})),
 ];
}
