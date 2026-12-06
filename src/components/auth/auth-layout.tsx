import Image from "next/image";
import { Logo } from "@/components/site-header";
import type { ReactNode } from "react";

export default function AuthLayout({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <main className="grid min-h-[100svh] grid-rows-[1fr_auto] overflow-hidden bg-light-surface lg:grid-cols-2 lg:grid-rows-1">
      <div className="relative z-10 flex min-w-0 flex-col justify-center gap-gutter-lg px-gutter-md py-section-sm sm:px-section-sm lg:px-section-lg">
        <Logo />
        <div>
          <h1 className="font-display text-display-md-mobile text-balance md:text-display-md">{title}</h1>
          <p className="mt-gutter-sm font-body text-body-lg text-light-on-surface-variant">{description}</p>
        </div>
        {children}
      </div>
      <div aria-hidden="true" className="pointer-events-none relative h-[clamp(100px,22svh,200px)] overflow-hidden bg-light-surface lg:h-auto">
        <Image
          src="/images/invite/blush-roses.png"
          alt=""
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#FAF8F5_0%,rgba(250,248,245,0.9)_15%,rgba(250,248,245,0.35)_45%,transparent_80%)] lg:bg-[linear-gradient(90deg,#FAF8F5_0%,rgba(250,248,245,0.96)_9%,rgba(250,248,245,0.65)_24%,rgba(250,248,245,0.2)_42%,transparent_62%)]" />
      </div>
    </main>
  );
}
