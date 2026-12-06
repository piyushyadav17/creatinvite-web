import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import FlowSaveButton from "@/components/flow-save-button";
import { customerProfileStatus } from "@/components/auth/otp-actions";
import { Logo } from "@/components/site-header";

export default async function FlowHeader({
  backHref,
  backLabel = "Back",
  step,
  actionHref,
  actionLabel,
}: {
  backHref: string;
  backLabel?: string;
  step: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  const status = await customerProfileStatus();
  const canSave = step === "Step 2 of 3" || step === "Step 3 of 3" || step === "Preview";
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
        {actionHref ? <Link href={actionHref} className="font-label text-label-md text-light-on-surface hover:text-light-tertiary">{actionLabel || "Continue"}</Link> : canSave ? <FlowSaveButton initialStatus={status} enableAutosave={step === "Step 2 of 3" || step === "Step 3 of 3"} /> : <Link href={status === "complete" || status === "incomplete" ? "/account" : "/login"} className="font-label text-label-md text-light-on-surface hover:text-light-tertiary">{status === "complete" || status === "incomplete" ? "My account" : status === "error" ? "Account" : "Sign in"}</Link>}
      </div>
      <p className="pb-2 text-center font-label text-label-sm text-light-on-surface-variant sm:hidden" aria-label="Current step">{step}</p>
    </header>
  );
}
