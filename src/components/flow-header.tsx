import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/site-header";

export default function FlowHeader({
  backHref,
  backLabel = "Back",
  step,
  actionHref = "/login",
  actionLabel = "Save & Sign In",
}: {
  backHref: string;
  backLabel?: string;
  step: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-light-outline-variant bg-light-surface">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-gutter-md px-gutter-md lg:px-gutter-xl">
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 font-label text-label-md text-light-on-surface-variant transition-colors hover:text-light-on-surface"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {backLabel}
        </Link>
        <div className="hidden items-center gap-gutter-md sm:flex">
          <Logo />
          <span className="rounded-full bg-gold-tint px-3 py-1 font-mono text-mono-sm text-light-tertiary">
            {step}
          </span>
        </div>
        <Link
          href={actionHref}
          className="font-label text-label-md text-light-on-surface transition-colors hover:text-light-tertiary"
        >
          {actionLabel}
        </Link>
      </div>
    </header>
  );
}
