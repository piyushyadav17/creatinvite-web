import { publicMetadata, HOME_TITLE, HOME_DESCRIPTION, organizationSchema, websiteSchema } from "@/lib/seo";
import JsonLd from "@/components/seo/json-ld";
import LatestGuides from "@/components/home/latest-guides";
import {getActiveCatalog} from "@/lib/catalog-server";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import Hero from "@/components/home/hero";
import RecentInvitations from "@/components/home/recent-invitations";
import HomeOccasionGallery from "@/components/home/home-occasion-gallery";
import Steps from "@/components/home/steps";
import LiveDemo from "@/components/home/live-demo";
import DigitalComparison from "@/components/home/digital-comparison";
import Features from "@/components/home/features";
import HomePricing from "@/components/home/pricing";
import FaqSection from "@/components/home/faq-section";
import FinalCta from "@/components/home/final-cta";
export default async function HomePage(){
 const templates=await getActiveCatalog().catch(()=>null);
 return <><SiteHeader availableEvents={templates?Array.from(new Map(templates.map(t=>[t.event,{id:t.event,label:t.eventLabel}])).values()):undefined}/><main><RecentInvitations/><Hero/><HomeOccasionGallery templates={templates}/><Steps/><LiveDemo/><DigitalComparison/><Features/><HomePricing/><FaqSection/><LatestGuides/><FinalCta/><JsonLd data={organizationSchema}/><JsonLd data={websiteSchema}/></main><SiteFooter/></>;
}
export const metadata=publicMetadata(HOME_TITLE,HOME_DESCRIPTION,"/");
export const dynamic="force-dynamic";
