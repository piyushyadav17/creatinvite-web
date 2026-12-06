import type { Metadata } from "next";
import FlowHeader from "@/components/flow-header";
import PreviewActions from "@/components/preview/preview-actions";
import {getActiveCatalog} from "@/lib/catalog-server";
import {notFound} from "next/navigation";

export const metadata: Metadata = {
  title: "Preview invitation",
  robots: { index: false, follow: false },
  description: "Preview, download or share your invitation.",
};

export default async function PreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string; return?:string }>;
}) {
  const { template, return:returnFrom } = await searchParams;
  const sampleTemplate = template?(await getActiveCatalog()).find(t=>t.id===template):undefined;
  if(template&&!sampleTemplate)notFound();

  return (
    <>
      {sampleTemplate ? (
        <FlowHeader backHref={returnFrom==="gallery"?"/templates?restore=1":"/templates"} backLabel="Back to templates" step="Template preview" />
      ) : (
        <FlowHeader backHref="/editor" backLabel="Back to editor" step="Preview" />
      )}
      <main className="mx-auto max-w-5xl px-gutter-md py-section-sm lg:px-gutter-xl">
        <h1 className="text-center font-display text-display-md-mobile text-balance md:text-display-md">
          {sampleTemplate ? "Template preview" : "Your invitation is ready"}
        </h1>
        <PreviewActions sampleTemplate={sampleTemplate} galleryReturn={returnFrom==="gallery"?"/templates?restore=1":"/templates"} />
      </main>
    </>
  );
}

export const dynamic="force-dynamic";
