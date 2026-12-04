import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import SiteHeader from "@/components/site-header";
import DraftList from "@/components/dashboard/draft-list";

export const metadata: Metadata = {
  title: "Your invitations",
  robots: {index:false,follow:false},
  description: "Continue editing invitation drafts saved to your account.",
};

export default function DashboardPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-gutter-md py-section-sm lg:px-gutter-xl">
        <div className="flex flex-col gap-gutter-md sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-display-md-mobile text-balance md:text-display-md">Your invitations</h1>
            <p className="mt-gutter-sm font-body text-body-lg text-light-on-surface-variant">
              Drafts saved to your account.
            </p>
          </div>
          <Link
            href="/create"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary px-gutter-xl py-3 font-label text-label-lg text-light-on-primary transition-colors hover:bg-light-primary-container"
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> New Invitation
          </Link>
        </div>
        <DraftList />
      </main>
    </>
  );
}
