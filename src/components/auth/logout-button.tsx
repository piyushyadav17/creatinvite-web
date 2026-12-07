"use client";
import { useRef, useState } from "react";
import { useConfirmation } from "@/components/confirmation-provider";
import { toast } from "sonner";
import {clearDeviceDraft} from "@/lib/device-draft";
import { logout } from "./auth-actions";
import { useDraftStore, DEFAULT_DRAFT } from "@/lib/draft-store";

export default function LogoutButton({ redirectTo = "/" }: { redirectTo?: "/" | "/admin" }) {
  const [busy, setBusy] = useState(false);
  const confirm = useConfirmation();
  const lock = useRef(false);
  async function signOut() {
    if (lock.current) return;
    lock.current = true;
    if (!await confirm({title:"Sign out of CreateInvite?",description:"Unsaved changes and invitations saved only on this browser will be cleared. Invitations and favorites saved to your account will remain.",confirmLabel:"Sign out"})) {lock.current=false;return;}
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
    } finally { lock.current=false;setBusy(false); }
  }
  return <button type="button" onClick={() => void signOut()} disabled={busy} className="rounded-full border border-light-outline px-gutter-lg py-2.5 font-label text-label-md disabled:opacity-60">{busy ? "Signing out…" : "Sign out"}</button>;
}
