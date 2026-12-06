"use client";

import Link from "next/link";
import { Check, Clock } from "lucide-react";
import { PRICING } from "@/lib/data";
import { cn } from "@/lib/utils";

export default function PricingPlans() {
  return (
    <div className="mt-section-sm grid gap-gutter-lg md:grid-cols-3">
      {PRICING.map((plan) => {
        const free = plan.name === "Free";
        const buttonClass = cn(
          "mt-auto inline-flex items-center justify-center rounded-full px-gutter-lg py-3 font-label text-label-lg transition-colors duration-150",
          plan.featured
            ? "bg-light-primary text-light-on-primary hover:bg-light-primary-container"
            : "border border-light-outline hover:bg-light-surface-container-low",
        );
        return (
          <article
            key={plan.name}
            className={cn(
              "flex flex-col gap-gutter-md rounded-xl border bg-light-surface-container-lowest p-gutter-xl shadow-paper",
              plan.featured ? "border-champagne-gold ring-2 ring-champagne-gold/40" : "border-light-outline-variant",
            )}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md">{plan.name}</h2>
              {plan.badge && (
                <span className="rounded-full bg-light-tertiary-container px-3 py-1 font-label text-label-sm uppercase tracking-wider text-light-on-tertiary-container">
                  {plan.badge}
                </span>
              )}
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant">{plan.note}</p>
            <ul className="flex flex-col gap-gutter-sm">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2 font-body text-body-md">
                  {free?<Check className="mt-1 h-4 w-4 shrink-0 text-success" aria-hidden="true"/>:<Clock className="mt-1 h-4 w-4 shrink-0 text-light-tertiary" aria-hidden="true"/>}
                  {feature}
                </li>
              ))}
            </ul>
            {free ? (
              <Link href="/create" className={buttonClass}>
                {plan.cta}
              </Link>
            ) : (
              <button
                type="button"
                className={cn(buttonClass, "cursor-not-allowed opacity-60")}
                disabled
              >
                Coming soon — not available to purchase
              </button>
            )}
          </article>
        );
      })}
    </div>
  );
}
