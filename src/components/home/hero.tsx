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
    <section className="mx-auto max-w-7xl px-gutter-md pb-10 pt-8 lg:px-gutter-xl lg:pb-20 lg:pt-16">
      <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-16">
        <div className="flex flex-col gap-gutter-xl lg:col-span-5">
          <div className="flex flex-col gap-gutter-md">
            <span className="inline-flex items-center gap-gutter-xs self-start rounded-full border border-champagne-gold bg-gold-tint px-gutter-md py-1.5 font-label text-label-md text-light-tertiary">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Free to start · No design skills needed
            </span>
            <h1 className="text-balance font-display text-display-lg-mobile text-light-on-surface lg:text-display-lg">
              Create Beautiful Digital Invitations for Every Occasion
            </h1>
            <p className="max-w-prose text-pretty font-body text-body-lg text-light-on-surface-variant">
              Choose a wedding, birthday or special occasion design. Add your event details in English or Hindi, then download your card or share it on WhatsApp.
            </p>
          </div>

          <div className="grid gap-3 sm:flex sm:flex-wrap sm:items-center">
            <Link
              href="/create"
              className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-primary px-10 py-4 font-label text-label-lg text-light-on-primary shadow-md transition-colors duration-150 hover:bg-light-primary-container"
            >
              Create Free Invitation
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
            <Link
              href="/templates"
              className="inline-flex items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-xl py-4 font-label text-label-lg text-light-on-surface transition-colors duration-150 hover:bg-light-surface-container-low"
            >
              Browse Designs
            </Link>
          </div>

          <Link href="/resume" className="self-start font-label text-label-md text-light-on-surface-variant underline underline-offset-4">Already saved a design? Resume invitation</Link>
          <ul className="flex flex-wrap items-center gap-x-gutter-lg gap-y-gutter-sm border-t border-light-outline-variant pt-gutter-md text-light-on-surface-variant">
            {TRUST.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-gutter-xs font-body text-body-sm">
                <Icon className="h-4 w-4 text-light-tertiary" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7">
          <div className="relative flex min-h-[340px] sm:min-h-[440px] lg:min-h-[540px] items-center justify-center overflow-hidden rounded-xl border-2 border-champagne-gold/60 bg-light-secondary p-4 shadow-xl sm:p-gutter-lg lg:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 z-0 rounded-lg border border-champagne-gold/30"
            />

            <article className="absolute left-3 top-8 z-10 hidden w-60 -rotate-6 flex-col rounded-sm border border-light-outline-variant bg-light-surface-container-lowest p-gutter-sm shadow-xl sm:flex lg:left-4">
              <div className="flex flex-col items-center gap-gutter-xs rounded-sm border border-light-outline-variant bg-light-surface p-gutter-md text-center">
                <div className="relative h-28 w-full">
                  <Image
                    src="/images/invite/blush-roses.png"
                    alt="Blush garden roses watercolor illustration"
                    fill
                    sizes="240px"
                    className="rounded-sm object-cover"
                  />
                </div>
                <span className="mt-1 font-label text-label-sm uppercase tracking-widest text-light-on-surface">
                  Engagement
                </span>
                <h3 className="font-headline text-headline-sm text-light-on-surface">Kabir &amp; Meera</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">22 February 2027 • Mumbai</p>
              </div>
            </article>

            <Image
              src="/images/mascot/groom-messenger.png"
              alt="Illustrated groom in a cream turban holding a sealed invitation envelope"
              width={620}
              height={1109}
              sizes="170px"
              className="pointer-events-none absolute -bottom-1 left-2 z-30 hidden h-60 w-auto drop-shadow-xl sm:block lg:left-3 xl:h-64"
            />
            <Image
              src="/images/mascot/bride-messenger.png"
              alt="Illustrated bride in a sage lehenga waving a sealed invitation envelope"
              width={502}
              height={685}
              sizes="210px"
              className="pointer-events-none absolute -bottom-1 right-2 z-30 hidden h-60 w-auto drop-shadow-xl sm:block lg:right-3 xl:h-64"
            />

            <article className="absolute right-3 top-8 z-10 hidden w-60 rotate-6 flex-col rounded-sm border border-light-outline-variant bg-light-surface-container-lowest p-gutter-sm shadow-xl sm:flex lg:right-4">
              <div className="flex flex-col items-center gap-gutter-xs rounded-sm border border-light-outline-variant bg-light-surface p-gutter-md text-center">
                <div className="relative h-28 w-full">
                  <Image
                    src="/images/invite/sage-wreath.png"
                    alt="Botanical jasmine and sage wreath"
                    fill
                    sizes="240px"
                    className="rounded-sm object-cover"
                  />
                </div>
                <span className="mt-1 font-label text-label-sm uppercase tracking-widest text-light-on-surface">
                  First Birthday
                </span>
                <h3 className="font-headline text-headline-sm text-light-on-surface">Reyansh Turns One</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">Garden Brunch • Bengaluru</p>
              </div>
            </article>

            <article className="relative z-20 flex w-full max-w-sm flex-col gap-gutter-md rounded-xl border-2 border-champagne-gold bg-light-surface-container-lowest p-gutter-md shadow-2xl">
              <div className="flex flex-col items-center gap-gutter-sm rounded-lg border border-champagne-gold bg-light-surface p-gutter-lg text-center">
                <Image
                  src="/images/invite/gold-lotus.png"
                  alt="Gold Indian lotus arch stationery artwork"
                  width={112}
                  height={112}
                  priority
                  className="h-20 w-20 sm:h-28 sm:w-28 rounded-full border-2 border-champagne-gold object-cover shadow-sm"
                />
                <span className="font-devanagari-serif text-title-lg text-light-tertiary">॥ शुभ विवाह ॥</span>
                <div className="flex flex-col gap-gutter-xs">
                  <h2 className="font-headline text-headline-lg leading-tight text-light-on-surface">
                    Aarav &amp; Ananya
                  </h2>
                  <p className="font-devanagari-sans text-body-md text-light-on-surface-variant">आरव एवं अनन्या</p>
                </div>
                <div className="my-gutter-xs w-16 border-t border-champagne-gold" />
                <p className="font-title text-title-md text-light-on-surface">14 February 2027</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">Taj Lake Palace, Udaipur</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">Royal Wedding Card</span>
                <span className="font-mono text-mono-sm text-light-tertiary">PNG • PDF • Web</span>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
