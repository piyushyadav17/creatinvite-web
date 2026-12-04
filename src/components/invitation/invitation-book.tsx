import type {InvitationDraft} from "@/lib/draft-store";
import InvitationCard from "@/components/invitation-card";
import {TEMPLATES,THEME_STYLES} from "@/lib/data";
export default function InvitationBook({draft,className}:{draft:InvitationDraft;className?:string}){
 const theme=THEME_STYLES[(TEMPLATES.find(t=>t.id===draft.templateId)||TEMPLATES[0]).theme];
 const pages:{title:string;body?:string;events?:NonNullable<InvitationDraft["schedule"]>}[]=[];
 if(draft.cardMode==="multi"){
 const family=[draft.hosts,draft.familyDetails].filter(v=>v?.trim()).join("\n\n");if(family)pages.push({title:"Our hosts & family",body:family});
 if(draft.schedule?.length)pages.push({title:"Celebration schedule",events:draft.schedule});
 if(draft.venue.trim())pages.push({title:"Venue & directions",body:draft.venue});
 const note=[draft.dressCode?.trim()?"Dress code: "+draft.dressCode:"",draft.specialNote].filter(v=>v?.trim()).join("\n\n");if(note)pages.push({title:"A special note",body:note});
 const contact=[draft.contactName,draft.rsvp].filter(v=>v?.trim()).join("\n");if(contact)pages.push({title:"RSVP & contact",body:contact});
 }
 return <div className={"flex w-full flex-col gap-gutter-md "+(className||"")}><div data-card-page><InvitationCard draft={draft}/></div>{pages.map((page,i)=><article data-card-page key={i} className={"rounded-xl border-2 p-3 shadow-paper "+theme.frame+" "+theme.paper}><div className={"min-h-72 rounded-lg border p-gutter-lg flex flex-col items-center justify-center text-center wrap-anywhere "+theme.frame}><p className={"font-label text-label-sm "+theme.accent}> {i+2} / {pages.length+1}</p><h2 className={"my-4 font-headline text-headline-lg "+theme.ink}>{page.title}</h2>{page.body&&<p className={"whitespace-pre-wrap font-body text-body-md "+theme.ink}>{page.body}</p>}{page.events?.map((event,j)=><div key={j} className={"w-full border-t py-4 "+theme.frame}><h3 className={"font-headline text-headline-md "+theme.ink}>{event.name}</h3><p className={"whitespace-pre-wrap "+theme.muted}>{event.dateTime}</p><p className={"whitespace-pre-wrap "+theme.muted}>{event.venue}</p></div>)}</div></article>)}</div>;
}
