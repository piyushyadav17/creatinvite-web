"use client";

import Link from "next/link";
import {useRouter} from "next/navigation";
import {useConfirmation} from "@/components/confirmation-provider";
import {hasWorkingChanges} from "@/lib/confirm-new-design";
import {trackPublicFunnel} from "@/lib/customer-funnel";
import {priceLabel} from "@/lib/catalog-meta";
import { Heart } from "lucide-react";
import InvitationCard from "@/components/invitation-card";
import { DEFAULT_DRAFT, draftFromTemplate, useDraftStore } from "@/lib/draft-store";
import type { Template } from "@/lib/data";
import { templateVisualFamily } from "@/lib/template-curation";
import { cn } from "@/lib/utils";

export default function TemplateCard({ template, favorite, onFavorite, favoriteBusy=false,onPreview }: { template: Template; favorite?: boolean; onFavorite?: (id:string)=>void; favoriteBusy?:boolean;onPreview?:()=>void }) {
  const confirm=useConfirmation();const router=useRouter();
  const localFavorite = useDraftStore((state) => state.favoriteTemplateIds.includes(template.id));
  const selected = favorite ?? localFavorite;
  const toggleFavorite = useDraftStore((state) => state.toggleFavorite);
  const startFromTemplate = useDraftStore((s) => s.startFromTemplate);
  const draft = {
    ...DEFAULT_DRAFT,
    ...draftFromTemplate(template.id,template),
    message: "",
    rsvp: "",
  };

  return (
    <article data-template-family={templateVisualFamily(template)} data-template-id={template.id} className="group flex h-full min-w-0 flex-col gap-3 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-3 shadow-paper transition-shadow duration-200 motion-safe:hover:-translate-y-1 hover:shadow-paper-lift sm:p-gutter-md">
      <div className="relative">
        <InvitationCard draft={draft} compact className="min-h-[260px] [&>div]:justify-center" />
        <span
          className={cn(
            "absolute left-gutter-md top-gutter-md rounded-full px-3 py-1 font-label text-label-sm uppercase tracking-wider",
            template.tier === "Premium"
              ? "bg-light-tertiary-container text-light-on-tertiary-container"
              : "bg-light-secondary-container text-light-on-secondary-container",
          )}
        >
          {priceLabel({tier:template.tier,priceMinor:template.priceMinor??0,salePriceMinor:template.salePriceMinor??null})}
        </span>
        <button
          type="button"
          aria-label={`${selected ? "Remove favorite" : "Favorite"} ${template.name}`}
          aria-pressed={selected}
          disabled={favoriteBusy}
          onClick={() => onFavorite ? onFavorite(template.id) : toggleFavorite(template.id)}
          className="absolute right-gutter-md top-gutter-md flex h-11 w-11 items-center justify-center rounded-full bg-light-surface-container-lowest/90 text-light-on-surface shadow-sm transition-colors duration-150 hover:bg-light-surface-container-lowest"
        >
          <Heart className={cn("h-4 w-4", selected && "fill-light-error text-light-error")} aria-hidden="true" />
        </button>
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="font-headline text-headline-sm break-words text-light-on-surface"><Link href={"/templates/"+template.id} className="hover:underline">{template.name}</Link></h3>
        <p className="font-body text-body-sm break-words text-light-on-surface-variant">
          {template.eventLabel} • {template.styles.slice(0, 2).join(", ")}
        </p>
      </div>
      <div className="mt-auto grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Link
          href={`/preview?template=${template.id}${onPreview?"&return=gallery":""}`} onClick={()=>{onPreview?.();trackPublicFunnel("template_preview")}}
          className="flex min-h-11 flex-1 items-center justify-center rounded-full border border-light-outline px-gutter-md py-2.5 text-center font-label text-label-md text-light-on-surface transition-colors duration-150 hover:bg-light-surface-container-low"
        >
          Preview
        </Link>
        <Link
          href={`/create/details?template=${template.id}`}
          onClick={async e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();if(hasWorkingChanges()&&!await confirm({title:"Start a new invitation?",description:"Your current working design will be replaced. Saved account and device copies will stay available.",confirmLabel:"Start new design"}))return;onPreview?.();trackPublicFunnel("invitation_create");startFromTemplate(template.id,template);router.push("/create/details?template="+encodeURIComponent(template.id));}}
          className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-light-primary px-gutter-md py-2.5 text-center font-label text-label-md text-light-on-primary transition-colors duration-150 hover:bg-light-primary-container"
        >
          Use design
        </Link>
      </div>
    </article>
  );
}
