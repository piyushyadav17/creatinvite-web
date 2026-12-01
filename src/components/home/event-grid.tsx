import Link from "next/link";
import { BadgeCheck, Cake, Diamond, Flower2, Heart, Sun } from "lucide-react";

const STAMPS = [
  {
    event: "wedding",
    title: "Wedding",
    tag: "Bilingual • Royal",
    body: "Timeless vivah, pheras, and floral reception cards in English and हिन्दी.",
    cta: "Explore Wedding",
    icon: Heart,
    iconBg: "bg-blush-tint",
    iconColor: "text-light-tertiary",
    tagColor: "text-light-tertiary",
    layout: "lg:-rotate-3 lg:-translate-y-2 hover:-translate-y-3",
  },
  {
    event: "engagement",
    title: "Engagement",
    tag: "Roka & Ring",
    body: "Romantic ring ceremony and Roka announcements ready for WhatsApp.",
    cta: "Explore Engagement",
    icon: Diamond,
    iconBg: "bg-sage-tint",
    iconColor: "text-light-secondary",
    tagColor: "text-light-secondary",
    badge: "Popular",
    seal: <BadgeCheck className="h-[18px] w-[18px]" aria-hidden="true" />,
    sealClass: "-left-3 -top-3 bg-champagne-gold text-light-on-primary",
    layout: "relative z-10 lg:ml-[-12px] lg:translate-y-4 lg:rotate-2 hover:-translate-y-2",
  },
  {
    event: "haldi",
    title: "Haldi & Mehendi",
    tag: "Pre-Wedding",
    body: "Marigold warmth, Phoolon Ki Holi, and vibrant Sangeet night invites.",
    cta: "Explore Pre-Wedding",
    icon: Sun,
    iconBg: "bg-gold-tint",
    iconColor: "text-light-tertiary",
    tagColor: "text-light-tertiary",
    seal: <Flower2 className="h-[18px] w-[18px]" aria-hidden="true" />,
    sealClass: "-right-3 top-3 border-2 border-champagne-gold bg-blush-pink text-light-on-surface",
    layout: "relative z-20 lg:ml-[-12px] lg:-translate-y-3 lg:-rotate-2 hover:-translate-y-3",
  },
  {
    event: "birthday",
    title: "Birthday & More",
    tag: "Milestones",
    body: "First birthdays, anniversaries, Godh Bharai, Griha Pravesh, and Diwali soirées.",
    cta: "Explore Milestones",
    icon: Cake,
    iconBg: "bg-blush-tint",
    iconColor: "text-light-tertiary",
    tagColor: "text-light-secondary",
    layout: "relative z-10 lg:ml-[-12px] lg:translate-y-2 lg:rotate-3 hover:-translate-y-2",
  },
];

const ALSO = [
  { event: "anniversary", label: "Anniversary" },
  { event: "baby-shower", label: "Baby Shower" },
  { event: "housewarming", label: "Griha Pravesh" },
  { event: "reception", label: "Reception" },
  { event: "festival", label: "Festivals" },
];

export default function EventGrid() {
  return (
    <section id="categories" className="overflow-hidden bg-light-primary py-section-lg text-light-on-primary lg:py-24">
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-gutter-md lg:px-gutter-xl">
        <div className="flex flex-col justify-between gap-gutter-lg md:flex-row md:items-end">
          <div className="flex max-w-xl flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-md">
              <span className="font-mono text-mono-sm uppercase tracking-widest text-champagne-gold">
                Curated Occasions
              </span>
              <span className="w-12 border-t border-champagne-gold" />
            </div>
            <h2 className="text-balance font-display text-display-md-mobile text-light-on-primary lg:text-display-md">
              Celebrations Worth Remembering
            </h2>
          </div>
          <p className="max-w-sm text-pretty font-body text-body-md text-light-on-primary-container">
            Thoughtfully crafted stationery for Indian rituals, milestone birthdays, and intimate
            gatherings—pick any card to explore.
          </p>
        </div>

        <ul className="grid items-center gap-gutter-lg py-gutter-md sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {STAMPS.map((stamp) => {
            const Icon = stamp.icon;
            return (
              <li key={stamp.event} className="contents">
                <Link
                  href={`/templates?event=${stamp.event}`}
                  className={`stamp-card block p-gutter-lg py-8 text-left shadow-xl transition-transform duration-[240ms] ease-card-lift hover:rotate-0 focus-visible:outline-2 focus-visible:outline-champagne-gold ${stamp.layout}`}
                >
                  <span className="stamp-notch-left" aria-hidden="true" />
                  <span className="stamp-notch-right" aria-hidden="true" />
                  {stamp.seal && (
                    <span
                      aria-hidden="true"
                      className={`absolute hidden h-9 w-9 items-center justify-center rounded-full shadow-md sm:flex ${stamp.sealClass}`}
                    >
                      {stamp.seal}
                    </span>
                  )}
                  <div className="flex flex-col gap-gutter-sm">
                    <span className={`flex h-10 w-10 items-center justify-center rounded-full ${stamp.iconBg}`}>
                      <Icon className={`h-5 w-5 ${stamp.iconColor}`} aria-hidden="true" />
                    </span>
                    <div className="flex items-start justify-between gap-gutter-xs">
                      <div>
                        <h3 className="font-headline text-headline-md text-light-on-surface">{stamp.title}</h3>
                        <span className={`font-mono text-mono-sm uppercase tracking-wider ${stamp.tagColor}`}>
                          {stamp.tag}
                        </span>
                      </div>
                      {stamp.badge && (
                        <span className="shrink-0 rounded-full bg-gold-tint px-2 py-0.5 font-label text-label-sm text-light-tertiary">
                          {stamp.badge}
                        </span>
                      )}
                    </div>
                    <div className="my-1 border-t-2 border-dashed border-champagne-gold" />
                    <p className="text-pretty font-body text-body-sm text-light-on-surface-variant">{stamp.body}</p>
                    <span className="inline-flex items-center gap-1 pt-1 font-label text-label-sm text-light-primary">
                      {stamp.cta} →
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex flex-wrap items-center justify-between gap-gutter-md border-t border-light-on-surface-variant/40 pt-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-xs">
            <span className="mr-2 font-label text-label-sm text-champagne-gold">Also included:</span>
            {ALSO.map((item) => (
              <Link
                key={item.event}
                href={`/templates?event=${item.event}`}
                className="rounded-full bg-light-primary-container px-3 py-1 font-label text-label-sm text-light-on-primary-container transition-colors hover:bg-champagne-gold hover:text-light-primary"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <span className="font-mono text-mono-sm text-champagne-gold">Click any card to see its templates</span>
        </div>
      </div>
    </section>
  );
}
