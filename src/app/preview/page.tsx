import type { Metadata } from "next";
import FlowHeader from "@/components/flow-header";
import PreviewActions from "@/components/preview/preview-actions";

export const metadata: Metadata = {
  title: "Preview invitation",
  description: "Preview, download or share your invitation.",
};

export default async function PreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string }>;
}) {
  const { template } = await searchParams;
  return (
    <>
      <FlowHeader backHref="/editor" backLabel="Back to editor" step="Preview" />
      <main className="mx-auto max-w-5xl px-gutter-md py-section-sm lg:px-gutter-xl">
        <h1 className="text-center font-display text-display-md-mobile text-balance md:text-display-md">
          Your invitation is ready
        </h1>
        <PreviewActions templateId={template} />
      </main>
    </>
  );
}
