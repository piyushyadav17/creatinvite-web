import Image from "next/image";
import SignatureCard from "@/components/invitation/signature-card";
import LuxeCard from "@/components/invitation/luxe-card";
import CollectionCard from "@/components/invitation/collection-card";
import { cn } from "@/lib/utils";
import type { InvitationDraft } from "@/lib/draft-store";
import {resolveDraftTemplate} from "@/lib/template-design";
import { THEME_STYLES } from "@/lib/data";

const PAPER_CLASSES: Record<InvitationDraft["paper"], string> = {
  ivory: "bg-light-surface",
  blush: "bg-blush-tint",
  sage: "bg-sage-tint",
  gold: "bg-gold-tint",
};

const ALIGN_CLASSES: Record<InvitationDraft["align"], string> = {
  left: "items-start text-left",
  center: "items-center text-center",
  right: "items-end text-right",
};

export default function InvitationCard({
  draft,
  className,
  compact = false,
  artworkAlt = "",
}: {
  draft: InvitationDraft;
  className?: string;
  compact?: boolean;
  artworkAlt?: string;
}) {
  const template = resolveDraftTemplate(draft);
  if (draft.designVersion === 3 && !template.id.startsWith("custom-")) return <LuxeCard draft={draft} template={template} compact={compact} className={className} artworkAlt={artworkAlt}/>;
  if (draft.designVersion === 2 && !template.id.startsWith("custom-")) return <SignatureCard draft={draft} template={template} compact={compact} className={className} artworkAlt={artworkAlt}/>;
  if (template.layout) return <CollectionCard draft={draft} template={template} compact={compact} className={className} artworkAlt={artworkAlt}/>;
  const NameTag = compact || artworkAlt ? "p" : "h2";
  const theme = THEME_STYLES[template.theme];
  const dark = template.theme === "night";
  const fontClass = draft.font === "serif" ? "font-headline" : "font-title";

  return (
    <article
      className={cn(
        "invitation-typography flex w-full flex-col rounded-xl border-2 bg-light-surface-container-lowest p-gutter-sm shadow-paper",
        theme.frame,
        draft.borderStyle==="minimal"?"border-0":draft.borderStyle==="double"?"border-4 border-double":"",
        className,
      )}
    >
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col gap-gutter-sm wrap-anywhere rounded-lg border p-gutter-lg",
          theme.frame,
          dark ? "bg-light-primary" : PAPER_CLASSES[draft.paper],
          ALIGN_CLASSES[draft.align],
          compact && "gap-gutter-xs p-gutter-md",
        )}
      >
        <Image
          src={template.image}
          unoptimized={template.image.startsWith("/api/template-artwork/")}
          alt={artworkAlt}
          width={160}
          height={160}
          className={cn(
            "rounded-full border-2 object-cover shadow-sm",
            theme.frame,
            compact ? "h-16 w-16" : "h-24 w-24 sm:h-28 sm:w-28",
          )}
        />
        <span className={cn("font-devanagari-serif text-title-lg", theme.accent)}>
          {draft.heading}
        </span>
        <NameTag
          className={cn(
            fontClass,
            "text-balance leading-tight",
            theme.ink,
            compact ? "text-headline-md" : draft.titleSize==="small"?"text-headline-sm":draft.titleSize==="large"?"text-5xl":"text-headline-lg",
          )}
        >
          {draft.names}
        </NameTag>
        <div className={cn("w-16 border-t", theme.frame)} />
        <p className={cn("font-body text-body-sm whitespace-pre-wrap text-pretty", theme.muted)}>
          {draft.message}
        </p>
        <p className={cn("font-title text-title-md", theme.ink)}>{draft.dateTime}</p>
        <p className={cn("font-body text-body-sm", theme.muted)}>{draft.venue}</p>
        {draft.rsvp && !compact && (
          <p className={cn("font-mono text-mono-sm", theme.accent)}>RSVP: {draft.rsvp}</p>
        )}
      </div>
    </article>
  );
}
