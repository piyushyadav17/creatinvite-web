import Image from "next/image";
import { Logo } from "@/components/site-header";
import type { ReactNode } from "react";

export default function AuthLayout({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return <main className="grid min-h-screen lg:grid-cols-2">
    <div className="flex flex-col justify-center gap-gutter-lg px-gutter-md py-section-sm sm:px-section-sm lg:px-section-lg">
      <Logo />
      <div>
        <h1 className="font-display text-display-md-mobile text-balance md:text-display-md">{title}</h1>
        <p className="mt-gutter-sm font-body text-body-lg text-light-on-surface-variant">{description}</p>
      </div>
      {children}
    </div>
    <div className="relative hidden bg-gold-tint lg:block">
      <Image src="/images/invite/blush-roses.png" alt="" fill sizes="50vw" className="object-cover" />
    </div>
  </main>;
}
