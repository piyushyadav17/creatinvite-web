"use client";

import { useEffect } from "react";
import { useDraftStore } from "@/lib/draft-store";

export default function DraftHydration() {
  useEffect(() => {
    async function hydrate() {
      try {
        await useDraftStore.persist?.rehydrate();
      } catch (error) {
        console.warn("Invitation session could not be restored.", error);
      } finally {
        if (!useDraftStore.getState().hydrated) {
          useDraftStore.setState({ hydrated: true });
        }
      }
    }

    void hydrate();
  }, []);

  return null;
}
