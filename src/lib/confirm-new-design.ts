import {useDraftStore} from "@/lib/draft-store";
export function hasWorkingChanges(){const state=useDraftStore.getState();return state.undoStack.length>0||Boolean(state.activeDraftId)||Boolean(state.seededTemplateId)}
