import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { TEMPLATES, type EventId } from "@/lib/data";

export type InvitationDraft = {
  event: EventId;
  templateId: string;
  heading: string;
  names: string;
  message: string;
  dateTime: string;
  venue: string;
  rsvp: string;
  font: "serif" | "sans";
  align: "left" | "center" | "right";
  paper: "ivory" | "blush" | "sage" | "gold";
};

export type SavedInvitation = {
  id: string;
  draft: InvitationDraft;
  updatedAt: string;
};

type DraftState = {
  draft: InvitationDraft;
  savedDrafts: SavedInvitation[];
  update: (patch: Partial<InvitationDraft>) => void;
  reset: (patch?: Partial<InvitationDraft>) => void;
  saveDraft: () => string;
  loadDraft: (id: string) => void;
  removeDraft: (id: string) => void;
};

export const DEFAULT_DRAFT: InvitationDraft = {
  event: "wedding",
  templateId: "udaipur-heritage-vivah",
  heading: "॥ श्री गणेशाय नमः ॥",
  names: "Vikram & Devika",
  message:
    "Together with our families, we invite you to share in our joy and blessings.",
  dateTime: "18 Jan 2027",
  venue: "City Palace, Jaipur",
  rsvp: "+91 98200 11223",
  font: "serif",
  align: "center",
  paper: "ivory",
};

export function draftFromTemplate(templateId: string): Partial<InvitationDraft> {
  const template = TEMPLATES.find((t) => t.id === templateId);
  if (!template) return {};
  const [dateTime, ...rest] = template.details.split(" • ");
  return {
    event: template.event,
    templateId: template.id,
    heading: template.heading,
    names: template.names,
    dateTime,
    venue: rest.join(" • ") || DEFAULT_DRAFT.venue,
    paper: "ivory",
  };
}

export const useDraftStore = create<DraftState>()(
  persist(
    (set, get) => ({
      draft: DEFAULT_DRAFT,
      savedDrafts: [],
      update: (patch) => set((state) => ({ draft: { ...state.draft, ...patch } })),
      reset: (patch) => set({ draft: { ...DEFAULT_DRAFT, ...patch } }),
      saveDraft: () => {
        const draft = { ...get().draft };
        const existing = get().savedDrafts.find(
          (saved) => JSON.stringify(saved.draft) === JSON.stringify(draft),
        );
        if (existing) return existing.id;

        const id = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        const savedDraft = { id, draft, updatedAt: new Date().toISOString() };
        set((state) => ({ savedDrafts: [savedDraft, ...state.savedDrafts] }));
        return id;
      },
      loadDraft: (id) => {
        const saved = get().savedDrafts.find((item) => item.id === id);
        if (saved) set({ draft: { ...saved.draft } });
      },
      removeDraft: (id) =>
        set((state) => ({ savedDrafts: state.savedDrafts.filter((item) => item.id !== id) })),
    }),
    {
      name: "createinvite-session",
      storage: createJSONStorage(() => sessionStorage),
      skipHydration: true,
      partialize: ({ draft, savedDrafts }) => ({ draft, savedDrafts }),
    },
  ),
);
