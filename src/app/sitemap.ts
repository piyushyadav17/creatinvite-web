import type { MetadataRoute } from "next";
import { ARTICLES } from "@/lib/blog-content";
import { OCCASION_CONTENT,isOccasionSlug } from "@/lib/occasion-content";
import { getActiveCatalog } from "@/lib/catalog-server";
import { absolute,indexableTemplates } from "@/lib/seo";
import { templateArtworkUrl } from "@/lib/template-image-seo";
export const dynamic="force-dynamic";
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 if(process.env.VERCEL_ENV === "preview")return [];
 // Fail temporarily on a catalog outage instead of serving a successful partial sitemap.
 // An intentionally empty active catalog is still valid.
 const catalog=await getActiveCatalog();
 const templates=indexableTemplates(catalog).filter(t=>isOccasionSlug(t.event));
 const pages=["/","/templates","/pricing","/about","/contact","/faq","/how-it-works","/privacy","/terms","/blog","/hindi-wedding-invitation-maker","/whatsapp-invitation-maker","/wedding-invitation-website","/rsvp-invitation",...Object.keys(OCCASION_CONTENT).filter(event=>catalog.some(t=>t.event===event)).map(event=>"/occasions/"+event)];
 return [
  ...[...new Set(pages)].map(path=>({url:absolute(path)})),
  ...templates.map(t=>({url:absolute("/templates/"+t.id),images:[templateArtworkUrl(t)]})),
  ...ARTICLES.map(a=>({url:absolute("/blog/"+a.slug),lastModified:a.updated})),
 ];
}
