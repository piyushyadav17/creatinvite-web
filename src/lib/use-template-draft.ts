"use client";

import { useEffect, useState } from "react";
import { draftFromTemplate, useDraftStore } from "@/lib/draft-store";

export function useTemplateDraft(templateId?: string) {
  const draft = useDraftStore((s) => s.draft);
  const update = useDraftStore((s) => s.update);
  const reset = useDraftStore((s) => s.reset);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.resolve(useDraftStore.persist.rehydrate()).then(() => {
      if (active) setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (hydrated && templateId && templateId !== useDraftStore.getState().draft.templateId) {
      reset(draftFromTemplate(templateId));
    }
  }, [hydrated, templateId, reset]);

  return { draft, update };
}
