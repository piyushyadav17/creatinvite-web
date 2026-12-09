"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { Icon } from "@/components/icon";
import { type EventCategory, type EventId } from "@/lib/data";
import { cn } from "@/lib/utils";

export default function EventPicker({events,pricing}:{events:EventCategory[];pricing?:"free"}) {
  const [selected, setSelected] = useState<EventId>(events[0]?.id||"wedding");
  const current = events.find((e) => e.id === selected);

  if(!events.length)return <p className="mt-5 text-center">No occasions are available right now.</p>;
  return (
    <div className="mt-section-sm">
      <div role="radiogroup" aria-label="Occasion" className="grid grid-cols-2 gap-gutter-md sm:grid-cols-3 lg:grid-cols-4">
        {events.map((event) => {
          const active = event.id === selected;
          return (
            <button
              key={event.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setSelected(event.id)}
              className={cn(
                "flex flex-col items-start gap-gutter-sm rounded-xl border bg-light-surface-container-lowest p-gutter-md text-left shadow-paper transition-all duration-150",
                active
                  ? "border-champagne-gold ring-2 ring-champagne-gold/40"
                  : "border-light-outline-variant hover:border-champagne-gold/60",
              )}
            >
              <span className="flex w-full items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-tint text-light-tertiary">
                  <Icon name={event.icon} className="h-5 w-5" />
                </span>
                {event.devanagari && (
                  <span className="font-devanagari-serif text-body-sm text-light-tertiary">{event.devanagari}</span>
                )}
              </span>
              <span className="font-headline text-title-lg">{event.label}</span>
              <span className="font-body text-body-sm text-light-on-surface-variant">{event.description}</span>
            </button>
          );
        })}
      </div>

      <div className="sticky bottom-0 mt-section-sm flex flex-col items-center justify-between gap-gutter-md rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-paper-lift sm:flex-row">
        <p className="flex items-center gap-2 font-body text-body-md text-light-on-surface-variant">
          <Check className="h-4 w-4 text-success" aria-hidden="true" />
          Selected occasion: <strong className="text-light-on-surface">{current?.label}</strong>
        </p>
        <Link
          href={`/templates?event=${selected}&flow=1${pricing ? "&pricing=free" : ""}`}
          className="inline-flex w-full items-center justify-center rounded-full bg-light-primary px-gutter-xl py-3 font-label text-label-lg text-light-on-primary transition-colors hover:bg-light-primary-container sm:w-auto"
        >
          Continue to Templates
        </Link>
      </div>
    </div>
  );
}
