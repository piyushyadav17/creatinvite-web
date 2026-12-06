"use client";

import {priceLabel} from "@/lib/catalog-meta";
import InvitationCard from "@/components/invitation-card";
import { sampleDraftFromTemplate } from "@/lib/draft-store";
import Link from "next/link";
import { useState } from "react";
import {useCloudFavorites} from "@/lib/use-cloud-favorites";
import { Heart } from "lucide-react";
import { THEME_STYLES, type Template, type EventId } from "@/lib/data";
import { useDraftStore } from "@/lib/draft-store";
import { cn } from "@/lib/utils";

const FILTERS: { label: string; events: EventId[] | null }[] = [
  { label: "All Templates", events: null },
  { label: "Wedding", events: ["wedding", "reception"] },
  { label: "Engagement", events: ["engagement"] },
  { label: "Haldi & Mehendi", events: ["haldi", "mehendi", "sangeet"] },
  { label: "Birthday & More", events: ["birthday", "anniversary", "baby-shower", "housewarming", "party", "festival", "other"] },
];


export default function PopularTemplates({templates}:{templates:Template[]}) {
  const [active, setActive] = useState(0);
  const {ids:favorites,toggle:toggleFavorite,busy:favoritesBusy}=useCloudFavorites();
  const startFromTemplate = useDraftStore((s) => s.startFromTemplate);

  const filter = FILTERS[active];
  const visible = [...templates]
    .filter((t) => !filter.events || filter.events.includes(t.event))
    .sort((a,b)=>Number(Boolean(b.isFeatured))-Number(Boolean(a.isFeatured))||(b.sortOrder||0)-(a.sortOrder||0)||Number(Boolean(b.layout))-Number(Boolean(a.layout))||b.popularity-a.popularity)
    .slice(0, 4);

  return (
    <section id="templates" className="relative overflow-hidden bg-light-secondary py-12 text-light-on-secondary lg:py-20">
      <div className="relative z-10 mx-auto flex max-w-6xl flex-col gap-12 px-gutter-md lg:px-gutter-xl">
        <div className="flex flex-col justify-between gap-gutter-lg md:flex-row md:items-end">
          <h2 className="max-w-xl text-balance font-display text-display-md-mobile text-light-on-secondary lg:text-display-md">
            Find a Design You Love
          </h2>
          <div className="flex max-w-md flex-col gap-gutter-md sm:flex-row sm:items-center">
            <p className="text-pretty font-body text-body-md text-light-secondary-container">
              Preview real invitation designs, then personalize your favorite.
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
                "rounded-full border min-h-11 px-4 py-2 font-label text-label-sm transition-colors",
                i === active
                  ? "border-champagne-gold bg-light-surface text-light-on-surface"
                  : "border-light-on-secondary/25 bg-light-surface/10 text-light-on-secondary hover:bg-light-surface/20",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {visible.length === 0 && (
          <div role="status" className="rounded-xl border border-light-on-secondary/25 p-6 text-center">
            <p>No featured designs for this occasion right now.</p>
            <Link href="/templates" className="mt-3 inline-flex min-h-11 items-center underline underline-offset-4">Browse all designs</Link>
          </div>
        )}
        <ul className="mx-auto grid w-full max-w-4xl items-stretch gap-5 sm:grid-cols-2 lg:gap-8">
          {visible.map((t) => {
            const theme = THEME_STYLES[t.theme];
            const isFavorite = favorites.includes(t.id);
            return (
              <li key={t.id} className="flex">
                <article
                  className={cn(
                    "flex w-full flex-col justify-between gap-gutter-md rounded-sm border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md text-light-on-surface shadow-lg",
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
                      {priceLabel({tier:t.tier,priceMinor:t.priceMinor??0,salePriceMinor:t.salePriceMinor??null})}
                    </span>
                    <button
                      type="button"
                      aria-label={`${isFavorite ? "Remove favorite" : "Favorite"} ${t.name}`}
                      aria-pressed={isFavorite}
                      disabled={favoritesBusy}
                      onClick={() => void toggleFavorite(t.id)}
                      className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors hover:bg-blush-tint"
                    >
                      <Heart className={cn("h-4 w-4", isFavorite && "fill-current text-light-error")} aria-hidden="true" />
                    </button>
                    <InvitationCard draft={{...sampleDraftFromTemplate(t.id,t),message:"",rsvp:""}} compact className="w-full" />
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
                        className="flex min-h-11 flex-1 items-center justify-center rounded-full border border-light-outline-variant px-gutter-md py-2 text-center font-label text-label-md text-light-on-surface transition-colors hover:bg-light-surface-container-low"
                      >
                        Preview
                      </Link>
                      <Link
                        href={`/create/details?template=${t.id}`}
                        onClick={() => startFromTemplate(t.id,t)}
                        className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-light-primary px-gutter-md py-2 text-center font-label text-label-md text-light-on-primary transition-colors hover:bg-light-primary-container"
                      >
                        Use Design
                      </Link>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
