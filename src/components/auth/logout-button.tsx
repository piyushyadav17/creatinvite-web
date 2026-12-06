"use client";
import { useState } from "react";
import { toast } from "sonner";
import {clearDeviceDraft} from "@/lib/device-draft";
import { logout } from "./auth-actions";
import { useDraftStore, DEFAULT_DRAFT } from "@/lib/draft-store";

export default function LogoutButton({ redirectTo = "/" }: { redirectTo?: "/" | "/admin" }) {
  const [busy, setBusy] = useState(false);
  async function signOut() {
    if (busy) return;
    if (!window.confirm("Sign out? Unsaved changes and older browser-only drafts will be cleared. Invitations saved to your account will remain.")) return;
    setBusy(true);
    try {
      const result = await logout();
      if (result.error) { toast.error(result.error); return; }
      useDraftStore.setState({ draft: { ...DEFAULT_DRAFT }, activeDraftId: null, seededTemplateId: null, savedDrafts: [], favoriteTemplateIds: [], cloudSaved: null, undoStack: [], redoStack: [] });
      useDraftStore.persist?.clearStorage();
      clearDeviceDraft();
      window.location.assign(redirectTo);
    } catch {
      toast.error("Unable to sign out. Try again.");
    } finally { setBusy(false); }
  }
  return <button type="button" onClick={() => void signOut()} disabled={busy} className="rounded-full border border-light-outline px-gutter-lg py-2.5 font-label text-label-md disabled:opacity-60">{busy ? "Signing out…" : "Sign out"}</button>;
}
