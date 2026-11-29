import Link from "next/link";
import { Icon } from "@/components/icon";
import { FEATURES } from "@/lib/data";

export default function Features() {
  return (
    <>
      <section className="mx-auto max-w-7xl px-gutter-md py-section-sm lg:px-gutter-xl lg:py-section-lg">
        <div className="max-w-2xl">
          <h2 className="font-display text-display-md-mobile text-balance md:text-display-md">
            Everything you need to invite beautifully
          </h2>
        </div>
        <ul className="mt-section-sm grid gap-gutter-xl sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <li key={feature.title} className="flex gap-gutter-md">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sage-tint text-light-secondary">
                <Icon name={feature.icon} className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-title text-title-md text-light-on-surface">{feature.title}</h3>
                <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">{feature.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="px-gutter-md pb-section-sm lg:px-gutter-xl lg:pb-section-lg">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-gutter-lg rounded-xl bg-light-primary px-gutter-lg py-section-sm text-center text-light-on-primary">
          <h2 className="font-display text-display-md-mobile text-balance md:text-display-md">
            Your celebration deserves a beautiful beginning.
          </h2>
          <p className="max-w-xl font-body text-body-lg text-light-on-primary-container">
            Start designing in minutes. No signup needed to begin.
          </p>
          <Link
            href="/create"
            className="inline-flex rounded-full bg-champagne-gold px-gutter-xl py-3.5 font-label text-label-lg text-light-primary transition-opacity hover:opacity-90"
          >
            Create Your Invitation
          </Link>
        </div>
      </section>
    </>
  );
}
