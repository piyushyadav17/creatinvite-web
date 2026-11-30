"use client";

import { useEffect } from "react";
import { isTemplateId, useDraftStore } from "@/lib/draft-store";

/**
 * Shared access to the working draft.
 *
 * `templateId` (from `?template=`) seeds a fresh draft once per template, so a
 * refresh or back-navigation keeps edits. Unknown ids are ignored. `ready` is
 * false until sessionStorage has been read and any pending seed has applied.
 */
export function useTemplateDraft(templateId?: string) {
  const draft = useDraftStore((s) => s.draft);
  const update = useDraftStore((s) => s.update);
  const hydrated = useDraftStore((s) => s.hydrated);
  const seededTemplateId = useDraftStore((s) => s.seededTemplateId);
  const startFromTemplate = useDraftStore((s) => s.startFromTemplate);

  const pendingSeed = isTemplateId(templateId) && templateId !== seededTemplateId ? templateId : null;

  useEffect(() => {
    if (hydrated && pendingSeed) startFromTemplate(pendingSeed);
  }, [hydrated, pendingSeed, startFromTemplate]);

  return { draft, update, ready: hydrated && !pendingSeed };
}
