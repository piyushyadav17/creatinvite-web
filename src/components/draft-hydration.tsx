"use client";

import { useEffect } from "react";
import { useDraftStore } from "@/lib/draft-store";

export default function DraftHydration() {
  useEffect(() => {
    void useDraftStore.persist.rehydrate();
  }, []);

  return null;
}
