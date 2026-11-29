"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { NAV_LINKS } from "@/lib/data";
import { cn } from "@/lib/utils";

export function Logo() {
  return (
    <Link
      href="/"
      aria-label="CreateInvite.in home"
      className="flex shrink-0 items-center gap-gutter-sm"
    >
      <span
        aria-hidden="true"
        className="size-10 rounded-full bg-cover bg-no-repeat"
        style={{
          backgroundImage:
            "url(https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Gemini_Generated_Image_3sxnem3sxnem3sxn-yHAOkvF0157fWN6C0kYVbFbm1mvkzG.png)",
          backgroundPosition: "-58px -32px",
          backgroundSize: "155px 136px",
        }}
      />
      <span className="font-headline text-headline-sm tracking-tight text-light-on-surface">
        CreateInvite<span className="text-champagne-gold">.in</span>
      </span>
    </Link>
  );
}

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href.split("?")[0] && !href.includes("?");

  return (
    <header className="sticky top-0 z-40 border-b border-light-outline-variant bg-light-surface">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-gutter-md px-gutter-md lg:px-gutter-xl">
        <Logo />

        <nav aria-label="Primary" className="hidden items-center gap-gutter-lg lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={cn(
                "pb-1 font-label text-label-md transition-colors duration-150",
                isActive(link.href)
                  ? "border-b-2 border-champagne-gold text-light-on-surface"
                  : "border-b-2 border-transparent text-light-on-surface-variant hover:text-light-on-surface",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-gutter-md lg:flex">
          <Link
            href="/login"
            className="px-gutter-sm py-2 font-label text-label-md text-light-on-surface transition-colors duration-150 hover:text-light-tertiary"
          >
            Login
          </Link>
          <Link
            href="/create"
            className="inline-flex items-center justify-center rounded-full bg-light-primary px-gutter-lg py-2.5 font-label text-label-md text-light-on-primary transition-colors duration-150 hover:bg-light-primary-container"
          >
            Create Invitation
          </Link>
        </div>

        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface lg:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-light-outline-variant bg-light-surface-container-lowest px-gutter-lg py-gutter-lg lg:hidden">
          <div className="flex flex-col gap-gutter-md">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="font-label text-label-lg text-light-on-surface"
              >
                {link.label}
              </Link>
            ))}
            <div className="flex items-center gap-gutter-md border-t border-light-outline-variant pt-gutter-md">
              <Link href="/login" onClick={() => setOpen(false)} className="font-label text-label-lg text-light-on-surface">
                Login
              </Link>
              <Link
                href="/create"
                onClick={() => setOpen(false)}
                className="flex-1 rounded-full bg-light-primary px-gutter-md py-2.5 text-center font-label text-label-md text-light-on-primary"
              >
                Create Invitation
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
