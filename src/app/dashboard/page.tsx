import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import SiteHeader from "@/components/site-header";
import TemplateCard from "@/components/template-card";
import { TEMPLATES } from "@/lib/data";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your saved invitation drafts and recent designs.",
};

export default function DashboardPage() {
  const drafts = TEMPLATES.slice(0, 3);
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-gutter-md py-section-sm lg:px-gutter-xl">
        <div className="flex flex-col gap-gutter-md sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-display-md-mobile text-balance md:text-display-md">Your invitations</h1>
            <p className="mt-gutter-sm font-body text-body-lg text-light-on-surface-variant">
              Continue a draft or start something new.
            </p>
          </div>
          <Link
            href="/create"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary px-gutter-xl py-3 font-label text-label-lg text-light-on-primary hover:bg-light-primary-container"
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> New Invitation
          </Link>
        </div>
        <div className="mt-section-sm grid gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
          {drafts.map((template) => (
            <TemplateCard key={template.id} template={template} />
          ))}
        </div>
      </main>
    </>
  );
}
