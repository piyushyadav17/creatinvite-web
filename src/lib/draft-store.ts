import { create } from "zustand";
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

type DraftState = {
  draft: InvitationDraft;
  update: (patch: Partial<InvitationDraft>) => void;
  reset: (patch?: Partial<InvitationDraft>) => void;
};

export const DEFAULT_DRAFT: InvitationDraft = {
  event: "wedding",
  templateId: "udaipur-heritage-vivah",
  heading: "॥ शुभ विवाह ॥",
  names: "Aarav & Ananya",
  message:
    "Together with our families, we invite you to share in our joy and blessings.",
  dateTime: "Saturday, 14 Dec 2026 • 7:00 PM",
  venue: "Taj Lake Palace, Udaipur",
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

export const useDraftStore = create<DraftState>((set) => ({
  draft: DEFAULT_DRAFT,
  update: (patch) => set((state) => ({ draft: { ...state.draft, ...patch } })),
  reset: (patch) => set({ draft: { ...DEFAULT_DRAFT, ...patch } }),
}));
