
import type { Metadata } from "next";
import FlowHeader from "@/components/flow-header";
import EditorPanel from "@/components/editor/editor-panel";

export const metadata: Metadata = {
  title: "Design editor",
  robots: { index: false, follow: false },
  description: "Adjust typography, alignment and paper color for your invitation.",
};

export default async function EditorPage() {

  return (
    <>
      <FlowHeader backHref="/create/details" step="Step 3 of 3" />
      <main className="mx-auto max-w-7xl px-gutter-md py-section-sm lg:px-gutter-xl">
        <h1 className="font-display text-display-md-mobile text-balance md:text-display-md">
          Design your invitation
        </h1>
        <EditorPanel />
      </main>
    </>
  );
}
