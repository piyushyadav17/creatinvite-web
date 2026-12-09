"use client";

import {useEffect, useId, useRef, type ReactNode} from "react";

/** Styled modal with browser-managed focus trapping, Escape and focus restoration. */
export default function ActionDialog({title,description,onClose,children}:{title:string;description:string;onClose:()=>void;children:ReactNode}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  useEffect(() => {
    const node = dialog.current;
    const previous = document.activeElement;
    node?.showModal();
    node?.querySelector<HTMLElement>("input, textarea, button")?.focus();
    return () => {
      node?.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, []);
  return <dialog ref={dialog} aria-modal="true" aria-labelledby={titleId} aria-describedby={descriptionId}
    onCancel={event => {event.preventDefault();onClose();}}
    className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-auto rounded-2xl border-0 bg-light-surface-container-lowest p-gutter-lg text-light-on-surface shadow-paper backdrop:bg-black/40">
    <div className="mb-gutter-md flex items-center justify-between gap-3">
      <h2 id={titleId} className="font-headline text-headline-md">{title}</h2>
      <button type="button" onClick={onClose} aria-label="Close dialog" className="flex size-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-2">✕</button>
    </div>
    <p id={descriptionId} className="mb-gutter-md font-body text-body-sm">{description}</p>
    {children}
  </dialog>;
}
