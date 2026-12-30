import Image from "next/image";
import type { InvitationDraft } from "@/lib/draft-store";
import type { Template } from "@/lib/data";
import { signatureArtworkPath } from "@/lib/signature-artwork";
import { cn } from "@/lib/utils";

const PAPER = {
 ivory: "bg-[#fffaf0]",
 blush: "bg-[#fcecea]",
 sage: "bg-[#edf2e9]",
 gold: "bg-[#fff0cf]",
} as const;
const ALIGN = {
 left: "items-start text-left",
 center: "items-center text-center",
 right: "items-end text-right",
} as const;
const PALETTE = {
 royal: "text-[#5a2333] border-[#a77b48]",
 sage: "text-[#354c3c] border-[#70856a]",
 blush: "text-[#713f4b] border-[#ad797c]",
 marigold: "text-[#663911] border-[#b87c28]",
 ivory: "text-[#47392e] border-[#a08a69]",
 night: "bg-[#222137] text-[#fce7b7] border-[#c3a36a]",
} as const;

export default function SignatureCard({ draft, template, compact, className, artworkAlt = "" }: {
 draft: InvitationDraft;
 template: Template;
 compact: boolean;
 className?: string;
 artworkAlt?: string;
}) {
 const dark = template.theme === "night";
 const shape = template.layout === "royal" || template.theme === "royal" ? "rounded-t-[3rem]" : template.layout === "kids" ? "rounded-[1.5rem]" : "rounded-sm";
 const variant = template.variant ?? 0;
 const frame = draft.borderStyle !== "minimal";
 const titleSize = compact ? "text-[clamp(1.1rem,3vw,1.65rem)]" : draft.titleSize === "small" ? "text-2xl" : draft.titleSize === "large" ? "text-5xl" : "text-4xl";
  const NameTag = compact || artworkAlt ? "p" : "h2";
 const art = <Image src={signatureArtworkPath(template.id)} alt={artworkAlt} width={640} height={300} unoptimized className={cn("h-auto w-full shrink-0 object-contain", compact ? "max-h-32" : "max-h-56")}/>;
 const divider = <svg aria-hidden="true" viewBox="0 0 120 12" className="h-3 w-24 shrink-0" fill="none" stroke="currentColor"><path d="M0 6h46m28 0h46M51 6l9-5 9 5-9 5z"/><circle cx="46" cy="6" r="1.5"/><circle cx="74" cy="6" r="1.5"/></svg>;

 return (
 <article data-design-version="2" className={cn("invitation-typography relative isolate flex w-full min-w-0 flex-col overflow-hidden p-2 shadow-paper", !dark && PAPER[draft.paper], PALETTE[template.theme], shape, frame ? draft.borderStyle === "double" ? "border-4 border-double" : "border" : "", className)}>
  <div className={cn("relative flex min-w-0 flex-1 flex-col justify-center", shape, frame && "border", compact ? "min-h-[17rem] gap-2 px-3 py-4" : "min-h-[31rem] gap-4 px-6 py-7 sm:px-9 sm:py-10", ALIGN[draft.align])}>
   {variant !== 2 && art}
   <p className={cn("max-w-full whitespace-pre-wrap break-words font-devanagari-serif leading-relaxed tracking-wide", compact ? "text-xs" : "text-sm")}>{draft.heading}</p>
   {variant === 1 && divider}
   <NameTag className={cn("max-w-full whitespace-pre-wrap break-words text-balance leading-[1.12]", draft.font === "sans" ? "font-title" : "font-headline", titleSize)}>{draft.names}</NameTag>
   {variant === 2 && art}
   {variant !== 1 && divider}
   {draft.message && <p className={cn("max-w-full whitespace-pre-wrap break-words text-pretty font-body leading-relaxed", compact ? "text-xs" : "text-sm")}>{draft.message}</p>}
   <p className={cn("max-w-full whitespace-pre-wrap break-words font-title font-semibold leading-snug", compact ? "text-xs" : "text-base")}>{draft.dateTime}</p>
   <p className={cn("max-w-full whitespace-pre-wrap break-words font-body leading-relaxed", compact ? "text-xs" : "text-sm")}>{draft.venue}</p>
   {draft.rsvp && !compact && <p className="max-w-full whitespace-pre-wrap break-words font-label text-xs">RSVP: {draft.rsvp}</p>}
   <svg aria-hidden="true" viewBox="0 0 100 20" className="mt-1 h-5 w-20 shrink-0" fill="none" stroke="currentColor"><path d="M10 17Q28 1 50 17Q72 1 90 17M30 17Q40 0 50 17Q60 0 70 17M50 17V3"/><circle cx="50" cy="3" r="2"/></svg>
  </div>
 </article>
 );
}
