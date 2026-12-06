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
  eventAt?: string;
  eventDetails?: Record<string,string>;
  photos?: string[];
  titleSize?: "small" | "medium" | "large";
  borderStyle?: "classic" | "minimal" | "double";
  customPages?: {title:string;body:string;paper:"ivory"|"blush"|"sage"|"gold"}[];
  cardMode?: "single" | "multi";
  hosts?: string;
  familyDetails?: string;
  dressCode?: string;
  specialNote?: string;
  contactName?: string;
  schedule?: {name:string;dateTime:string;venue:string}[];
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
  status?: "draft" | "published";
  slug?: string;
};

type TemplateContentKey = "heading" | "names" | "dateTime" | "venue";
const TEMPLATE_CONTENT_KEYS: TemplateContentKey[] = ["heading", "names", "dateTime", "venue"];

type DraftState = {
  /** True once sessionStorage has been read; UI should wait for it before rendering draft data. */
  hydrated: boolean;
  /** The working copy that the details form, editor and preview all share. */
  draft: InvitationDraft;
  /** Id of the saved entry the working copy was loaded from or last saved to. */
  activeDraftId: string | null;
  /** Template last applied via a URL or an explicit "Customize" action. */
  seededTemplateId: string | null;
  savedDrafts: SavedInvitation[];
  favoriteTemplateIds: string[];
  toggleFavorite: (templateId: string) => void;
  undoStack: InvitationDraft[];
  redoStack: InvitationDraft[];
  undo: () => void;
  redo: () => void;
  update: (patch: Partial<InvitationDraft>) => void;
  startFromTemplate: (templateId: string) => void;
  switchTemplate: (templateId: string) => void;
  cloudSaved: SavedInvitation | null;
  setCloudSaved: (item: SavedInvitation) => void;
  openCloudDraft: (item: SavedInvitation) => void;
  saveDraft: () => { id: string; created: boolean };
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
  rsvp: "",
  font: "serif",
  align: "center",
  paper: "ivory",
};

export function isTemplateId(templateId: string | null | undefined): templateId is string {
  return Boolean(templateId) && TEMPLATES.some((t) => t.id === templateId);
}

export function draftFromTemplate(templateId: string): Partial<InvitationDraft> {
  const template = TEMPLATES.find((t) => t.id === templateId);
  if (!template) return {};
  const details = template.details.split(" • ");
  const venue = details.length > 1 ? details.pop()! : "";
  const dateTime = details.join(" • ");
  return {
    event: template.event,
    templateId: template.id,
    heading: template.heading,
    names: template.names,
    dateTime,
    venue,
    paper: template.defaultPaper || "ivory",
  };
}

/** A fresh invitation built from a template, without another person's contact details. */
export function freshDraftFromTemplate(templateId: string): InvitationDraft {
  return { ...DEFAULT_DRAFT, ...draftFromTemplate(templateId), rsvp: "" };
}

/** Read-only sample used when previewing a template from the gallery. */
export function sampleDraftFromTemplate(templateId: string): InvitationDraft {
  return freshDraftFromTemplate(templateId);
}

function createId() {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
}

export const useDraftStore = create<DraftState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      undoStack: [],
      redoStack: [],
      undo: () => set(state => { const previous = state.undoStack.at(-1); return previous ? { draft: previous, undoStack: state.undoStack.slice(0,-1), redoStack: [state.draft,...state.redoStack].slice(0,30) } : state; }),
      redo: () => set(state => { const next = state.redoStack[0]; return next ? { draft: next, undoStack: [...state.undoStack,state.draft].slice(-30), redoStack: state.redoStack.slice(1) } : state; }),
      cloudSaved: null,
      setCloudSaved: (item) => set({cloudSaved:item,activeDraftId:item.id}),
      openCloudDraft: (item) => set({undoStack:[],redoStack:[],draft:{...item.draft},activeDraftId:item.id,seededTemplateId:item.draft.templateId,cloudSaved:item}),
      draft: DEFAULT_DRAFT,
      activeDraftId: null,
      seededTemplateId: null,
      savedDrafts: [],
      favoriteTemplateIds: [],
      toggleFavorite: (templateId) => {
        if (!isTemplateId(templateId)) return;
        set(({ favoriteTemplateIds }) => ({
          favoriteTemplateIds: favoriteTemplateIds.includes(templateId)
            ? favoriteTemplateIds.filter((id) => id !== templateId)
            : [...favoriteTemplateIds, templateId],
        }));
      },

      update: (patch) => set((state) => ({ draft: { ...state.draft, ...patch }, undoStack:[...state.undoStack,state.draft].slice(-30),redoStack:[] })),

      startFromTemplate: (templateId) => {
        if (!isTemplateId(templateId)) return;
        set({
          draft: freshDraftFromTemplate(templateId),
          undoStack: [], redoStack: [],
          activeDraftId: null,
          cloudSaved: null,
          seededTemplateId: templateId,
        });
      },

      // Changes the look only. Text the person typed, their font, alignment and
      // paper choice are kept; sample text is swapped only while it is untouched.
      switchTemplate: (templateId) => {
        if (!isTemplateId(templateId)) return;
        set((state) => {
          const previous = draftFromTemplate(state.draft.templateId);
          const next = draftFromTemplate(templateId);
          const patch: Partial<InvitationDraft> = { templateId, event: next.event, ...(next.event!==state.draft.event?{eventDetails:undefined}:{}) };
          for (const key of TEMPLATE_CONTENT_KEYS) {
            if (state.draft[key] === previous[key] && next[key] !== undefined && !(key === "dateTime" && state.draft.eventAt)) {
              patch[key] = next[key];
            }
          }
          return { draft: { ...state.draft, ...patch }, undoStack:[...state.undoStack,state.draft].slice(-30),redoStack:[] };
        });
      },

      // Saving updates the entry this draft came from instead of adding a copy.
      saveDraft: () => {
        const { draft, activeDraftId, savedDrafts } = get();
        const snapshot = { ...draft };
        const updatedAt = new Date().toISOString();
        const existing = savedDrafts.find((saved) => saved.id === activeDraftId);

        if (existing) {
          const updated = { id: existing.id, draft: snapshot, updatedAt };
          set({
            savedDrafts: [updated, ...savedDrafts.filter((saved) => saved.id !== existing.id)],
          });
          return { id: existing.id, created: false };
        }

        const id = createId();
        set({
          savedDrafts: [{ id, draft: snapshot, updatedAt }, ...savedDrafts],
          activeDraftId: id,
        });
        return { id, created: true };
      },

      loadDraft: (id) => {
        const saved = get().savedDrafts.find((item) => item.id === id);
        if (!saved) return;
        set({
          draft: { ...saved.draft },
          undoStack: [], redoStack: [],
          activeDraftId: saved.id,
          cloudSaved: null,
          seededTemplateId: saved.draft.templateId,
        });
      },

      removeDraft: (id) =>
        set((state) => ({
          savedDrafts: state.savedDrafts.filter((item) => item.id !== id),
          activeDraftId: state.activeDraftId === id ? null : state.activeDraftId,
        })),
    }),
    {
      name: "createinvite-session",
      storage: createJSONStorage(() => sessionStorage),
      skipHydration: true,
      partialize: ({ draft, savedDrafts, activeDraftId, seededTemplateId, favoriteTemplateIds }) => ({
        draft,
        savedDrafts,
        activeDraftId,
        seededTemplateId,
        favoriteTemplateIds,
      }),
      onRehydrateStorage: () => () => {
        useDraftStore.setState({ hydrated: true });
      },
    },
  ),
);
