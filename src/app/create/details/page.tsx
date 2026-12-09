import {redirect} from "next/navigation";
import {getActiveCatalog} from "@/lib/catalog-server";
import type { Metadata } from "next";
import FlowHeader from "@/components/flow-header";
import DetailsForm from "@/components/create/details-form";

export const metadata: Metadata = {
  title: "Invitation details",
  robots: { index: false, follow: false },
  description: "Add names, date, venue and message in English or Hindi.",
};

export default async function DetailsPage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string }>;
}) {
  const { template } = await searchParams;
  const definition=template?(await getActiveCatalog()).find(t=>t.id===template):undefined;
  if(template&&!definition)redirect("/templates");
  return (
    <>
      <FlowHeader backHref="/templates?restore=1" step="Step 2 of 3" />
      <main className="mx-auto max-w-7xl px-gutter-md py-section-sm lg:px-gutter-xl">
        <h1 className="font-display text-display-md-mobile text-balance md:text-display-md">
          Add your details
        </h1>
        <p className="mt-gutter-sm font-body text-body-lg text-light-on-surface-variant">
          Type in English, हिन्दी or both. The preview updates as you type.
        </p>
        <DetailsForm templateId={template} definition={definition} />
      </main>
    </>
  );
}

export const dynamic="force-dynamic";
