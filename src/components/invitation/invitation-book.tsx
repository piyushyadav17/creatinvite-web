import Image from "next/image";
import {formatEvent} from "@/lib/event-time";
import {fieldsForEvent} from "@/lib/event-fields";
import type {InvitationDraft} from "@/lib/draft-store";
import InvitationCard from "@/components/invitation-card";
import {resolveDraftTemplate} from "@/lib/template-design";
import {THEME_STYLES} from "@/lib/data";
export default function InvitationBook({draft,className}:{draft:InvitationDraft;className?:string}){
 const template=resolveDraftTemplate(draft);
 const theme=THEME_STYLES[template.theme];
 const pages:{title:string;body?:string;events?:NonNullable<InvitationDraft["schedule"]>}[]=[];
 if(draft.eventDetails){const body=fieldsForEvent(draft.event).map(f=>draft.eventDetails?.[f.key]?.trim()?f.label+": "+draft.eventDetails[f.key]:"").filter(Boolean).join("\n");if(body)pages.push({title:"Celebration details",body});}
 if(draft.cardMode==="multi"){
 const family=[draft.hosts,draft.familyDetails].filter(v=>v?.trim()).join("\n\n");if(family)pages.push({title:"Our hosts & family",body:family});
 if(draft.schedule?.length){if(draft.scheduleLayout==="individual"||(!draft.scheduleLayout&&draft.eventDetails)){for(const event of draft.schedule)pages.push({title:event.name,body:[event.eventAt?formatEvent(event.eventAt):event.dateTime,event.venue,event.note].filter(Boolean).join("\n\n")});}else pages.push({title:"Celebration schedule",events:draft.schedule});}
 if(draft.venue.trim())pages.push({title:"Venue & directions",body:draft.venue});
 const note=[draft.dressCode?.trim()?"Dress code: "+draft.dressCode:"",draft.specialNote].filter(v=>v?.trim()).join("\n\n");if(note)pages.push({title:"A special note",body:note});
 const contact=[draft.contactName,draft.rsvp].filter(v=>v?.trim()).join("\n");if(contact)pages.push({title:"RSVP & contact",body:contact});
 }
 return <div className={"flex w-full flex-col gap-gutter-md "+(className||"")}><div data-card-page><InvitationCard draft={draft}/></div>{pages.map((page,i)=><article data-card-page key={i} className={"rounded-xl border-2 p-3 shadow-paper "+theme.frame+" "+(template.theme==="night"?theme.paper:draft.paper==="blush"?"bg-blush-tint":draft.paper==="sage"?"bg-sage-tint":draft.paper==="gold"?"bg-gold-tint":"bg-light-surface")}><div className={"min-h-72 rounded-lg border p-gutter-lg flex flex-col items-center justify-center text-center wrap-anywhere "+theme.frame}><p className={"font-label text-label-sm "+theme.accent}> {i+2} / {pages.length+1}</p><h2 className={"my-4 font-headline text-headline-lg "+theme.ink}>{page.title}</h2>{page.body&&<p className={"whitespace-pre-wrap font-body text-body-md "+theme.ink}>{page.body}</p>}{page.events?.map((event,j)=><div key={j} className={"w-full border-t py-4 "+theme.frame}><h3 className={"font-headline text-headline-md "+theme.ink}>{event.name}</h3><p className={"whitespace-pre-wrap "+theme.muted}>{event.eventAt?formatEvent(event.eventAt):event.dateTime}</p><p className={"whitespace-pre-wrap "+theme.muted}>{event.venue}</p>{event.note&&<p className={"mt-2 whitespace-pre-wrap "+theme.muted}>{event.note}</p>}</div>)}</div></article>)}{draft.photos?.length?<article data-card-page className="rounded-xl border border-light-outline-variant bg-light-surface p-gutter-md"><h2 className="mb-3 text-center font-headline text-headline-lg">Our memories</h2><div className="grid grid-cols-2 gap-3">{draft.photos.map((path,i)=><Image key={path} src={"/api/invitation-photo/"+path} alt={"Celebration photo "+(i+1)} width={480} height={480} unoptimized className="h-auto w-full rounded-lg object-contain"/>)}</div></article>:null}{draft.customPages?.map((page,i)=><article data-card-page key={"custom-"+i} className={"rounded-xl border-2 p-gutter-lg text-center "+theme.frame+" "+({ivory:"bg-light-surface",blush:"bg-blush-tint",sage:"bg-sage-tint",gold:"bg-gold-tint"}[page.paper])}><h2 className="font-headline text-headline-lg break-words">{page.title}</h2><p className="mt-4 whitespace-pre-wrap break-words font-body text-body-md">{page.body}</p></article>)}</div>;
}
