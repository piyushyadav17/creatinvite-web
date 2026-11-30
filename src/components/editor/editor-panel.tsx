"use client";

import Link from "next/link";
import { AlignCenter, AlignLeft, AlignRight } from "lucide-react";
import InvitationCard from "@/components/invitation-card";
import { TEMPLATES } from "@/lib/data";
import { draftFromTemplate, useDraftStore, type InvitationDraft } from "@/lib/draft-store";
import { cn } from "@/lib/utils";

function Option<T extends string>({
  value,
  current,
  label,
  onSelect,
  children,
}: {
  value: T;
  current: T;
  label: string;
  onSelect: (value: T) => void;
  children?: React.ReactNode;
}) {
  const active = value === current;
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      onClick={() => onSelect(value)}
      className={cn(
        "flex items-center justify-center gap-2 rounded-full border px-gutter-md py-2 font-label text-label-md transition-colors duration-150",
        active
          ? "border-light-primary bg-light-primary text-light-on-primary"
          : "border-light-outline-variant bg-light-surface-container-lowest hover:border-light-outline",
      )}
    >
      {children ?? label}
    </button>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-gutter-sm">
      <legend className="mb-gutter-sm font-label text-label-sm uppercase tracking-widest text-light-tertiary">
        {title}
      </legend>
      <div className="flex flex-wrap gap-gutter-sm">{children}</div>
    </fieldset>
  );
}

const PAPERS: { value: InvitationDraft["paper"]; label: string; swatch: string }[] = [
  { value: "ivory", label: "Ivory", swatch: "bg-light-surface" },
  { value: "blush", label: "Blush", swatch: "bg-blush-tint" },
  { value: "sage", label: "Sage", swatch: "bg-sage-tint" },
  { value: "gold", label: "Gold", swatch: "bg-gold-tint" },
];

export default function EditorPanel() {
  const draft = useDraftStore((s) => s.draft);
  const update = useDraftStore((s) => s.update);

  return (
    <div className="mt-section-sm grid gap-section-sm lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col gap-gutter-xl">
        <Group title="Template">
          {TEMPLATES.filter((t) => t.event === draft.event || t.id === draft.templateId).map((t) => (
            <Option
              key={t.id}
              value={t.id}
              current={draft.templateId}
              label={t.name}
              onSelect={(id) => update({ ...draftFromTemplate(id), templateId: id })}
            />
          ))}
        </Group>
        <Group title="Typography">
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
        <Group title="Paper color">
          {PAPERS.map((p) => (
            <Option key={p.value} value={p.value} current={draft.paper} label={p.label} onSelect={(paper) => update({ paper })}>
              <span className={cn("h-4 w-4 rounded-full border border-light-outline", p.swatch)} />
              {p.label}
            </Option>
          ))}
        </Group>
        <div className="flex flex-col gap-gutter-sm sm:flex-row">
          <Link
            href="/preview"
            className="inline-flex flex-1 items-center justify-center rounded-full bg-light-primary px-gutter-xl py-3 font-label text-label-lg text-light-on-primary transition-colors hover:bg-light-primary-container"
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
      <div className="lg:sticky lg:top-24 lg:self-start">
        <InvitationCard draft={draft} className="mx-auto max-w-md" />
      </div>
    </div>
  );
}
