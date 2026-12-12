"use client";

import {useRef, useState} from "react";
import {toast} from "sonner";
import ActionDialog from "@/components/ui/action-dialog";

export default function CopyTextButton({text,label="Copy message",success="Message copied.",className,onCopied}:{onCopied?:()=>void;text:string;label?:string;success?:string;className:string}) {
  const [manual,setManual] = useState(false);
  const lock = useRef(false);
  async function copy() {
    if (lock.current) return;
    lock.current = true;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(text);
      onCopied?.();
      toast.success(success);
    } catch {
      setManual(true);
    } finally {
      lock.current = false;
    }
  }
  return <>
    <button type="button" onClick={() => void copy()} className={className}>{label}</button>
    {manual && <ActionDialog title="Copy manually" description="Automatic copying is unavailable. Select the text below, then use Copy in your device menu or press Ctrl+C (Command+C on Mac)." onClose={() => setManual(false)}>
      <textarea aria-label={label === "Copy link" ? "Invitation link to copy" : "Invitation message to copy"} readOnly value={text} rows={8} onFocus={event => event.currentTarget.select()} className="block w-full select-text rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-3 font-body text-body-sm" />
    </ActionDialog>}
  </>;
}
