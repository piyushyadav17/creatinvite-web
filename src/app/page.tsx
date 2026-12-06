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
  const templates = await getActiveCatalog().catch((error: unknown) => {
    console.error("Homepage catalog unavailable", error);
    return null;
  });
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <EventGrid />
        {templates ? (
          <PopularTemplates templates={templates} />
        ) : (
          <section id="templates" className="mx-auto max-w-7xl px-gutter-md py-12 text-center">
            <h2 className="font-display text-display-md-mobile">Featured invitation designs</h2>
            <p className="mt-3 font-body text-body-md text-light-on-surface-variant">Designs are temporarily unavailable. Please try again shortly.</p>
            <form action="/" method="get"><button type="submit" className="mt-5 inline-flex min-h-12 items-center rounded-full bg-light-primary px-6 font-label text-label-md text-light-on-primary">Try again</button></form>
          </section>
        )}
        <Steps />
        <Features />
        <HomePricing />
      </main>
      <SiteFooter />
    </>
  );
}

export const metadata = { alternates: { canonical: "/" } };
export const dynamic="force-dynamic";
