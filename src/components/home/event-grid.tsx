import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Icon } from "@/components/icon";

const HOME_EVENTS = [
  { href: "wedding", icon: "heart", title: "Wedding", body: "Royal, floral, and minimalist cards for every ceremony." },
  { href: "engagement", icon: "gem", title: "Engagement", body: "Elegant Roka and ring ceremony announcements." },
  { href: "haldi", icon: "sun", title: "Haldi & Mehendi", body: "Marigold warmth and vibrant pre-wedding festivities." },
  { href: "reception", icon: "wine", title: "Reception", body: "Refined evening dinner and cocktail invitations." },
  { href: "birthday", icon: "cake", title: "Birthday", body: "Playful first birthdays to milestone 50th dinners." },
  { href: "anniversary", icon: "sparkles", title: "Anniversary", body: "Silver, golden, and intimate family milestones." },
  { href: "baby-shower", icon: "baby", title: "Baby Shower & Housewarming", body: "Warm blessings for new arrivals and Griha Pravesh." },
  { href: "festival", icon: "lamp", title: "Festivals & Celebrations", body: "Festive pujas, Diwali soirées, and dinner parties." },
];

export default function EventGrid() {
  return (
    <section className="bg-light-surface-container-low">
      <div className="mx-auto max-w-7xl px-gutter-md py-section-sm lg:px-gutter-xl lg:py-section-lg">
        <div className="flex flex-col gap-gutter-md md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-display text-display-md-mobile text-balance md:text-display-md">
              Celebrations Worth Remembering
            </h2>
            <p className="mt-gutter-sm font-body text-body-lg text-light-on-surface-variant">
              Thoughtfully crafted designs for Indian rituals, milestone birthdays, and intimate
              gatherings around the world.
            </p>
          </div>
          <Link
            href="/create"
            className="inline-flex items-center gap-2 font-label text-label-lg text-light-on-surface transition-colors hover:text-light-tertiary"
          >
            Explore all 12+ events <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <ul className="mt-section-sm grid gap-gutter-lg sm:grid-cols-2 lg:grid-cols-4">
          {HOME_EVENTS.map((event) => (
            <li key={event.title}>
              <Link
                href={`/templates?event=${event.href}`}
                className="group flex h-full flex-col gap-gutter-md rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-paper transition-all duration-250 ease-card-lift hover:-translate-y-1 hover:border-champagne-gold hover:shadow-paper-lift"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold-tint text-light-tertiary">
                  <Icon name={event.icon} className="h-5 w-5" />
                </span>
                <h3 className="font-headline text-headline-sm text-light-on-surface">{event.title}</h3>
                <p className="flex-1 font-body text-body-sm text-light-on-surface-variant">{event.body}</p>
                <span className="font-label text-label-md text-light-tertiary">Explore →</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
