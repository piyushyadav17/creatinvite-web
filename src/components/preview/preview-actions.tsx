"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { toJpeg, toPng } from "html-to-image";
import { jsPDF } from "jspdf";
import { Download, MessageCircle, Save } from "lucide-react";
import { toast } from "sonner";
import InvitationCard from "@/components/invitation-card";
import { useTemplateDraft } from "@/lib/use-template-draft";
import { useDraftStore } from "@/lib/draft-store";

const DOWNLOADS = ["PNG", "JPG", "PDF"] as const;
type DownloadFormat = (typeof DOWNLOADS)[number];

function fileNameFor(names: string, format: DownloadFormat) {
  const safeName = names
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
  return `${safeName || "invitation"}.${format.toLowerCase()}`;
}

export default function PreviewActions({ templateId }: { templateId?: string }) {
  const { draft } = useTemplateDraft(templateId);
  const saveDraft = useDraftStore((state) => state.saveDraft);
  const previewRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState<DownloadFormat | null>(null);

  const share = () => {
    const text = encodeURIComponent(
      `${draft.names} invite you — ${draft.dateTime}, ${draft.venue}`,
    );
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  const download = async (format: DownloadFormat) => {
    const element = previewRef.current;
    if (!element || exporting) return;

    setExporting(format);
    try {
      const imageOptions = {
        pixelRatio: 3,
        cacheBust: true,
        backgroundColor: "#ffffff",
      };
      const dataUrl =
        format === "JPG"
          ? await toJpeg(element, { ...imageOptions, quality: 0.96 })
          : await toPng(element, imageOptions);

      if (format === "PDF") {
        const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const bounds = element.getBoundingClientRect();
        const scale = Math.min((pageWidth - 24) / bounds.width, (pageHeight - 24) / bounds.height);
        const width = bounds.width * scale;
        const height = bounds.height * scale;
        pdf.addImage(dataUrl, "PNG", (pageWidth - width) / 2, (pageHeight - height) / 2, width, height);
        pdf.save(fileNameFor(draft.names, format));
      } else {
        const anchor = document.createElement("a");
        anchor.download = fileNameFor(draft.names, format);
        anchor.href = dataUrl;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
      }

      toast.success(`${format} invitation downloaded.`);
    } catch {
      toast.error("The download could not be prepared. Please try again.");
    } finally {
      setExporting(null);
    }
  };

  const save = () => {
    saveDraft();
    toast.success("Draft saved in this browser tab.");
  };

  return (
    <div className="mt-section-sm grid gap-section-sm lg:grid-cols-[1.1fr_1fr]">
      <div ref={previewRef} className="mx-auto w-full max-w-md">
        <InvitationCard draft={draft} />
      </div>
      <div className="flex flex-col gap-gutter-lg">
        <section aria-labelledby="download-heading" className="flex flex-col gap-gutter-sm">
          <h2 id="download-heading" className="font-headline text-headline-sm">
            Download your invitation
          </h2>
          <p className="font-body text-body-sm leading-relaxed text-light-on-surface-variant">
            Export a crisp image for sharing or a print-ready page.
          </p>
          <div className="flex flex-wrap gap-gutter-sm">
            {DOWNLOADS.map((format) => (
              <button
                key={format}
                type="button"
                onClick={() => void download(format)}
                disabled={exporting !== null}
                aria-label={`Download invitation as ${format}`}
                className="inline-flex items-center gap-2 rounded-full border border-light-outline px-gutter-lg py-2.5 font-label text-label-md transition-colors hover:bg-light-surface-container-low disabled:cursor-wait disabled:opacity-60"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {exporting === format ? "Preparing…" : format}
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
          <p className="font-body text-body-md leading-relaxed">
            Save this invitation in the current browser tab to continue editing it later. Account syncing will be added with the backend.
          </p>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={save}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary px-gutter-lg py-2.5 font-label text-label-md text-light-on-primary transition-colors hover:bg-light-primary-container"
            >
              <Save className="h-4 w-4" aria-hidden="true" /> Save draft
            </button>
            <Link href="/dashboard" className="font-label text-label-md text-light-on-surface underline underline-offset-4">
              View drafts
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
