"use client";

import Link from "next/link";
import FieldLimit from "@/components/field-limit";
import { INVITATION_LIMITS, invitationLimitIssue } from "@/lib/invitation-limits";
import DeviceDraftControls from "@/components/device-draft-controls";
import { useState } from "react";
import { toIndiaInput, fromIndiaInput, formatEvent } from "@/lib/event-time";
import DraftLoading from "@/components/draft-loading";
import InvitationBook from "@/components/invitation/invitation-book";
import EventFields from "@/components/create/event-fields";
import {eventDetailsError} from "@/lib/event-fields";
import CardDetails from "@/components/create/card-details";
import { useTemplateDraft } from "@/lib/use-template-draft";
import type {Template} from "@/lib/data";
import type { InvitationDraft } from "@/lib/draft-store";

type TextField = keyof Pick<InvitationDraft, "heading" | "names" | "message" | "dateTime" | "venue" | "rsvp">;

const FIELDS: { key: TextField; label: string; hint?: string; multiline?: boolean }[] = [
  { key: "heading", label: "Heading / blessing", hint: "e.g. ॥ शुभ विवाह ॥ or Together Forever" },
  { key: "names", label: "Names or title", hint: "Aarav & Ananya" },
  { key: "message", label: "Invitation message", multiline: true },
  { key: "dateTime", label: "Date & time (display text)" },
  { key: "venue", label: "Venue" },
  { key: "rsvp", label: "RSVP contact", hint: "+91 98765 43210" },
];

export default function DetailsForm({ templateId,definition }: { templateId?: string;definition?:Template }) {
  const { draft, update, ready } = useTemplateDraft(templateId,definition);

  const [validationError, setValidationError] = useState("");
  function validate(e: React.MouseEvent<HTMLAnchorElement>) {
    const form = e.currentTarget.closest("form");
    const error = !draft.names.trim() ? "Enter the name or title of your invitation." : (draft.eventDetails ? eventDetailsError(draft.event, draft.eventDetails) : null) || invitationLimitIssue(draft)?.message || (draft.schedule?.some(item => !item.name.trim()) ? "Enter a name for every celebration function." : null);
    if (error || (form && !form.checkValidity())) {
      e.preventDefault();
      setValidationError(error || "Please complete the required event details.");
      form?.reportValidity();
      const invalid=form?.querySelector<HTMLElement>('[aria-invalid="true"], :invalid');if(invalid){invalid.scrollIntoView({block:"center"});invalid.focus();}
    } else setValidationError("");
  }

  if (!ready) return <DraftLoading />;

  return (
    <div className="mt-section-sm grid gap-section-sm lg:grid-cols-2">
      <form
        className="flex flex-col gap-gutter-lg"
        onSubmit={(e) => e.preventDefault()}
        aria-label="Invitation details"
      >
        <EventFields draft={draft} update={update}/>
        {FIELDS.map((field) => {
          const id = `field-${field.key}`;
          const shared =
            "w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-3 font-body text-body-md placeholder:text-light-on-surface-variant/60 focus:border-champagne-gold focus:outline-none";
          return (
            <div key={field.key} className="flex flex-col gap-1.5">
              <label htmlFor={id} className="font-label text-label-md text-light-on-surface">
                {field.label}
              </label>
              {field.multiline ? (
                <textarea
                  id={id}
                  rows={3}
                  maxLength={INVITATION_LIMITS[field.key]}
                  aria-invalid={draft[field.key].length > INVITATION_LIMITS[field.key]}
                  value={draft[field.key]}
                  onChange={(e) => update({ [field.key]: e.target.value, ...(field.key==="dateTime"?{eventAt:undefined}:{}) })}
                  className={shared}
                />
              ) : (
                <input
                  id={id}
                  required={field.key === "names"}
                  maxLength={INVITATION_LIMITS[field.key]}
                  aria-invalid={draft[field.key].length > INVITATION_LIMITS[field.key]}
                  value={draft[field.key]}
                  placeholder={field.hint}
                  onChange={(e) => update({ [field.key]: e.target.value, ...(field.key==="dateTime"?{eventAt:undefined}:{}) })}
                  className={shared}
                />
              )}
              <FieldLimit value={draft[field.key]} limit={INVITATION_LIMITS[field.key]} />
            </div>
          );
        })}
        <div className="rounded-xl border border-light-outline-variant bg-gold-tint p-gutter-md flex flex-col gap-2">
          <label htmlFor="event-start" className="font-label text-label-md">Event start (India time, optional)</label>
          <input id="event-start" type="datetime-local" min="1900-01-01T00:00" max="2199-12-31T23:59" value={toIndiaInput(draft.eventAt)} onChange={e=>{const eventAt=fromIndiaInput(e.target.value);update(eventAt?{eventAt,dateTime:formatEvent(eventAt)}:{eventAt:undefined});}} className="w-full min-w-0 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-3 font-body text-body-md"/>
          <p className="font-body text-body-sm">Choose an exact date and time to enable the guest countdown and calendar. The display text above updates automatically. Editing that text clears the exact time to prevent mismatches.</p>
        </div>
        <CardDetails draft={draft} update={update}/>
        <DeviceDraftControls mode="save"/>
        {validationError && <p role="alert" className="rounded-lg border border-light-error p-3 text-light-error">{validationError}</p>}
        <div className="flex flex-col gap-gutter-sm sm:flex-row">
          <Link
            href="/editor"
            onClick={validate}
            className="inline-flex flex-1 items-center justify-center rounded-full bg-light-primary px-gutter-xl py-3 font-label text-label-lg text-light-on-primary transition-colors hover:bg-light-primary-container"
          >
            Continue to Design
          </Link>
          <Link
            href="/preview"
            onClick={validate}
            className="inline-flex flex-1 items-center justify-center rounded-full border border-light-outline px-gutter-xl py-3 font-label text-label-lg transition-colors hover:bg-light-surface-container-low"
          >
            Skip to Preview
          </Link>
        </div>
      </form>

      <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
        <InvitationBook draft={draft} className="mx-auto max-w-md" />
      </div>
    </div>
  );
}
