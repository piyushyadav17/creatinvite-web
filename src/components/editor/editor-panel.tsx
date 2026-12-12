"use client";
import { useEffect, useRef } from "react";
import { trackFunnel } from "@/lib/customer-funnel";

import Link from "next/link";
import {toast} from "sonner";
import {invitationLimitIssue} from "@/lib/invitation-limits";
import FunctionSchedule from "@/components/create/function-schedule";
import DeviceDraftControls from "@/components/device-draft-controls";
import AdvancedControls from "@/components/editor/advanced-controls";
import { AlignCenter, AlignLeft, AlignRight, Undo2, Redo2 } from "lucide-react";
import DraftLoading from "@/components/draft-loading";
import InvitationBook from "@/components/invitation/invitation-book";
import type {Template} from "@/lib/data";
import {resolveDraftTemplate} from "@/lib/template-design";
import { useDraftStore, type InvitationDraft } from "@/lib/draft-store";
import { useTemplateDraft } from "@/lib/use-template-draft";
import { cn } from "@/lib/utils";
import { curateTemplates } from "@/lib/template-curation";

function Option<T extends string>({
  value,
  current,
  label,
  onSelect,
  disabled = false,
  children,
}: {
  value: T;
  current: T;
  label: string;
  onSelect: (value: T) => void;
  disabled?: boolean;
  children?: React.ReactNode;
}) {
  const active = value === current;
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      disabled={disabled}
      onClick={() => onSelect(value)}
      className={cn(
        "flex min-h-11 items-center justify-center gap-2 rounded-full border px-gutter-md py-2 font-label text-label-md transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50",
        active
          ? "border-light-primary bg-light-primary text-light-on-primary"
          : "border-light-outline-variant bg-light-surface-container-lowest hover:border-light-outline",
      )}
    >
      {children ?? label}
    </button>
  );
}

function Group({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="flex flex-col gap-gutter-sm">
      <legend className="mb-gutter-sm font-label text-label-sm uppercase tracking-widest text-light-tertiary">
        {title}
      </legend>
      <div className="flex flex-wrap gap-gutter-sm">{children}</div>
      {hint && <p className="font-body text-body-sm text-light-on-surface-variant">{hint}</p>}
    </fieldset>
  );
}

const PAPERS: { value: InvitationDraft["paper"]; label: string; swatch: string }[] = [
  { value: "ivory", label: "Ivory", swatch: "bg-light-surface" },
  { value: "blush", label: "Blush", swatch: "bg-blush-tint" },
  { value: "sage", label: "Sage", swatch: "bg-sage-tint" },
  { value: "gold", label: "Gold", swatch: "bg-gold-tint" },
];

export default function EditorPanel({catalog}:{catalog:Template[]}) {
  const { draft, update, ready } = useTemplateDraft();
  const opened = useRef(false);
  useEffect(() => {
    if (!ready || opened.current) return;
    opened.current = true;
    trackFunnel("start_customization");
  }, [ready]);
  const switchTemplate = useDraftStore((s) => s.switchTemplate);

  const undo = useDraftStore(s => s.undo);
  const redo = useDraftStore(s => s.redo);
  const canUndo = useDraftStore(s => s.undoStack.length > 0);
  const canRedo = useDraftStore(s => s.redoStack.length > 0);

  if (!ready) return <DraftLoading />;

  const current=resolveDraftTemplate(draft);
  const matching=catalog.filter(t=>t.event===draft.event||t.id===draft.templateId);
  if(!matching.some(t=>t.id===draft.templateId))matching.unshift(current);
  const options=curateTemplates(matching,draft.templateId);
  const paperIsFixed = current.theme === "night";

  return (
    <div className="mt-section-sm grid min-w-0 gap-section-sm pb-24 lg:pb-0 lg:grid-cols-[1fr_1.1fr]">
      <div className="order-2 flex min-w-0 flex-col gap-gutter-xl lg:order-1">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Design history">
          <button type="button" disabled={!canUndo} onClick={undo} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-light-outline px-4 disabled:opacity-40"><Undo2 className="size-4" aria-hidden="true"/> Undo</button>
          <button type="button" disabled={!canRedo} onClick={redo} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-light-outline px-4 disabled:opacity-40"><Redo2 className="size-4" aria-hidden="true"/> Redo</button>
        </div>
        <div className="rounded-xl border border-light-outline-variant bg-white p-4"><p className="mb-3 font-headline text-headline-md">Design</p><Group title="Template" hint="Switching templates keeps the text you have written.">
          {options.map((t) => (
            <Option
              key={t.id}
              value={t.id}
              current={draft.templateId}
              label={t.name}
              onSelect={id=>switchTemplate(id,t)}
            />
          ))}
        </Group>
        </div><div className="rounded-xl border border-light-outline-variant bg-white p-4"><p className="mb-3 font-headline text-headline-md">Text styling</p><Group title="Typography">
          <Option value="serif" current={draft.font} label="Serif" onSelect={(font) => update({ font })} />
          <Option value="sans" current={draft.font} label="Sans" onSelect={(font) => update({ font })} />
        </Group>
        <Group title="Alignment">
          <Option value="left" current={draft.align} label="Align left" onSelect={(align) => update({ align })}>
            <AlignLeft className="h-4 w-4" /> Left
          </Option>
          <Option value="center" current={draft.align} label="Align center" onSelect={(align) => update({ align })}>
            <AlignCenter className="h-4 w-4" /> Center
          </Option>
          <Option value="right" current={draft.align} label="Align right" onSelect={(align) => update({ align })}>
            <AlignRight className="h-4 w-4" /> Right
          </Option>
        </Group>
        </div>{draft.designVersion!==3&&<div className="rounded-xl border border-light-outline-variant bg-white p-4"><p className="mb-3 font-headline text-headline-md">Colors</p><Group
          title="Paper color"
          hint={paperIsFixed ? "This template uses a fixed deep-night paper. Pick another template to change it." : undefined}
        >
          {PAPERS.map((p) => (
            <Option
              key={p.value}
              value={p.value}
              current={draft.paper}
              label={p.label}
              disabled={paperIsFixed}
              onSelect={(paper) => update({ paper })}
            >
              <span className={cn("h-4 w-4 rounded-full border border-light-outline", p.swatch)} />
              {p.label}
            </Option>
          ))}
        </Group>
        </div>}<details className="rounded-xl border border-light-outline-variant p-3" open={draft.designVersion===3?true:undefined}><summary className="min-h-11 cursor-pointer font-label text-label-lg">More design options & photos</summary><AdvancedControls draft={draft} update={update}/></details>
        <FunctionSchedule draft={draft} update={update}/>
        <DeviceDraftControls mode="save"/>
        <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-light-outline-variant bg-light-surface px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-lg lg:static lg:border-0 lg:p-0 lg:shadow-none">
          <Link
            href="/preview"
            onClick={e=>{const issue=invitationLimitIssue(draft);const error=issue?.message||(!draft.names.trim()?"Enter the name or title of your invitation.":draft.schedule?.some(item=>!item.name.trim())?"Enter a name for every celebration function.":draft.customPages?.some(page=>!page.title.trim())?"Enter a title for every extra page.":null);if(error){e.preventDefault();toast.error(error);const invalid=document.querySelector<HTMLElement>('[aria-invalid="true"], input[required]:invalid');invalid?.focus();invalid?.scrollIntoView({block:"center"});}}}
            className="inline-flex flex-1 items-center justify-center rounded-full bg-light-primary min-h-11 px-3 py-3 text-center font-label text-label-md text-light-on-primary transition-colors hover:bg-light-primary-container"
          >
            Preview Invitation
          </Link>
          <Link
            href="/create/details"
            className="inline-flex flex-1 items-center justify-center rounded-full border border-light-outline px-gutter-xl py-3 font-label text-label-lg transition-colors hover:bg-light-surface-container-low"
          >
            Edit Details
          </Link>
        </div>
      </div>
      <div className="order-1 min-w-0 lg:order-2 lg:sticky lg:top-24 lg:self-start"><p className="mb-3 text-center font-label text-label-sm text-light-on-surface-variant">Live preview · Changes appear here</p>
        <InvitationBook draft={draft} className="mx-auto max-w-md" />
      </div>
    </div>
  );
}
