"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useDraftStore } from "@/lib/draft-store";
import DraftLoading from "@/components/draft-loading";
import InvitationCard from "@/components/invitation-card";

export default function DraftList() {
  const drafts = useDraftStore((state) => state.savedDrafts);
  const loadDraft = useDraftStore((state) => state.loadDraft);
  const removeDraft = useDraftStore((state) => state.removeDraft);
  const hydrated = useDraftStore((state) => state.hydrated);

  if (!hydrated) return <DraftLoading />;

  if (drafts.length === 0) {
    return (
      <section className="mt-section-sm flex flex-col items-center gap-gutter-md rounded-2xl border border-dashed border-light-outline-variant bg-light-surface-container-lowest px-gutter-lg py-section-sm text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-gold-tint text-light-tertiary" aria-hidden="true">
          <Sparkles className="size-7" />
        </div>
        <h2 className="font-headline text-headline-md">Your invitation list is ready</h2>
        <p className="max-w-lg font-body text-body-md leading-relaxed text-light-on-surface-variant">
          Start with a template, then save a draft here. Drafts stay in this browser tab until it closes.
        </p>
        <Link href="/create" className="inline-flex items-center justify-center rounded-full bg-light-primary px-gutter-xl py-3 font-label text-label-lg text-light-on-primary transition-colors hover:bg-light-primary-container">
          Create an invitation
        </Link>
      </section>
    );
  }

  return (
    <div className="mt-section-sm grid gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
      {drafts.map(({ id, draft, updatedAt }) => (
        <article key={id} className="flex flex-col gap-gutter-md rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-paper">
          <InvitationCard draft={draft} compact className="mx-auto w-full max-w-xs" />
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-sm">{draft.names || "Untitled invitation"}</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Updated {new Date(updatedAt).toLocaleString()}
            </p>
          </div>
          <div className="flex gap-gutter-sm">
            <Link
              href="/editor"
              onClick={() => loadDraft(id)}
              className="flex-1 rounded-full bg-light-primary px-gutter-md py-2.5 text-center font-label text-label-md text-light-on-primary transition-colors hover:bg-light-primary-container"
            >
              Continue editing
            </Link>
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Remove this saved invitation? This cannot be undone.")) {
                  removeDraft(id);
                }
              }}
              className="rounded-full border border-light-outline px-gutter-md py-2.5 font-label text-label-md text-light-on-surface transition-colors hover:bg-light-surface-container-low"
            >
              Remove
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
