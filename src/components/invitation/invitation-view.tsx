"use client";

import InvitationCard from "@/components/invitation-card";
import { useDraftStore } from "@/lib/draft-store";

export default function InvitationView() {
  const draft = useDraftStore((s) => s.draft);
  return <InvitationCard draft={draft} className="w-full" />;
}
