"use client";

import Link from "next/link";
import {priceLabel} from "@/lib/catalog-meta";
import { Heart } from "lucide-react";
import InvitationCard from "@/components/invitation-card";
import { DEFAULT_DRAFT, draftFromTemplate, useDraftStore } from "@/lib/draft-store";
import type { Template } from "@/lib/data";
import { cn } from "@/lib/utils";

export default function TemplateCard({ template, favorite, onFavorite, favoriteBusy=false }: { template: Template; favorite?: boolean; onFavorite?: (id:string)=>void; favoriteBusy?:boolean }) {
  const localFavorite = useDraftStore((state) => state.favoriteTemplateIds.includes(template.id));
  const selected = favorite ?? localFavorite;
  const toggleFavorite = useDraftStore((state) => state.toggleFavorite);
  const startFromTemplate = useDraftStore((s) => s.startFromTemplate);
  const draft = {
    ...DEFAULT_DRAFT,
    ...draftFromTemplate(template.id,template),
    message: "",
    rsvp: "",
  };

  return (
    <article className="group flex flex-col gap-gutter-md rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-paper transition-all duration-250 ease-card-lift hover:-translate-y-1 hover:shadow-paper-lift">
      <div className="relative">
        <InvitationCard draft={draft} compact className="aspect-[4/5] [&>div]:justify-center" />
        <span
          className={cn(
            "absolute left-gutter-md top-gutter-md rounded-full px-3 py-1 font-label text-label-sm uppercase tracking-wider",
            template.tier === "Premium"
              ? "bg-light-tertiary-container text-light-on-tertiary-container"
              : "bg-light-secondary-container text-light-on-secondary-container",
          )}
        >
          {priceLabel({tier:template.tier,priceMinor:template.priceMinor??0,salePriceMinor:template.salePriceMinor??null})}
        </span>
        <button
          type="button"
          aria-label={`${selected ? "Remove favorite" : "Favorite"} ${template.name}`}
          aria-pressed={selected}
          disabled={favoriteBusy}
          onClick={() => onFavorite ? onFavorite(template.id) : toggleFavorite(template.id)}
          className="absolute right-gutter-md top-gutter-md flex h-11 w-11 items-center justify-center rounded-full bg-light-surface-container-lowest/90 text-light-on-surface shadow-sm transition-colors duration-150 hover:bg-light-surface-container-lowest"
        >
          <Heart className={cn("h-4 w-4", selected && "fill-light-error text-light-error")} aria-hidden="true" />
        </button>
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="font-headline text-headline-sm text-light-on-surface">{template.name}</h3>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          {template.eventLabel} • {template.styles.slice(0, 2).join(", ")}
        </p>
      </div>
      <div className="flex gap-gutter-sm">
        <Link
          href={`/preview?template=${template.id}`}
          className="flex min-h-11 flex-1 items-center justify-center rounded-full border border-light-outline px-gutter-md py-2.5 text-center font-label text-label-md text-light-on-surface transition-colors duration-150 hover:bg-light-surface-container-low"
        >
          Preview
        </Link>
        <Link
          href={`/create/details?template=${template.id}`}
          onClick={() => startFromTemplate(template.id,template)}
          className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-light-primary px-gutter-md py-2.5 text-center font-label text-label-md text-light-on-primary transition-colors duration-150 hover:bg-light-primary-container"
        >
          Use design
        </Link>
      </div>
    </article>
  );
}
