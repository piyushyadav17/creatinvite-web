import type { Metadata } from "next";
import type { Template } from "@/lib/data";
import { curateTemplates } from "@/lib/template-curation";

export const SITE = "https://www.createinvite.in";
export const BRAND = "CreateInvite.in";
export const IS_PREVIEW = process.env.VERCEL_ENV === "preview";
export const CONTACT_EMAIL = "createinvite.support@gmail.com";
export const CONTACT_PHONE = "+91 99102 22330";
export const HOME_TITLE = "Free Invitation Card Maker Online | CreateInvite.in";
export const HOME_DESCRIPTION = "Create wedding, birthday and Indian celebration cards with our free digital invitation maker. Personalize in English or Hindi, download PNG, JPG or PDF, or share a link on WhatsApp.";
export const PRIVATE_ROBOTS = { index: false, follow: false } as const;
export const absolute = (path: string) => new URL(path, SITE).href;

export function publicMetadata(title: string, description: string, path: string, image = "/og"): Metadata {
  const url = absolute(path);
  const displayTitle = title.replace(/ \| CreateInvite(?:\.in)?$/, "") + " | " + BRAND;
  return {
    title: { absolute: displayTitle }, description, alternates: { canonical: url },
    robots: { index: !IS_PREVIEW, follow: !IS_PREVIEW },
    openGraph: { type: "website", title: displayTitle, description, url, siteName: BRAND, locale: "en_IN", images: [{ url: absolute(image), width: 1200, height: 630, alt: image === "/og" ? "CreateInvite digital invitation" : title }] },
    twitter: { card: "summary_large_image", title: displayTitle, description, images: [absolute(image)] },
  };
}

export function breadcrumbSchema(items: {name:string; path:string}[]) {
  return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: absolute(item.path) })) };
}

export const organizationSchema = { "@context": "https://schema.org", "@type": "Organization", "@id": SITE + "/#organization", name: BRAND, url: SITE, logo: absolute("/images/createinvite-icon.png"), contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: CONTACT_EMAIL, telephone: CONTACT_PHONE, areaServed: "IN" } };
export const websiteSchema = { "@context": "https://schema.org", "@type": "WebSite", "@id": SITE + "/#website", name: BRAND, url: SITE, inLanguage: "en-IN", publisher: { "@id": SITE + "/#organization" } };

export function indexableTemplates(catalog: Template[]): Template[] {
  const sorted = [...catalog].sort((a,b) => b.popularity-a.popularity || a.id.localeCompare(b.id));
  return [...new Set(sorted.map(t=>t.event))].flatMap(event => curateTemplates(sorted.filter(t=>t.event===event)));
}
