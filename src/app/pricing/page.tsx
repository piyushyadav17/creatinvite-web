import { publicMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import PricingPlans from "@/components/pricing/pricing-plans";
import FaqSection from "@/components/home/faq-section";
import FeatureComparison from "@/components/pricing/feature-comparison";

export const metadata: Metadata = publicMetadata("Digital Invitation Card Pricing", "Create and download invitations for free, or sign in to publish links and collect RSVPs. Paid Personal and Premium plans are not available yet.", "/pricing");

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
            Check the current digital invitation card price: available creation and download features are free. Premium plans are on the way.
          </p>
        </div>
        <div className="mt-section-sm"><PricingPlans /></div>
        <FeatureComparison />
        <FaqSection />
      </main>
      <SiteFooter />
    </>
  );
}
