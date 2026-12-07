"use client";
import FieldLimit from "@/components/field-limit";
import {INVITATION_LIMITS} from "@/lib/invitation-limits";
import FunctionSchedule from "@/components/create/function-schedule";
import {WEDDING_EVENTS} from "@/lib/event-fields";
import type {InvitationDraft} from "@/lib/draft-store";
export default function CardDetails({draft,update}:{draft:InvitationDraft;update:(patch:Partial<InvitationDraft>)=>void}){
 const input="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-3 font-body text-body-md";
 const wedding=WEDDING_EVENTS.includes(draft.event);
 return <><section className="rounded-xl border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md"><h2 className="font-headline text-headline-md">Invitation pages</h2><div className="flex gap-2">{(["single","multi"] as const).map(mode=><button key={mode} type="button" aria-pressed={(draft.cardMode||"single")===mode} onClick={()=>update({cardMode:mode})} className={"rounded-full border px-4 py-2 "+((draft.cardMode||"single")===mode?"bg-light-primary text-light-on-primary":"border-light-outline")}>{mode==="single"?"Single card":"Multi-page card"}</button>)}</div>
 {draft.cardMode!=="multi"&&!!draft.schedule?.length&&<p role="status" className="text-sm text-light-on-surface-variant">Your saved functions are hidden in single-card mode. Choose multi-page card to show them again.</p>}
 <div className="rounded-lg border border-light-outline-variant p-3"><label className="flex items-start gap-3"><input className="mt-1 size-5" type="checkbox" checked={draft.rsvpEnabled!==false} onChange={e=>update({rsvpEnabled:e.target.checked})}/><span><strong className="block font-label text-label-md">Collect guest RSVP responses</strong><span className="mt-1 block text-sm text-light-on-surface-variant">Guests with a personal RSVP link can respond after you publish. Turn off to stop new responses; previous responses remain.</span></span></label></div>
 {draft.cardMode==="multi"&&<><p className="font-body text-body-sm">Add the details you want guests to see. Empty sections are omitted.</p>
 {([["hosts",wedding?"Hosted by / parents":"Hosted by"],["familyDetails",wedding?"Bride & groom family details":"About the celebration"],["dressCode","Dress code"],["specialNote","Special message / guest instructions"],["contactName","RSVP contact name"]] as const).map(([key,label])=><label key={key} className="flex flex-col gap-2 font-label text-label-md">{label}<textarea aria-label={label} rows={2} className={input} maxLength={INVITATION_LIMITS[key]} aria-invalid={(draft[key]||"").length>INVITATION_LIMITS[key]} value={draft[key]||""} onChange={e=>update({[key]:e.target.value})}/><FieldLimit value={draft[key]||""} limit={INVITATION_LIMITS[key]}/></label>)}
 </>}
 </section><FunctionSchedule draft={draft} update={update}/></>;
}
