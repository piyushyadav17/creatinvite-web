"use client";

import { useEffect } from "react";
import { draftFromTemplate, useDraftStore } from "@/lib/draft-store";

export function useTemplateDraft(templateId?: string) {
  const draft = useDraftStore((s) => s.draft);
  const update = useDraftStore((s) => s.update);
  const reset = useDraftStore((s) => s.reset);

  useEffect(() => {
    if (templateId && templateId !== useDraftStore.getState().draft.templateId) {
      reset(draftFromTemplate(templateId));
    }
  }, [templateId, reset]);

  return { draft, update };
}
