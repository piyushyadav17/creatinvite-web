import type { Metadata } from "next";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import PricingPlans from "@/components/pricing/pricing-plans";
import { FAQS } from "@/lib/data";

export const metadata: Metadata = {
  title: "Pricing",
  alternates: { canonical: "/pricing" },
  description: "Start free today. Premium plans for HD downloads and animated invitations are coming soon.",
};

export default function PricingPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-gutter-md py-section-sm lg:px-gutter-xl lg:py-section-lg">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="font-display text-display-md-mobile text-balance md:text-display-md">
            Simple, honest pricing
          </h1>
          <p className="mt-gutter-sm font-body text-body-lg text-light-on-surface-variant">
            Start free today. Premium plans are on the way.
          </p>
        </div>
        <PricingPlans />
        <section aria-labelledby="faq-heading" className="mx-auto mt-section-lg max-w-3xl">
          <h2 id="faq-heading" className="font-display text-display-md-mobile md:text-display-md">
            Frequently asked questions
          </h2>
          <div className="mt-gutter-lg divide-y divide-light-outline-variant border-y border-light-outline-variant">
            {FAQS.map((faq) => (
              <details key={faq.q} className="group py-gutter-md">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-gutter-md font-title text-title-md">
                  {faq.q}
                  <span aria-hidden="true" className="text-light-tertiary transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-gutter-sm font-body text-body-md text-light-on-surface-variant">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
