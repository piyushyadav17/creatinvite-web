"use client";

import InvitationCard from "@/components/invitation-card";
import { useDraftStore } from "@/lib/draft-store";

export default function InvitationView() {
  const draft = useDraftStore((s) => s.draft);
  const hydrated = useDraftStore((s) => s.hydrated);
  if (!hydrated) {
    return (
      <div
        role="status"
        aria-busy="true"
        className="aspect-[4/5] w-full animate-pulse rounded-xl bg-light-surface-container-low"
      >
        <span className="sr-only">Loading invitation…</span>
      </div>
    );
  }
  return <InvitationCard draft={draft} className="w-full" />;
}
