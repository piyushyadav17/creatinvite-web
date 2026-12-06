import type {InvitationDraft} from "@/lib/draft-store";
export type CalendarFunction={name:string;eventAt:string;venue:string;note?:string;index:number};
export function calendarFunctions(draft:InvitationDraft):CalendarFunction[]{
 const entries=draft.cardMode==="multi"&&draft.scheduleLayout? (draft.schedule||[]).flatMap((item,index)=>item.eventAt?[{name:item.name,eventAt:item.eventAt,venue:item.venue,note:item.note,index}]:[]):[];
 if(entries.length)return entries;
 return draft.eventAt?[{name:draft.names||"Invitation",eventAt:draft.eventAt,venue:draft.venue,index:0}]:[];
}
