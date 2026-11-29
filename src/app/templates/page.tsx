import type { Metadata } from "next";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import TemplateGallery from "@/components/templates/template-gallery";
import { TEMPLATE_EVENT_FILTERS, type EventId } from "@/lib/data";

export const metadata: Metadata = {
  title: "Invitation Templates",
  description:
    "Browse wedding, birthday, haldi, sangeet and housewarming invitation templates in English and Hindi.",
};

export default async function TemplatesPage({
  searchParams,
}: {
  searchParams: Promise<{ event?: string }>;
}) {
  const { event } = await searchParams;
  const initialEvent = (
    TEMPLATE_EVENT_FILTERS.some((f) => f.id === event) ? event : "all"
  ) as EventId | "all";

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-gutter-md py-section-sm lg:px-gutter-xl">
        <h1 className="font-display text-display-md-mobile text-balance md:text-display-md">
          Find the Perfect Invitation
        </h1>
        <p className="mt-gutter-sm font-body text-body-lg text-light-on-surface-variant">
          Discover beautiful designs for every celebration.
        </p>
        <TemplateGallery initialEvent={initialEvent} />
      </main>
      <SiteFooter />
    </>
  );
}
