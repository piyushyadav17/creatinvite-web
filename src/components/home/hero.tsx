import Image from "next/image";
import garden from "./hero-garden.webp";
import Link from "next/link";
import { ArrowRight, Languages, Smartphone, Wand2, Sparkles } from "lucide-react";

const TRUST = [
  { icon: Languages, label: "English & हिन्दी support" },
  { icon: Smartphone, label: "WhatsApp & web link ready" },
  { icon: Wand2, label: "No design skills needed" },
];

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-[#FAF8F5] pb-[270px] sm:pb-[320px] lg:min-h-[650px] lg:pb-0">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-20 h-[340px] sm:h-[390px] lg:inset-y-0 lg:left-[35%] lg:right-0 lg:h-auto">
        <Image src={garden} alt="" fill preload sizes="(min-width: 1024px) 65vw, 100vw" className="object-cover object-[center_54%]" />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[340px] bg-[linear-gradient(180deg,#FAF8F5_0%,rgba(250,248,245,0.98)_14%,rgba(250,248,245,0.38)_52%,transparent_100%)] sm:h-[390px] lg:inset-0 lg:h-auto lg:bg-[linear-gradient(90deg,#FAF8F5_0%,#FAF8F5_32%,rgba(250,248,245,0.98)_40%,rgba(250,248,245,0.82)_48%,rgba(250,248,245,0.34)_63%,transparent_80%)]" />
      <div className="mx-auto flex max-w-7xl items-center px-gutter-md pb-4 pt-10 sm:pt-12 lg:min-h-[650px] lg:px-gutter-xl lg:py-16">
        <div className="flex w-full max-w-xl flex-col gap-gutter-lg lg:w-[47%] lg:gap-gutter-xl">
          <div className="flex flex-col gap-gutter-md">
            <span className="inline-flex items-center gap-gutter-xs self-start rounded-full border border-champagne-gold bg-gold-tint px-gutter-md py-1.5 font-label text-label-md text-light-tertiary">
              <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
              Free designs and downloads
            </span>
            <h1 className="text-balance font-display text-display-lg-mobile text-light-on-surface lg:text-display-lg">
              Create Digital Invitation Cards for Every Celebration
            </h1>
            <p className="max-w-prose text-pretty font-body text-body-lg text-light-on-surface-variant">
              Make a wedding, birthday or Roka invitation in English or Hindi. Download it free or sign in to share a link on WhatsApp.
            </p>
          </div>
          <div className="grid gap-3 sm:flex sm:flex-wrap sm:items-center">
            <Link href="/create?pricing=free" className="inline-flex min-h-12 items-center justify-center gap-gutter-sm rounded-full bg-light-primary px-7 py-4 font-label text-label-lg text-light-on-primary shadow-md transition-colors hover:bg-light-primary-container focus-visible:outline-2 focus-visible:outline-offset-4">
              Create Free Invitation <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
            <Link href="/templates" className="inline-flex min-h-12 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-xl py-4 font-label text-label-lg text-light-on-surface transition-colors hover:bg-light-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-4">
              Browse Designs
            </Link>
          </div>
          <Link href="/demo" className="self-start font-label text-label-md text-light-tertiary underline underline-offset-4">See a live invitation demo</Link>
          <Link href="/resume" className="self-start font-label text-label-md text-light-on-surface-variant underline underline-offset-4">Already saved a design? Resume invitation</Link>
          <ul className="flex flex-wrap items-center gap-x-gutter-lg gap-y-gutter-sm border-t border-light-outline-variant pt-gutter-md text-light-on-surface-variant">
            {TRUST.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-gutter-xs font-body text-body-sm">
                <Icon className="h-4 w-4 shrink-0 text-light-tertiary" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
