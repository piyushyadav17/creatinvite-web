import { Icon } from "@/components/icon";
import { FEATURES } from "@/lib/data";
import { cn } from "@/lib/utils";

const ICON_TINTS = [
  "border-champagne-gold/40 bg-gold-tint text-light-tertiary",
  "border-light-outline-variant bg-blush-tint text-light-tertiary",
  "border-light-outline-variant bg-sage-tint text-light-secondary",
];

export default function Features() {
  return (
    <>
      <section className="relative bg-light-secondary py-12 text-light-on-secondary lg:py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-12 px-gutter-md lg:px-gutter-xl">
          <div className="flex flex-col justify-between gap-gutter-lg md:flex-row md:items-end">
            <div className="flex max-w-xl flex-col gap-gutter-xs">
              <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary-container">
                Crafted for Hosts
              </span>
              <h2 className="font-display text-display-md-mobile text-light-on-secondary lg:text-display-md">
                Why CreateInvite?
              </h2>
            </div>
            <p className="max-w-md text-pretty font-body text-body-md text-light-secondary-container md:text-right">
              Built for families and hosts who want stationery-grade beauty with zero design friction.
            </p>
          </div>

          <ul className="grid items-stretch gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.filter((feature) => !feature.body.endsWith("Coming Soon.")).map((feature, i) => {
              const comingSoon = feature.body.endsWith("Coming Soon.");
              const body = comingSoon ? feature.body.replace(/\s*Coming Soon\.$/, "") : feature.body;
              return (
                <li
                  key={feature.title}
                  className={cn(
                    "flex flex-col gap-gutter-xs rounded-sm border border-champagne-gold/50 p-gutter-lg text-light-on-surface shadow-xl",
                    comingSoon ? "bg-light-surface" : "bg-light-surface-container-lowest",
                  )}
                >
                  <div className="mb-1 flex items-center justify-between gap-gutter-sm">
                    <span
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-full border",
                        comingSoon ? "border-light-outline-variant bg-blush-tint text-light-on-surface-variant" : ICON_TINTS[i % ICON_TINTS.length],
                      )}
                    >
                      <Icon name={feature.icon} className="h-5 w-5" />
                    </span>
                    {comingSoon && (
                      <span className="inline-flex items-center rounded-full bg-blush-tint px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-surface">
                        Coming Soon
                      </span>
                    )}
                  </div>
                  <h3 className="font-headline text-headline-sm text-light-on-surface">{feature.title}</h3>
                  <p className="text-pretty font-body text-body-sm text-light-on-surface-variant">{body}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

    </>
  );
}
