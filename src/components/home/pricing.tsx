import Link from "next/link";
import FeatureComparison from "@/components/pricing/feature-comparison";
import { Check, Clock } from "lucide-react";
import { PRICING } from "@/lib/data";
import { cn } from "@/lib/utils";

export default function HomePricing() {
  return (
    <section id="pricing" className="border-b border-light-outline-variant bg-light-surface py-section-lg lg:py-24">
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-gutter-md lg:px-gutter-xl">
        <div className="mx-auto flex max-w-2xl flex-col gap-gutter-sm text-center">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-tertiary">
            Transparent Plans
          </span>
          <h2 className="font-display text-display-md-mobile text-light-on-surface lg:text-display-md">
            Simple, Transparent Plans
          </h2>
          <p className="text-pretty font-body text-body-md text-light-on-surface-variant">
            Start creating for free today. Finalized Personal and Premium pricing will be announced soon.
          </p>
        </div>

        <ul className="grid items-stretch gap-gutter-xl md:grid-cols-3">
          {PRICING.map((plan) => {
            const available = !plan.badge;
            return (
              <li key={plan.name} className="flex">
                <article
                  className={cn(
                    "flex w-full flex-col justify-between gap-gutter-lg rounded-sm p-gutter-xl",
                    plan.featured
                      ? "border-2 border-champagne-gold bg-light-secondary text-light-on-secondary shadow-2xl"
                      : "border border-champagne-gold/50 bg-light-surface-container-lowest text-light-on-surface shadow-xl",
                  )}
                >
                  <div className="flex flex-col gap-gutter-md">
                    <div
                      className={cn(
                        "flex items-start justify-between gap-gutter-sm border-b pb-gutter-sm",
                        plan.featured ? "border-light-on-secondary/20" : "border-light-outline-variant",
                      )}
                    >
                      <div>
                        <h3 className="font-headline text-headline-md">{plan.name}</h3>
                        <p
                          className={cn(
                            "mt-1 font-mono text-mono-sm",
                            plan.featured ? "text-light-secondary-container" : "text-light-secondary",
                          )}
                        >
                          {plan.note}
                        </p>
                      </div>
                      {plan.badge && (
                        <span
                          className={cn(
                            "rounded-full px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-surface",
                            plan.featured ? "bg-light-surface-container-lowest" : "bg-blush-tint",
                          )}
                        >
                          {plan.badge}
                        </span>
                      )}
                    </div>
                    <ul
                      className={cn(
                        "flex flex-col gap-gutter-sm font-body text-body-md",
                        plan.featured ? "text-light-secondary-container" : "text-light-on-surface-variant",
                      )}
                    >
                      {plan.features.map((feature) => {
                        const soon = !available || feature.includes("Coming Soon");
                        const Icon = soon ? Clock : Check;
                        return (
                          <li key={feature} className="flex items-center gap-gutter-sm">
                            <Icon
                              className={cn(
                                "h-[18px] w-[18px] shrink-0",
                                soon
                                  ? "text-light-outline"
                                  : plan.featured
                                    ? "text-light-on-secondary"
                                    : "text-light-secondary",
                              )}
                              aria-hidden="true"
                            />
                            {feature}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                  {available ? (
                    <Link
                      href="/create"
                      className={cn(
                        "w-full rounded-full border border-light-outline-variant px-gutter-lg py-3 text-center font-label text-label-md transition-colors",
                        plan.featured
                          ? "bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low"
                          : "text-light-on-surface hover:bg-light-surface-container-low",
                      )}
                    >
                      {plan.cta}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className={cn(
                        "w-full cursor-not-allowed rounded-full px-gutter-lg py-3 text-center font-label text-label-md",
                        plan.featured
                          ? "bg-light-surface-container-lowest text-light-on-surface"
                          : "bg-light-surface-container text-light-on-surface-variant",
                      )}
                    >
                      Coming Soon
                    </button>
                  )}
                </article>
              </li>
            );
          })}
        </ul>
        <FeatureComparison />
      </div>
    </section>
  );
}
