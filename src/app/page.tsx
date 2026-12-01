import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import Hero from "@/components/home/hero";
import EventGrid from "@/components/home/event-grid";
import PopularTemplates from "@/components/home/popular-templates";
import Steps from "@/components/home/steps";
import Features from "@/components/home/features";
import HomePricing from "@/components/home/pricing";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <EventGrid />
        <PopularTemplates />
        <Steps />
        <Features />
        <HomePricing />
      </main>
      <SiteFooter />
    </>
  );
}
