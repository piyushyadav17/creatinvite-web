"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Pause, Play } from "lucide-react";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { motionDesigns, type MotionDesign } from "@/lib/motion";

// Only these templates have rendered samples with the guest demo's event details.
const samples = motionDesigns.filter(({ id }) => id === "royal-baraat" || id === "ivory-garden");

export default function LiveDemo() {
  const player = useRef<HTMLVideoElement>(null);
  const [selected, setSelected] = useState(samples[0]);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");

  function toggle(sample: MotionDesign) {
    const video = player.current;
    if (!video) return;
    if (sample === selected && !video.paused) {
      video.pause();
      return;
    }

    setError("");
    if (sample !== selected) {
      video.pause();
      // Commit the new source before play() while the mobile tap is still active.
      flushSync(() => setSelected(sample));
    } else if (video.error) {
      video.load();
    }

    video.play().catch((reason: Error) => {
      if (reason.name !== "AbortError" && !video.error) {
        setError("Use the play button on the video to start the preview.");
      }
    });
    const bounds = video.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > window.innerHeight) {
      video.scrollIntoView({ block: "center" });
    }
  }

  return (
    <section aria-labelledby="wedding-preview" className="bg-gold-tint px-gutter-md py-10 lg:py-12">
      <div className="mx-auto grid max-w-[960px] items-center gap-5 md:grid-cols-[36%_1fr] md:gap-x-10 lg:gap-x-20">
        <header className="text-center md:col-start-2 md:self-end md:text-left">
          <p className="font-label text-label-sm uppercase tracking-widest text-light-tertiary">
            See what your guests see
          </p>
          <h2 id="wedding-preview" className="mt-2 font-display text-display-md-mobile lg:text-display-md">
            Preview a wedding invitation
          </h2>
          <p className="mt-3 text-body-md text-light-on-surface-variant lg:text-body-lg">
            Watch a sample video or explore the schedule and RSVP on an example of an earlier published card.
          </p>
        </header>

        <div className="mx-auto w-full max-w-[min(68vw,30svh,280px)] rounded-xl bg-white p-1.5 shadow-lg md:col-start-1 md:row-span-2 md:row-start-1 md:max-w-[320px]">
          <video
            ref={player}
            id="wedding-video"
            aria-label={selected.name + " wedding invitation preview"}
            src={`/motion/demo/${selected.clip}.mp4`}
            poster={selected.poster}
            controls
            playsInline
            preload="none"
            className="block aspect-[9/16] w-full rounded-[18px] bg-black object-cover"
            onPlay={() => { setPlaying(true); setError(""); }}
            onPause={() => setPlaying(false)}
            onError={() => {
              setPlaying(false);
              setError("This preview couldn’t load. Try playing it again or open the live demo.");
            }}
          />
        </div>

        <div className="mx-auto w-full max-w-xl md:col-start-2 md:self-start">
          <div className="grid gap-3 lg:gap-4" role="group" aria-label="Wedding video previews">
            {samples.map((sample) => {
              const active = sample === selected;
              const isPlaying = active && playing;
              const Icon = isPlaying ? Pause : Play;
              return (
                <button
                  key={sample.id}
                  type="button"
                  aria-current={active}
                  aria-controls="wedding-video"
                  onClick={() => toggle(sample)}
                  className={`flex cursor-pointer items-center gap-4 rounded-lg border px-4 py-2.5 text-left transition-colors hover:border-champagne-gold lg:gap-7 lg:px-6 lg:py-3 ${
                    active ? "border-light-tertiary bg-white/60 shadow-sm" : "border-light-outline-variant bg-light-surface"
                  }`}
                >
                  <Image
                    src={sample.poster}
                    alt=""
                    width={64}
                    height={100}
                    unoptimized
                    className="h-16 w-10 shrink-0 rounded-sm object-cover lg:h-[100px] lg:w-16"
                  />
                  <span>
                    <span className="sr-only">{isPlaying ? "Pause " : "Play "}</span>
                    <span className="block font-headline text-headline-sm lg:text-headline-md">{sample.name}</span>
                    <span className="mt-1 block text-body-sm text-light-on-surface-variant lg:text-body-lg">
                      {sample.audio === "Music" ? "With music" : sample.audio}
                      <span className="mx-2">·</span>0:{sample.duration}
                    </span>
                  </span>
                  <span className={`ml-auto grid size-9 shrink-0 place-items-center rounded-full border border-light-primary lg:size-11 ${active ? "bg-light-primary text-white" : ""}`}>
                    <Icon aria-hidden="true" className="size-4" fill="currentColor" />
                  </span>
                </button>
              );
            })}
          </div>
          {error && <p role="status" className="mt-3 text-body-md text-light-error">{error}</p>}
          <Link
            href="/demo"
            className="mt-5 flex min-h-12 items-center justify-center gap-3 rounded-full bg-light-primary px-7 py-3 font-label text-label-lg text-light-on-primary hover:bg-light-primary-container md:inline-flex lg:mt-7"
          >
            Open live demo <ArrowRight aria-hidden="true" className="size-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
