"use client";

import FieldLimit from "@/components/field-limit";
import {SCHEDULE_LIMITS} from "@/lib/invitation-limits";
import {useId} from "react";
import {ArrowDown,ArrowUp,CalendarDays,Copy,Plus,Trash2} from "lucide-react";
import {useConfirmation} from "@/components/confirmation-provider";
import {CEREMONIES,WEDDING_EVENTS} from "@/lib/event-fields";
import {formatEvent,fromIndiaInput,toIndiaInput} from "@/lib/event-time";
import type {InvitationDraft} from "@/lib/draft-store";

type Entry=NonNullable<InvitationDraft["schedule"]>[number];
const MAX=10;
const input="w-full min-w-0 rounded-lg border border-light-outline-variant bg-white px-3 py-3 font-body text-body-md";
const button="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-light-outline px-3 py-2 text-sm disabled:opacity-40";

export default function FunctionSchedule({draft,update}:{draft:InvitationDraft;update:(patch:Partial<InvitationDraft>)=>void}){
 const confirm=useConfirmation();
 const fieldId=useId();
 const entries=draft.schedule||[];
 const enabled=draft.cardMode==="multi";
 const wedding=WEDDING_EVENTS.includes(draft.event);
 const layout=draft.scheduleLayout||(draft.eventDetails?"individual":"combined");
 const write=(schedule:Entry[])=>update({cardMode:"multi",scheduleLayout:layout,schedule});
 function add(name:string){
  if(entries.length>=MAX)return;
  write([...entries,{name,dateTime:"",venue:draft.venue.slice(0,SCHEDULE_LIMITS.venue)}]);
 }
 function edit(i:number,patch:Partial<Entry>){write(entries.map((entry,j)=>i===j?{...entry,...patch}:entry));}
 function move(i:number,delta:number){const j=i+delta;if(j<0||j>=entries.length)return;const next=[...entries];[next[i],next[j]]=[next[j],next[i]];write(next);}
 async function remove(i:number){if(await confirm({title:"Remove this function?",description:"This removes the function from your working invitation. You can undo the change in the editor.",confirmLabel:"Remove function",danger:true}))write(entries.filter((_,j)=>j!==i));}
 return <section aria-label="Celebration functions" className="flex min-w-0 flex-col gap-4 rounded-2xl border border-champagne-gold/50 bg-light-surface-container-lowest p-4">
 <div className="flex items-start gap-3"><CalendarDays className="mt-1 size-5 shrink-0 text-light-tertiary" aria-hidden="true"/><div className="min-w-0"><h2 className="font-headline text-headline-md">Multiple functions, one invitation</h2><p className="mt-1 text-sm text-light-on-surface-variant">Add Haldi, Mehendi, Sangeet or any celebration. Use the same design, even when functions share a date or venue.</p></div></div>
 {!enabled?<button type="button" className={button+" self-start"} onClick={()=>update({cardMode:"multi",scheduleLayout:layout})}> <Plus className="size-4" aria-hidden="true"/> Add multiple functions</button>:<>
 <div role="group" aria-label="Function page layout" className="flex flex-wrap gap-2">{(["combined","individual"] as const).map(value=><button key={value} type="button" aria-pressed={layout===value} onClick={()=>update({scheduleLayout:value})} className={button+(layout===value?" bg-light-primary text-light-on-primary":"")}>{value==="combined"?"One schedule page":"Separate function pages"}</button>)}</div>
 <p className="text-sm text-light-on-surface-variant">{entries.length} of {MAX} functions · Add in any order, then rearrange to match your celebration.</p>
 {wedding&&<div role="group" aria-label="Quick add wedding functions" className="flex flex-wrap gap-2">{CEREMONIES.map(name=><button key={name} type="button" disabled={entries.length>=MAX||entries.some(e=>e.name===name)} onClick={()=>add(name)} className={button}><Plus className="size-4" aria-hidden="true"/>{name}</button>)}</div>}
 {entries.map((item,i)=><fieldset key={i} className="min-w-0 space-y-3 rounded-xl border border-light-outline-variant bg-light-surface p-3">
 <legend className="px-2 font-label text-label-md">Function {i+1}</legend>
 <div className="flex flex-wrap gap-2"><button type="button" aria-label={"Move function "+(i+1)+" up"} disabled={i===0} onClick={()=>move(i,-1)} className={button}><ArrowUp className="size-4" aria-hidden="true"/></button><button type="button" aria-label={"Move function "+(i+1)+" down"} disabled={i===entries.length-1} onClick={()=>move(i,1)} className={button}><ArrowDown className="size-4" aria-hidden="true"/></button><button type="button" aria-label={"Duplicate function "+(i+1)} disabled={entries.length>=MAX} onClick={()=>write([...entries.slice(0,i+1),{...item},...entries.slice(i+1)])} className={button}><Copy className="size-4" aria-hidden="true"/> Duplicate</button><button type="button" aria-label={"Remove function "+(i+1)} onClick={()=>void remove(i)} className={button+" text-light-error"}><Trash2 className="size-4" aria-hidden="true"/></button></div>
 <label className="block text-sm font-medium">Function name<input aria-label="Function name" required pattern={".*\\S.*"} maxLength={SCHEDULE_LIMITS.name} aria-invalid={item.name.length>SCHEDULE_LIMITS.name} className={input+" mt-1"} value={item.name} onChange={e=>edit(i,{name:e.target.value})} placeholder="e.g. Mehendi / मेहंदी"/><FieldLimit value={item.name} limit={SCHEDULE_LIMITS.name}/></label>
 <label className="block text-sm font-medium">Exact date &amp; time (IST, optional)<input type="datetime-local" min="1900-01-01T00:00" max="2199-12-31T23:59" className={input+" mt-1"} value={toIndiaInput(item.eventAt)} onChange={e=>{const eventAt=fromIndiaInput(e.target.value);edit(i,eventAt?{eventAt,dateTime:formatEvent(eventAt)}:{eventAt:undefined});}}/></label>
 <label className="block text-sm font-medium">Date &amp; time (display text)<input aria-label="Date & time (display text)" maxLength={SCHEDULE_LIMITS.dateTime} aria-invalid={item.dateTime.length>SCHEDULE_LIMITS.dateTime} className={input+" mt-1"} value={item.dateTime} onChange={e=>edit(i,{dateTime:e.target.value,eventAt:undefined})} placeholder="e.g. 14 February · 10 AM"/><FieldLimit value={item.dateTime} limit={SCHEDULE_LIMITS.dateTime}/></label>
 <div className="flex flex-wrap gap-2">{draft.eventAt&&<button type="button" className={button} onClick={()=>edit(i,{eventAt:draft.eventAt,dateTime:formatEvent(draft.eventAt!)})}>Use main event time</button>}{i>0&&entries[i-1].eventAt&&<button type="button" className={button} onClick={()=>{const eventAt=entries[i-1].eventAt!;edit(i,{eventAt,dateTime:formatEvent(eventAt)});}}>Copy previous time</button>}</div>
 <div><label htmlFor={fieldId+"-venue-"+i} className="block text-sm font-medium">Venue / address</label><textarea id={fieldId+"-venue-"+i} rows={2} maxLength={SCHEDULE_LIMITS.venue} aria-invalid={item.venue.length>SCHEDULE_LIMITS.venue} className={input+" mt-1"} value={item.venue} onChange={e=>edit(i,{venue:e.target.value})}/><FieldLimit value={item.venue} limit={SCHEDULE_LIMITS.venue}/></div>
 {draft.venue&&<button type="button" className={button} onClick={()=>edit(i,{venue:draft.venue.slice(0,SCHEDULE_LIMITS.venue)})}>Use main venue</button>}
 <div><label htmlFor={fieldId+"-note-"+i} className="block text-sm font-medium">Dress code / special note</label><textarea id={fieldId+"-note-"+i} rows={2} maxLength={SCHEDULE_LIMITS.note} aria-invalid={(item.note||"").length>SCHEDULE_LIMITS.note} className={input+" mt-1"} value={item.note||""} onChange={e=>edit(i,{note:e.target.value})} placeholder="e.g. Wear yellow"/><FieldLimit value={item.note||""} limit={SCHEDULE_LIMITS.note}/></div>
 </fieldset>)}
 <button type="button" disabled={entries.length>=MAX} onClick={()=>add(wedding?"Wedding function":"Celebration")} className={button+" self-start"}><Plus className="size-4" aria-hidden="true"/> Add custom function</button>
 <p className="text-sm text-light-on-surface-variant">Exact times enable the guest calendar and countdown. RSVP remains for the whole invitation, not each function.</p>
 </>}
 </section>;
}
