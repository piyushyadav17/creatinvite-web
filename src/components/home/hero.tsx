import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Languages, Smartphone, Wand2, Sparkles } from "lucide-react";

const TRUST = [
  { icon: Languages, label: "English & हिन्दी support" },
  { icon: Smartphone, label: "WhatsApp & web link ready" },
  { icon: Wand2, label: "No design skills needed" },
];

export default function Hero() {
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-section-sm px-gutter-md py-section-sm lg:grid-cols-2 lg:px-gutter-xl lg:py-section-lg">
      <div className="flex flex-col items-start gap-gutter-lg">
        <span className="inline-flex items-center gap-2 rounded-full bg-gold-tint px-4 py-1.5 font-label text-label-sm uppercase tracking-widest text-light-tertiary">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Beautiful invitations. Created by you.
        </span>
        <h1 className="font-display text-display-lg-mobile text-balance text-light-on-surface md:text-display-lg">
          Make Every Invitation a Beautiful Beginning.
        </h1>
        <p className="max-w-xl font-body text-body-lg text-pretty text-light-on-surface-variant">
          Create stunning invitations for life&apos;s most special moments. Personalize your design,
          share it instantly, and make every celebration unforgettable.
        </p>
        <div className="flex flex-wrap gap-gutter-md">
          <Link
            href="/create"
            className="inline-flex items-center gap-2 rounded-full bg-light-primary px-gutter-xl py-3.5 font-label text-label-lg text-light-on-primary transition-colors duration-150 hover:bg-light-primary-container"
          >
            Create Your Invitation
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/templates"
            className="inline-flex items-center rounded-full border border-light-outline px-gutter-xl py-3.5 font-label text-label-lg text-light-on-surface transition-colors duration-150 hover:bg-light-surface-container-low"
          >
            Explore Templates
          </Link>
        </div>
        <ul className="flex flex-wrap gap-x-gutter-lg gap-y-gutter-sm">
          {TRUST.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-2 font-body text-body-sm text-light-on-surface-variant">
              <Icon className="h-4 w-4 text-light-tertiary" aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      </div>

      <div className="relative mx-auto aspect-[4/5] w-full max-w-md lg:max-w-none">
        <div className="absolute left-0 top-8 z-0 hidden w-40 -rotate-6 rounded-lg border border-blush-pink bg-blush-tint p-gutter-md text-center shadow-paper sm:block md:w-44">
          <p className="font-label text-label-sm uppercase tracking-wider text-light-tertiary">Engagement</p>
          <p className="mt-2 font-headline text-title-lg text-light-on-surface">Kabir &amp; Meera</p>
          <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">22 Nov 2026 • Mumbai</p>
        </div>
        <div className="absolute bottom-6 right-0 z-0 hidden w-40 rotate-6 rounded-lg border border-muted-sage bg-sage-tint p-gutter-md text-center shadow-paper sm:block md:w-44">
          <p className="font-label text-label-sm uppercase tracking-wider text-light-secondary">First Birthday</p>
          <p className="mt-2 font-headline text-title-lg text-light-on-surface">Reyansh Turns One</p>
          <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">Garden Brunch • Bengaluru</p>
        </div>
        <div className="absolute inset-x-6 inset-y-0 z-10 mx-auto flex max-w-xs flex-col items-center justify-center gap-gutter-sm rounded-xl border-2 border-champagne-gold bg-light-surface-container-lowest p-gutter-sm shadow-paper-lift sm:inset-x-12">
          <div className="flex h-full w-full flex-col items-center justify-center gap-gutter-sm rounded-lg border border-champagne-gold bg-gold-tint p-gutter-lg text-center">
            <Image
              src="/images/invite/gold-lotus.png"
              alt="Gold lotus motif"
              width={120}
              height={120}
              priority
              className="h-24 w-24 rounded-full border-2 border-champagne-gold object-cover"
            />
            <p className="font-devanagari-serif text-title-lg text-light-tertiary">॥ शुभ विवाह ॥</p>
            <h2 className="font-headline text-headline-lg text-light-on-surface">Aarav &amp; Ananya</h2>
            <p className="font-devanagari-serif text-title-md text-light-on-surface-variant">आरव एवं अनन्या</p>
            <div className="w-16 border-t border-champagne-gold" />
            <p className="font-title text-body-md text-light-on-surface">Saturday, 14 December 2026</p>
            <p className="font-body text-body-sm text-light-on-surface-variant">Taj Lake Palace, Udaipur</p>
            <p className="mt-2 rounded-full bg-light-surface-container-lowest px-3 py-1 font-mono text-mono-sm text-light-tertiary">
              Royal Wedding Card • PNG • PDF • Web
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
