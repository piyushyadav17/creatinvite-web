import { publicMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import PricingPlans from "@/components/pricing/pricing-plans";
import FaqSection from "@/components/home/faq-section";
import FeatureComparison from "@/components/pricing/feature-comparison";

export const metadata: Metadata = publicMetadata("Video Invitation Pricing & Free Downloads", "Compare free MP4 and animated HTML invitation downloads with planned Personal and Premium features. No account or payment is required to download.", "/pricing");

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
            All current designs are free to personalize and download. Choose MP4 for WhatsApp or animated HTML for directions.
          </p>
        </div>
        <div className="mt-section-sm"><PricingPlans /></div>
        <details className="mx-auto mt-8">
          <summary className="cursor-pointer text-center font-label text-light-tertiary underline underline-offset-4">Compare free features with planned options</summary>
          <p className="mt-4 text-center">Personal and Premium are planned. Paid checkout is unavailable.</p>
          <FeatureComparison />
        </details>
        <FaqSection />
      </main>
      <SiteFooter />
    </>
  );
}
