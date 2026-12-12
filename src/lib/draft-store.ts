import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {designFromTemplate,isCustomTemplate,type TemplateDesign} from "@/lib/template-design";
import { TEMPLATES, type EventId, type Template } from "@/lib/data";
import {luxeSpec,type CoverOptions} from "@/lib/luxe-artwork";

export type InvitationDraft = {
  event: EventId;
  templateId: string;
  templateDesign?: TemplateDesign;
  /** Missing means the original renderer, including for saved and published invitations. */
  designVersion?: 2 | 3;
  coverOptions?: CoverOptions;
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
  scheduleLayout?: "combined" | "individual";
  schedule?: {name:string;dateTime:string;venue:string;eventAt?:string;note?:string}[];
  venue: string;
  rsvp: string;
  rsvpEnabled?: boolean;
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
  authIntent: "save" | "publish" | null;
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
  startFromTemplate: (templateId: string, template?: Template) => void;
  switchTemplate: (templateId: string, template?: Template) => void;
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
  designVersion: 3,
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

export function draftFromTemplate(templateId: string, definition?:Template): Partial<InvitationDraft> {
  const template = definition?.id===templateId?definition:TEMPLATES.find((t) => t.id === templateId);
  if (!template) return {};
  const details = template.details.split(" • ");
  const venue = details.length > 1 ? details.pop()! : "";
  const dateTime = details.join(" • ");
  return {
    event: template.event,
    templateId: template.id,
    templateDesign: isCustomTemplate(template.id)?designFromTemplate(template):undefined,
    designVersion: isCustomTemplate(template.id)?undefined:3,
    coverOptions: isCustomTemplate(template.id)?undefined:{photo:luxeSpec(template.id).photoFirst},
    heading: template.heading,
    names: template.names,
    dateTime,
    venue,
    paper: template.defaultPaper || "ivory",
  };
}

/** A fresh invitation built from a template, without another person's contact details. */
export function freshDraftFromTemplate(templateId: string,definition?:Template): InvitationDraft {
  return { ...DEFAULT_DRAFT, ...draftFromTemplate(templateId,definition), rsvp: "" };
}

/** Read-only sample used when previewing a template from the gallery. */
export function sampleDraftFromTemplate(templateId: string,definition?:Template): InvitationDraft {
  return freshDraftFromTemplate(templateId,definition);
}

const FAVORITES_STORAGE_KEY = "createinvite-browser-favorites-v1";
function readBrowserFavorites(fallback: string[]): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (raw === null) return fallback;
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === "string" && /^[a-z0-9-]{1,100}$/.test(id)))] : fallback;
  } catch { return fallback; }
}
function persistBrowserFavorites(ids: string[]) {
  try { localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(ids)); } catch { /* Session storage remains a fallback. */ }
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
      authIntent: null,
      undoStack: [],
      redoStack: [],
      undo: () => set(state => { const previous = state.undoStack.at(-1); return previous ? { draft: previous, undoStack: state.undoStack.slice(0,-1), redoStack: [state.draft,...state.redoStack].slice(0,30) } : state; }),
      redo: () => set(state => { const next = state.redoStack[0]; return next ? { draft: next, undoStack: [...state.undoStack,state.draft].slice(-30), redoStack: state.redoStack.slice(1) } : state; }),
      cloudSaved: null,
      setCloudSaved: (item) => set({cloudSaved:item,activeDraftId:item.id}),
      openCloudDraft: (item) => set({authIntent:null,undoStack:[],redoStack:[],draft:{...item.draft},activeDraftId:item.id,seededTemplateId:item.draft.templateId,cloudSaved:item}),
      draft: DEFAULT_DRAFT,
      activeDraftId: null,
      seededTemplateId: null,
      savedDrafts: [],
      favoriteTemplateIds: [],
      toggleFavorite: (templateId) => {
        if (!/^[a-z0-9-]{1,100}$/.test(templateId)) return;
        set(({ favoriteTemplateIds }) => {
          const ids = readBrowserFavorites(favoriteTemplateIds);
          const next = ids.includes(templateId) ? ids.filter(id => id !== templateId) : [...ids, templateId];
          persistBrowserFavorites(next);
          return { favoriteTemplateIds: next };
        });
      },

      update: (patch) => set((state) => ({ draft: { ...state.draft, ...patch }, undoStack:[...state.undoStack,state.draft].slice(-30),redoStack:[] })),

      startFromTemplate: (templateId,definition) => {
        if (!isTemplateId(templateId)&&!(definition?.id===templateId&&isCustomTemplate(templateId))) return;
        set({
          draft: freshDraftFromTemplate(templateId,definition),
          undoStack: [], redoStack: [],
          activeDraftId: null,
          authIntent: null,
          cloudSaved: null,
          seededTemplateId: templateId,
        });
      },

      // Changes the look only. Text the person typed, their font, alignment and
      // paper choice are kept; sample text is swapped only while it is untouched.
      switchTemplate: (templateId,definition) => {
        if (!isTemplateId(templateId)&&!(definition?.id===templateId&&isCustomTemplate(templateId))) return;
        set((state) => {
          const previous = draftFromTemplate(state.draft.templateId);
          const next = draftFromTemplate(templateId,definition);
          const patch: Partial<InvitationDraft> = { templateId, templateDesign:next.templateDesign, designVersion:next.designVersion, coverOptions:next.designVersion===3?(state.draft.coverOptions??next.coverOptions):undefined, event: next.event, ...(next.event!==state.draft.event?{eventDetails:undefined}:{}) };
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
          authIntent: null,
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
      partialize: ({ draft, savedDrafts, activeDraftId, seededTemplateId, favoriteTemplateIds, authIntent }) => ({
        draft,
        savedDrafts,
        activeDraftId,
        seededTemplateId,
        favoriteTemplateIds,
        authIntent,
      }),
      onRehydrateStorage: () => () => {
        const favorites = readBrowserFavorites(useDraftStore.getState().favoriteTemplateIds);
        persistBrowserFavorites(favorites);
        useDraftStore.setState({ hydrated: true, favoriteTemplateIds: favorites });
      },
    },
  ),
);
