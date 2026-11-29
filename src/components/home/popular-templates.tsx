import Link from "next/link";
import TemplateCard from "@/components/template-card";
import { TEMPLATES } from "@/lib/data";

export default function PopularTemplates() {
  const popular = [...TEMPLATES].sort((a, b) => b.popularity - a.popularity).slice(0, 6);

  return (
    <section className="mx-auto max-w-7xl px-gutter-md py-section-sm lg:px-gutter-xl lg:py-section-lg">
      <div className="flex flex-col gap-gutter-md md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h2 className="font-display text-display-md-mobile text-balance md:text-display-md">
            Popular Invitation Templates
          </h2>
          <p className="mt-gutter-sm font-body text-body-lg text-light-on-surface-variant">
            Every template is crafted like real stationery—customize names, dates, venues, and Hindi
            or English text in minutes.
          </p>
        </div>
        <Link
          href="/templates"
          className="inline-flex items-center justify-center rounded-full border border-light-outline px-gutter-lg py-3 font-label text-label-md text-light-on-surface transition-colors hover:bg-light-surface-container-low"
        >
          View Full Gallery
        </Link>
      </div>
      <div className="mt-section-sm grid gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
        {popular.map((template) => (
          <TemplateCard key={template.id} template={template} />
        ))}
      </div>
    </section>
  );
}
