"use client";
import FieldLimit from "@/components/field-limit";
import {eventFieldLimit} from "@/lib/invitation-limits";
import {useConfirmation} from "@/components/confirmation-provider";
import type {InvitationDraft} from "@/lib/draft-store";
import {fieldsForEvent,eventTitle,eventDetailsError} from "@/lib/event-fields";
export default function EventFields({draft,update}:{draft:InvitationDraft;update:(patch:Partial<InvitationDraft>)=>void}){
 const confirm=useConfirmation();
 const details=draft.eventDetails;
 const fields=fieldsForEvent(draft.event);
 const input="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-3 font-body text-body-md";
 const error=details?eventDetailsError(draft.event,details):null;
 return <section className="flex flex-col gap-gutter-md rounded-xl border border-light-outline-variant p-gutter-md"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-headline text-headline-md">Event details</h2><button type="button" className="font-label text-label-sm underline" onClick={async()=>{if(details&&!await confirm({title:"Remove guided details?",description:"Your main invitation text will remain. The extra event details page will be removed.",confirmLabel:"Remove details",danger:true}))return;update({eventDetails:details?undefined:{},...(details?{}:{cardMode:"multi"})});}}>{details?"Use basic form":"Add event-specific details"}</button></div>{details?<><p className="font-body text-body-sm text-light-on-surface-variant">Fill the required names and optional information to generate an additional event details page.</p><div className="grid gap-3 sm:grid-cols-2">{fields.map(field=><label key={field.key} className="flex flex-col gap-2 font-label text-label-md">{field.label}{field.required?" *":""}<input aria-label={field.label} className={input} required={field.required} inputMode={field.numeric?"numeric":"text"} maxLength={eventFieldLimit(field.key)} aria-invalid={(details[field.key]||"").length>eventFieldLimit(field.key)} pattern={field.numeric?"[0-9]{1,3}":undefined} value={details[field.key]||""} onChange={e=>{const next={...details,[field.key]:e.target.value};const title=eventTitle(draft.event,next);update({eventDetails:next,...(title?{names:title}:{})});}}/><FieldLimit value={details[field.key]||""} limit={eventFieldLimit(field.key)}/></label>)}</div>{error&&<p role="status" className="font-body text-body-sm text-light-on-surface-variant">{error}</p>}</>:<p className="font-body text-body-sm">Use the guided form for this occasion, or keep your existing invitation text.</p>}</section>;
}
