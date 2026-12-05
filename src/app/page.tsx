import {getActiveCatalog} from "@/lib/catalog-server";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import Hero from "@/components/home/hero";
import EventGrid from "@/components/home/event-grid";
import PopularTemplates from "@/components/home/popular-templates";
import Steps from "@/components/home/steps";
import Features from "@/components/home/features";
import HomePricing from "@/components/home/pricing";

export default async function HomePage() {
  const templates=await getActiveCatalog();
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <EventGrid />
        <PopularTemplates templates={templates} />
        <Steps />
        <Features />
        <HomePricing />
      </main>
      <SiteFooter />
    </>
  );
}

export const dynamic="force-dynamic";
