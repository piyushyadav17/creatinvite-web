import FeatureComparison from "@/components/pricing/feature-comparison";
import PricingPlans from "@/components/pricing/pricing-plans";

export default function HomePricing() {
  return (
    <section id="pricing" className="border-b border-light-outline-variant bg-light-surface py-section-lg lg:py-24">
      <div className="mx-auto flex min-w-0 max-w-7xl flex-col gap-10 px-gutter-md lg:gap-12 lg:px-gutter-xl">
        <div className="mx-auto flex max-w-2xl flex-col gap-3 text-center">
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-champagne-gold sm:w-12" aria-hidden="true" />
            <span className="font-label text-label-sm uppercase tracking-widest text-light-tertiary">Transparent Plans</span>
            <span className="h-px w-8 bg-champagne-gold sm:w-12" aria-hidden="true" />
          </div>
          <h2 className="font-display text-display-md-mobile text-balance text-light-on-surface lg:text-display-md">
            Simple, Transparent Plans
          </h2>
          <p className="text-pretty font-body text-body-md text-light-on-surface-variant">
            Start creating for free today. Finalized Personal and Premium pricing will be announced soon.
          </p>
        </div>
        <PricingPlans headingLevel={3} />
        <FeatureComparison />
      </div>
    </section>
  );
}
