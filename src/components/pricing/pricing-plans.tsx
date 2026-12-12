import { PAID_TEMPLATES_ENABLED } from "@/lib/template-access";
import Link from "next/link";
import { Check, Crown, Paintbrush, Upload, Droplet, Layers, SlidersHorizontal, CirclePlay, Sparkles, ArrowRight } from "lucide-react";
import { PRICING } from "@/lib/data";
import { cn } from "@/lib/utils";

const personalIcons = [Paintbrush, Upload, Droplet, Layers];
const premiumIcons = [Crown, SlidersHorizontal, CirclePlay, Sparkles];

export default function PricingPlans({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 3 ? "h3" : "h2";
  const plans = PAID_TEMPLATES_ENABLED ? PRICING : PRICING.filter(plan => !plan.badge);
  return (
    <div data-pricing-plans className={cn("grid min-w-0 items-stretch gap-5 lg:gap-6", PAID_TEMPLATES_ENABLED ? "lg:grid-cols-3" : "mx-auto w-full max-w-xl")}>
      {plans.map((plan) => {
        const available = !plan.badge;
        const featured = plan.featured;
        return (
          <article
            key={plan.name}
            data-pricing-plan={plan.name}
            className={cn(
              "flex min-w-0 flex-col rounded-2xl border p-5 sm:p-7 lg:p-6 xl:p-8",
              featured
                ? "border-[#c6a66b] bg-linear-to-br from-[#56634a] to-[#344232] text-[#fffaf0] ring-1 ring-[#c6a66b]/60 shadow-[0_14px_34px_-16px_rgba(52,66,50,0.65)]"
                : "border-[#e2d9ca] bg-linear-to-br from-white to-[#fbf8f1] text-[#292c25] shadow-[0_10px_28px_-18px_rgba(67,51,29,0.35)]",
            )}
          >
            <div className={cn("border-b pb-5", featured ? "border-[#d8c18d]/45" : "border-[#e2d9ca]")}>
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-2">
                <Heading className="font-headline text-3xl font-semibold leading-tight sm:text-4xl">{plan.name}</Heading>
                {featured ? (
                  <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#dfc78c]/80 px-2.5 py-1 font-label text-[11px] font-semibold uppercase tracking-wide text-[#f8e5b2]">
                    <Crown className="size-3.5" aria-hidden="true" /> {available ? "Available now" : "Featured"}
                  </span>
                ) : (
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-[#eee5d5] px-3 py-1 font-label text-xs font-semibold text-[#6b5634]">
                    {plan.badge}
                  </span>
                )}
              </div>
              <p className={cn("mt-2 font-body text-body-md", featured ? "text-[#f5ebd7]" : "text-light-on-surface-variant")}>{plan.note}</p>
            </div>
            <ul className="my-6 flex flex-1 flex-col gap-3">
              {plan.features.map((feature, index) => {
                const Icon = available ? Check : (plan.name === "Personal" ? personalIcons : premiumIcons)[index] ?? Sparkles;
                return (
                  <li key={feature} className="flex min-w-0 items-start gap-3 font-body text-body-md">
                    <span className={cn("mt-0.5 flex size-5 shrink-0 items-center justify-center", available ? "rounded-full bg-[#f4e3af] text-[#344232]" : "text-[#66704e]")}>
                      <Icon className={available ? "size-3.5" : "size-5"} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 break-words">{feature}</span>
                  </li>
                );
              })}
            </ul>
            {available ? (
              <Link href="/create" className="mt-auto inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#fff4d9] px-4 py-3 text-center font-label text-label-lg font-semibold text-[#293626] shadow-sm transition-colors hover:bg-white focus-visible:outline-[#f4e3af]">
                {plan.cta}<ArrowRight className="size-4 shrink-0" aria-hidden="true" />
              </Link>
            ) : (
              <button type="button" disabled aria-label={plan.name + " — coming soon, not available to purchase"} className="mt-auto min-h-12 w-full cursor-not-allowed rounded-full bg-[#eae3d6] px-4 py-3 text-center font-label text-label-lg font-semibold text-[#665e50]">
                Coming Soon
              </button>
            )}
          </article>
        );
      })}
    </div>
  );
}
