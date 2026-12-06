import {isEventId,type EventId} from "@/lib/data";

type Field = {key:string;label:string;required?:boolean;numeric?:boolean};
const couple:Field[]=[{key:"groomName",label:"Groom's name",required:true},{key:"brideName",label:"Bride's name",required:true},{key:"groomFather",label:"Groom's father"},{key:"groomMother",label:"Groom's mother"},{key:"brideFather",label:"Bride's father"},{key:"brideMother",label:"Bride's mother"}];
const EVENT_FIELDS:Partial<Record<EventId,Field[]>>={
 wedding:couple,engagement:couple,haldi:couple,mehendi:couple,sangeet:couple,reception:couple,
 birthday:[{key:"personName",label:"Birthday person's name",required:true},{key:"age",label:"Turning age",numeric:true},{key:"partyTheme",label:"Party theme"},{key:"parentNames",label:"Parents / family"}],
 anniversary:[{key:"partnerOne",label:"First partner",required:true},{key:"partnerTwo",label:"Second partner",required:true},{key:"years",label:"Anniversary year",numeric:true}],
 "baby-shower":[{key:"motherName",label:"Mother's name",required:true},{key:"partnerName",label:"Partner's name"},{key:"hostNames",label:"Hosted by"}],
 housewarming:[{key:"ownerName",label:"Homeowner / family",required:true},{key:"pujaTime",label:"Puja timing"}],
 party:[{key:"partyName",label:"Party name",required:true},{key:"partyTheme",label:"Party theme"},{key:"hostNames",label:"Hosted by"}],
 festival:[{key:"festivalName",label:"Festival / puja name",required:true},{key:"rituals",label:"Rituals"},{key:"prasadTime",label:"Prasad timing"}],
 other:[{key:"occasionName",label:"Occasion name",required:true},{key:"honoree",label:"Guest of honour"},{key:"organization",label:"Organization"},{key:"agenda",label:"Agenda"}]
};
export function fieldsForEvent(event:EventId):Field[]{return Object.prototype.hasOwnProperty.call(EVENT_FIELDS,event)?EVENT_FIELDS[event]||[]:EVENT_FIELDS.other||[];}
export const WEDDING_EVENTS:EventId[]=["wedding","engagement","haldi","mehendi","sangeet","reception"];
export const CEREMONIES=["Haldi","Mehendi","Sangeet","Ring Ceremony","Baraat","Wedding","Reception"];
export function eventDetailsError(event:string,details:Record<string,string>){
 const fields=isEventId(event)?fieldsForEvent(event):undefined;
 if(!fields)return "Unknown event.";
 for(const [key,value] of Object.entries(details)){
 const field=fields.find(f=>f.key===key);if(!field)return "Unexpected event field.";
 if(value.length>200)return field.label+" is too long.";
 if(field.numeric&&value.trim()&&(!/^\d{1,3}$/.test(value)||Number(value)>150))return field.label+" must be between 0 and 150.";
 }
 for(const field of fields)if(field.required&&!details[field.key]?.trim())return field.label+" is required.";
 return null;
}
export function eventTitle(event:EventId,d:Record<string,string>){
 const keys= WEDDING_EVENTS.includes(event)?["groomName","brideName"]:event==="anniversary"?["partnerOne","partnerTwo"]:fieldsForEvent(event).filter(f=>f.required).map(f=>f.key);
 return keys.map(k=>d[k]?.trim()).filter(Boolean).join(" & ");
}
