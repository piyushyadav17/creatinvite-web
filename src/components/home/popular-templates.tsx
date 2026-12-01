"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Heart } from "lucide-react";
import { THEME_STYLES, TEMPLATES, type EventId } from "@/lib/data";
import { useDraftStore } from "@/lib/draft-store";
import { cn } from "@/lib/utils";

const FILTERS: { label: string; events: EventId[] | null }[] = [
  { label: "All Templates", events: null },
  { label: "Wedding", events: ["wedding"] },
  { label: "Engagement", events: ["engagement"] },
  { label: "Haldi & Mehendi", events: ["haldi", "mehendi", "sangeet"] },
  { label: "Birthday & More", events: ["birthday", "anniversary", "baby-shower", "housewarming"] },
];

const TILTS = ["md:-rotate-2", "md:rotate-1", "md:rotate-1", "md:-rotate-2"];

export default function PopularTemplates() {
  const [active, setActive] = useState(0);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const startFromTemplate = useDraftStore((s) => s.startFromTemplate);

  const filter = FILTERS[active];
  const visible = [...TEMPLATES]
    .filter((t) => !filter.events || filter.events.includes(t.event))
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 4);

  const toggleFavorite = (id: string) =>
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <section id="templates" className="relative overflow-hidden bg-light-secondary py-section-lg text-light-on-secondary lg:py-24">
      <div className="relative z-10 mx-auto flex max-w-6xl flex-col gap-12 px-gutter-md lg:px-gutter-xl">
        <div className="flex flex-col justify-between gap-gutter-lg md:flex-row md:items-end">
          <h2 className="max-w-xl text-balance font-display text-display-md-mobile text-light-on-secondary lg:text-display-md">
            Popular Invitation Templates
          </h2>
          <div className="flex max-w-md flex-col gap-gutter-md sm:flex-row sm:items-center">
            <p className="text-pretty font-body text-body-md text-light-secondary-container">
              Every card is crafted like real stationery—customize names, dates, venues, and Hindi or
              English text in minutes.
            </p>
            <Link
              href="/templates"
              className="inline-flex shrink-0 items-center justify-center rounded-full bg-light-surface px-gutter-lg py-2.5 font-label text-label-md text-light-on-surface transition-colors hover:bg-gold-tint"
            >
              View Full Gallery
            </Link>
          </div>
        </div>

        <div role="group" aria-label="Filter templates by event" className="flex flex-wrap items-center justify-center gap-gutter-xs">
          {FILTERS.map((f, i) => (
            <button
              key={f.label}
              type="button"
              aria-pressed={i === active}
              onClick={() => setActive(i)}
              className={cn(
                "rounded-full border px-4 py-2 font-label text-label-sm transition-colors",
                i === active
                  ? "border-champagne-gold bg-light-surface text-light-on-surface"
                  : "border-light-on-secondary/25 bg-light-surface/10 text-light-on-secondary hover:bg-light-surface/20",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative mx-auto w-full max-w-4xl">
          <Image
            src="/images/mascot/groom-messenger.png"
            alt="Illustrated groom in a cream turban holding a sealed invitation envelope"
            width={620}
            height={1109}
            sizes="100px"
            className="pointer-events-none absolute -right-20 top-6 z-20 hidden h-44 w-auto drop-shadow-xl xl:block"
          />
          <Image
            src="/images/mascot/bride-messenger.png"
            alt="Illustrated bride in a sage lehenga waving a sealed invitation envelope"
            width={502}
            height={685}
            sizes="110px"
            className="pointer-events-none absolute -left-20 bottom-4 z-20 hidden h-36 w-auto drop-shadow-xl xl:block"
          />
        <ul className="grid w-full items-stretch gap-10 md:grid-cols-2 lg:gap-12">
          {visible.map((t, i) => {
            const theme = THEME_STYLES[t.theme];
            const isFavorite = favorites.has(t.id);
            return (
              <li key={t.id} className="flex">
                <article
                  className={cn(
                    "flex w-full flex-col justify-between gap-gutter-md rounded-sm border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md text-light-on-surface shadow-xl transition-transform duration-[240ms] ease-card-lift hover:rotate-0",
                    TILTS[i % TILTS.length],
                  )}
                >
                  <div
                    className={cn(
                      "relative flex min-h-60 flex-col items-center justify-center gap-gutter-sm rounded-sm border border-light-outline-variant p-gutter-lg text-center",
                      theme.paper,
                    )}
                  >
                    <span
                      className={cn(
                        "absolute left-3 top-3 inline-flex items-center rounded-full px-gutter-sm py-gutter-xs font-label text-label-sm",
                        t.tier === "Premium"
                          ? "bg-light-tertiary-container text-light-on-tertiary-container"
                          : "bg-light-secondary-container text-light-on-secondary-container",
                      )}
                    >
                      {t.tier}
                    </span>
                    <button
                      type="button"
                      aria-label={`${isFavorite ? "Remove favorite" : "Favorite"} ${t.name}`}
                      aria-pressed={isFavorite}
                      onClick={() => toggleFavorite(t.id)}
                      className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors hover:bg-blush-tint"
                    >
                      <Heart className={cn("h-4 w-4", isFavorite && "fill-current text-light-error")} aria-hidden="true" />
                    </button>
                    <div
                      className={cn(
                        "flex w-full flex-col items-center gap-gutter-xs rounded-sm border bg-light-surface-container-lowest p-gutter-md shadow-sm",
                        theme.frame,
                      )}
                    >
                      <Image
                        src={t.image}
                        alt=""
                        width={64}
                        height={64}
                        className="h-16 w-16 rounded-full border border-champagne-gold object-cover"
                      />
                      <span className={cn("font-devanagari-serif text-body-sm", theme.accent)}>{t.heading}</span>
                      <h4 className="font-headline text-headline-md text-light-on-surface">{t.names}</h4>
                      <p className="font-body text-body-sm text-light-on-surface-variant">{t.details}</p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-gutter-sm px-gutter-xs pb-gutter-xs">
                    <div>
                      <h3 className="font-headline text-headline-sm text-light-on-surface">{t.name}</h3>
                      <p className="font-body text-body-sm uppercase text-light-on-surface-variant">
                        {t.eventLabel} • {t.styles[0]}
                      </p>
                    </div>
                    <div className="flex items-center gap-gutter-sm">
                      <Link
                        href={`/preview?template=${t.id}`}
                        className="flex-1 rounded-full border border-light-outline-variant px-gutter-md py-2 text-center font-label text-label-md text-light-on-surface transition-colors hover:bg-light-surface-container-low"
                      >
                        Preview
                      </Link>
                      <Link
                        href={`/create/details?template=${t.id}`}
                        onClick={() => startFromTemplate(t.id)}
                        className="flex-1 rounded-full bg-light-primary px-gutter-md py-2 text-center font-label text-label-md text-light-on-primary transition-colors hover:bg-light-primary-container"
                      >
                        Customize
                      </Link>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
        </div>
      </div>
    </section>
  );
}
