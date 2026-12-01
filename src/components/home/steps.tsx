"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CalendarCheck,
  FilePenLine,
  FileText,
  Film,
  Globe,
  Languages,
  MessageCircle,
  Share2,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

type WheelItem = {
  eyebrow: string;
  title: string;
  badge: string;
  icon: LucideIcon;
  desc: string;
  pills: string[];
};

const MODES: Record<"steps" | "exports", WheelItem[]> = {
  steps: [
    { eyebrow: "Step 01", title: "Choose Design", badge: "Curated", icon: Sparkles, desc: "Pick an event and browse curated Indian and international templates by style.", pills: ["Wedding & Vivah", "Birthday & Roka", "Haldi & Sangeet", "Griha Pravesh", "Minimal Floral", "100+ Templates"] },
    { eyebrow: "Step 02", title: "Personalize It", badge: "Minutes", icon: FilePenLine, desc: "Add names, dates, venues, and photos in English or Hindi with instant live preview.", pills: ["Names & Dates", "Venue & Map", "English & हिन्दी", "Custom Fonts", "Photo Upload", "Live Preview"] },
    { eyebrow: "Step 03", title: "Download & Share", badge: "Instant", icon: Share2, desc: "Export crisp PNG, JPG, or PDF cards, or publish a mobile-ready digital invitation link.", pills: ["Print-Ready PDF", "HD PNG & JPG", "WhatsApp Ready", "Digital Link", "Mobile View", "One-Tap Share"] },
    { eyebrow: "Step 04", title: "Bilingual Magic", badge: "हिन्दी", icon: Languages, desc: "Mix English and Devanagari seamlessly with balanced editorial typography.", pills: ["Shubh Vivah", "Devanagari Serif", "Auto Spacing", "Dual Language", "Cultural Motifs", "Zero Overlap"] },
    { eyebrow: "Step 05", title: "Save & Revisit", badge: "Cloud", icon: Bookmark, desc: "Keep drafts ready in your dashboard and update venue or timing details anytime.", pills: ["Auto Drafts", "Quick Edits", "Duplicate Card", "Multi-Event", "Instant Re-Export", "Free Forever"] },
  ],
  exports: [
    { eyebrow: "Format 01", title: "Print-Ready PDF", badge: "300 DPI", icon: FileText, desc: "High-resolution PDF with crisp typography for home printing or boutique stationery shops.", pills: ["5x7 Card Size", "Bleed & Trim", "CMYK Friendly", "Vector Serif", "Zero Blur", "Print Shop Ready"] },
    { eyebrow: "Format 02", title: "WhatsApp & Social", badge: "HD Image", icon: MessageCircle, desc: "Crisp PNG and JPG invitation cards sized perfectly for WhatsApp, Instagram, and email.", pills: ["1080x1920 Story", "4:5 Portrait", "Fast Loading", "Sharp Hindi Text", "Clean Margins", "Instant Forward"] },
    { eyebrow: "Format 03", title: "Digital Webpage", badge: "Live Link", icon: Globe, desc: "A shareable mobile webpage with event schedule, Google Maps directions, and countdown.", pills: ["Event Timeline", "Google Maps Pin", "Photo Gallery", "Music Optional", "RSVP Coming Soon", "Custom Link"] },
    { eyebrow: "Format 04", title: "Video & Motion", badge: "Animated", icon: Film, desc: "Gentle floral reveals and golden shimmer transitions for modern family WhatsApp groups.", pills: ["15s Reel Ready", "Soft Botanicals", "HD MP4", "Vertical 9:16", "Smooth Loops", "Coming Soon"] },
    { eyebrow: "Format 05", title: "Guest RSVP", badge: "Coming Soon", icon: CalendarCheck, desc: "Collect attendance counts and meal preferences directly from your digital invitation link.", pills: ["1-Tap Reply", "Family Count", "Meal Notes", "Host Summary", "CSV Export", "Coming Soon"] },
  ],
};

const TABS = [
  { id: "steps", label: "Create Steps" },
  { id: "exports", label: "Export Formats" },
] as const;

function wheelStyle(offset: number, isMobile: boolean): CSSProperties {
  const abs = Math.abs(offset);
  let x: number;
  let y: number;
  let rot: number;
  let scale: number;

  if (isMobile) {
    x = offset * 240;
    y = abs * 20;
    rot = offset * 14;
    scale = offset === 0 ? 1 : 0.88;
  } else {
    const radius = 500;
    const centerY = 295;
    const angle = offset * 45;
    const rad = (angle * Math.PI) / 180;
    x = radius * Math.sin(rad);
    y = centerY - radius * Math.cos(rad);
    rot = angle;
    scale = offset === 0 ? 1 : abs === 1 ? 0.88 : 0.84;
  }

  const opacity = isMobile ? (offset === 0 ? 1 : 0) : abs <= 2 ? (abs === 2 ? 0.85 : 1) : 0;

  return {
    transform: `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot}deg) scale(${scale})`,
    zIndex: 20 - abs * 5,
    opacity,
    pointerEvents: isMobile && offset !== 0 ? "none" : "auto",
  };
}

export default function Steps() {
  const [mode, setMode] = useState<"steps" | "exports">("steps");
  const [index, setIndex] = useState(1);
  const [flipped, setFlipped] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const flipTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const items = MODES[mode];
  const count = items.length;

  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => () => {
    if (flipTimer.current) clearTimeout(flipTimer.current);
  }, []);

  const goTo = (next: number) => {
    if (next === index) return;
    if (flipTimer.current) clearTimeout(flipTimer.current);
    setIndex(next);
    setFlipped(-1);
    flipTimer.current = setTimeout(() => setFlipped(next), 420);
  };

  const switchMode = (next: "steps" | "exports") => {
    if (flipTimer.current) clearTimeout(flipTimer.current);
    setMode(next);
    setIndex(1);
    setFlipped(1);
  };

  return (
    <section id="how-it-works" className="relative overflow-hidden bg-light-on-surface py-section-lg text-light-surface lg:py-24">
      <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-10 px-gutter-md lg:px-gutter-xl">
        <div className="flex flex-col justify-between gap-gutter-lg md:flex-row md:items-end">
          <h2 className="font-display text-display-md-mobile text-light-surface lg:text-display-md">
            Three Effortless Steps
          </h2>
          <p className="max-w-sm text-pretty font-body text-body-md text-light-surface-container-high md:text-right">
            Spin through the steps—each card flips open in the center to show how easy it is.
          </p>
        </div>
      </div>

      <div className="wheel-stage relative mt-6 flex h-[440px] w-full items-center justify-center md:h-[760px]">
        {items.map((item, i) => {
          let offset = (i - index + count) % count;
          if (offset > Math.floor(count / 2)) offset -= count;
          const Icon = item.icon;
          const isFlipped = flipped === i;
          return (
            <div
              key={`${mode}-${item.title}`}
              className={cn("wheel-card-wrap h-80 w-64 cursor-pointer", isFlipped && "is-center")}
              style={wheelStyle(offset, isMobile)}
              onClick={() => goTo(i)}
            >
              <div className="wheel-card-inner">
                <div className="wheel-card-face wheel-card-front relative flex flex-col items-center justify-center overflow-hidden rounded-xl border border-champagne-gold/50 bg-light-secondary p-gutter-md text-light-on-secondary shadow-2xl">
                  <div className="absolute inset-x-0 top-10 flex justify-center border-t border-light-on-secondary/50">
                    <span className="-mt-2.5 bg-light-secondary px-1.5 text-light-on-secondary">
                      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                  </div>
                  <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary-container">
                    {item.eyebrow}
                  </span>
                  <h3 className="mt-1.5 text-center font-display text-headline-sm text-light-on-secondary">
                    {item.title}
                  </h3>
                  <span className="mt-3 font-mono text-mono-sm text-light-secondary-container">Click to flip →</span>
                </div>

                <article className="wheel-card-face wheel-card-back flex flex-col justify-between gap-gutter-sm rounded-xl border-2 border-champagne-gold bg-light-surface-container-lowest p-gutter-md text-light-on-surface shadow-2xl">
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between gap-gutter-xs border-b border-light-outline-variant pb-gutter-xs">
                      <div className="flex flex-col">
                        <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                          {item.eyebrow}
                        </span>
                        <h3 className="font-headline text-headline-sm text-light-on-surface">{item.title}</h3>
                      </div>
                      <span className="shrink-0 font-display text-title-md text-light-tertiary">{item.badge}</span>
                    </div>
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {item.pills.map((pill, p) => (
                        <span
                          key={pill}
                          className={cn(
                            "rounded-full px-2 py-0.5 font-label text-label-sm",
                            p === item.pills.length - 1
                              ? "bg-light-tertiary text-light-on-tertiary"
                              : "bg-light-surface-container text-light-on-surface",
                          )}
                        >
                          {pill}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <p className="text-pretty font-body text-body-sm leading-snug text-light-on-surface-variant">
                      {item.desc}
                    </p>
                    <Link
                      href="/create"
                      tabIndex={isFlipped ? 0 : -1}
                      className="inline-flex w-full items-center justify-center rounded-full bg-light-primary px-gutter-md py-2 font-label text-label-sm uppercase tracking-wider text-light-on-primary hover:bg-light-primary-container"
                    >
                      Start Creating
                    </Link>
                  </div>
                </article>
              </div>
            </div>
          );
        })}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 hidden h-44 bg-gradient-to-t from-light-on-surface via-light-on-surface/85 to-transparent md:block"
      />

      <div className="relative z-30 mx-auto flex max-w-7xl flex-col items-center gap-gutter-md px-gutter-md pb-6 md:-mt-56 lg:px-gutter-xl">
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            aria-label="Previous step"
            onClick={() => goTo((index - 1 + count) % count)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-light-surface/40 text-light-surface transition-colors duration-150 hover:bg-light-surface hover:text-light-on-surface"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next step"
            onClick={() => goTo((index + 1) % count)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-light-surface/40 text-light-surface transition-colors duration-150 hover:bg-light-surface hover:text-light-on-surface"
          >
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div role="tablist" className="inline-flex items-center gap-gutter-xs rounded-full border border-light-surface/15 bg-light-surface/10 p-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mode === tab.id}
              onClick={() => switchMode(tab.id)}
              className={cn(
                "rounded-full px-5 py-2 font-label text-label-sm uppercase tracking-wider",
                mode === tab.id
                  ? "bg-light-surface text-light-on-surface"
                  : "text-light-surface hover:bg-light-surface/10",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
