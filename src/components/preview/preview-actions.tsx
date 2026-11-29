"use client";

import Link from "next/link";
import { Download, MessageCircle, Save } from "lucide-react";
import { toast } from "sonner";
import InvitationCard from "@/components/invitation-card";
import { useTemplateDraft } from "@/lib/use-template-draft";

const DOWNLOADS = ["PNG", "JPG", "PDF"];

export default function PreviewActions({ templateId }: { templateId?: string }) {
  const { draft } = useTemplateDraft(templateId);

  const share = () => {
    const text = encodeURIComponent(
      `${draft.names} invite you — ${draft.dateTime}, ${draft.venue}`,
    );
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="mt-section-sm grid gap-section-sm lg:grid-cols-[1.1fr_1fr]">
      <InvitationCard draft={draft} className="mx-auto max-w-md" />
      <div className="flex flex-col gap-gutter-lg">
        <section aria-labelledby="download-heading" className="flex flex-col gap-gutter-sm">
          <h2 id="download-heading" className="font-headline text-headline-sm">
            Download
          </h2>
          <div className="flex flex-wrap gap-gutter-sm">
            {DOWNLOADS.map((format) => (
              <button
                key={format}
                type="button"
                onClick={() => toast.info(`${format} export is coming soon. Sign in to save your design.`)}
                className="inline-flex items-center gap-2 rounded-full border border-light-outline px-gutter-lg py-2.5 font-label text-label-md transition-colors hover:bg-light-surface-container-low"
              >
                <Download className="h-4 w-4" aria-hidden="true" /> {format}
              </button>
            ))}
          </div>
        </section>
        <section aria-labelledby="share-heading" className="flex flex-col gap-gutter-sm">
          <h2 id="share-heading" className="font-headline text-headline-sm">
            Share
          </h2>
          <button
            type="button"
            onClick={share}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary px-gutter-lg py-3 font-label text-label-lg text-light-on-primary transition-colors hover:bg-light-primary-container"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> Share on WhatsApp
          </button>
        </section>
        <div className="flex flex-col gap-gutter-sm rounded-xl border border-light-outline-variant bg-gold-tint p-gutter-lg">
          <p className="font-body text-body-md">
            Sign in to save this design and manage invitations from your dashboard.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-light-primary px-gutter-lg py-2.5 font-label text-label-md text-light-on-primary hover:bg-light-primary-container"
          >
            <Save className="h-4 w-4" aria-hidden="true" /> Save Draft
          </Link>
        </div>
      </div>
    </div>
  );
}
