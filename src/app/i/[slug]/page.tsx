import Link from "next/link";
import PublicRsvp from "@/components/invitation/public-rsvp";
import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {CalendarDays,MapPin} from "lucide-react";
import InvitationBook from "@/components/invitation/invitation-book";
import OpeningReveal from "@/components/invitation/opening-reveal";
import PublicEventActions from "@/components/invitation/public-event-actions";
import {resolvePublicInvitation,invitationOrigin} from "@/lib/public-invitation";
import {calendarFunctions} from "@/lib/function-calendar";
import {formatEvent} from "@/lib/event-time";
export const dynamic="force-dynamic";
export const revalidate=0;
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {slug}=await params;const draft=await resolvePublicInvitation(slug);
 const privacy={robots:{index:false,follow:false},referrer:"no-referrer" as const};
 if(!draft)return {...privacy,title:"Invitation unavailable",description:"This invitation is unavailable."};
 const title=draft.names.slice(0,100)||"You're invited";
 const description=[draft.dateTime,draft.venue].filter(Boolean).join(" • ").slice(0,200)||"You're invited! Open the invitation for details.";
 const url=invitationOrigin()+"/i/"+slug;
 return {...privacy,title,description,openGraph:{title,description,url,type:"website",siteName:"CreateInvite",images:[{url:url+"/og",width:1200,height:630,alt:"Digital invitation"}]},twitter:{card:"summary_large_image",title,description,images:[url+"/og"]}};
}
export default async function Page({params}:Props){
 const {slug}=await params;const draft=await resolvePublicInvitation(slug);if(!draft)notFound();
 return <main className="min-h-screen bg-gold-tint px-gutter-md py-section-sm"><div className="mx-auto grid max-w-4xl items-start gap-gutter-lg md:grid-cols-2">
 <OpeningReveal key={slug} names={draft.names} opening={draft.designVersion===3?draft.coverOptions?.opening??"none":"none"}><InvitationBook draft={draft} className="w-full max-w-md mx-auto"/></OpeningReveal>
 <div className="flex min-w-0 flex-col gap-gutter-md">
 <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-paper"><h2 className="font-headline text-headline-md">Event details</h2>
 {(draft.eventAt||draft.dateTime)&&<div className="mt-4 flex items-start gap-3"><CalendarDays className="size-5 shrink-0 text-light-tertiary"/><div><p className="font-label text-label-md">Date & time</p><p className="break-words font-body text-body-md">{draft.eventAt?formatEvent(draft.eventAt):draft.dateTime}</p></div></div>}
 {draft.venue.trim()&&<div className="mt-4 flex items-start gap-3"><MapPin className="size-5 shrink-0 text-light-tertiary"/><div className="min-w-0"><p className="font-label text-label-md">Venue</p><p className="break-words font-body text-body-md">{draft.venue}</p><a href={"https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent(draft.venue)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block rounded-full border border-light-outline px-4 py-2 font-label text-label-md">Get directions</a></div></div>}
 </section>{draft.cardMode==="multi"&&draft.scheduleLayout&&!!draft.schedule?.length&&<section className="rounded-xl border border-light-outline-variant bg-white p-gutter-md"><h2 className="font-headline text-headline-md">Celebration functions</h2><ol className="mt-3 space-y-4">{draft.schedule.map((event,i)=><li key={i} className="border-t border-light-outline-variant pt-3"><h3 className="font-headline text-headline-sm wrap-anywhere">{event.name}</h3><p className="mt-1 wrap-anywhere">{event.eventAt?formatEvent(event.eventAt):event.dateTime}</p><p className="wrap-anywhere">{event.venue}</p>{event.note&&<p className="mt-1 wrap-anywhere">{event.note}</p>}{event.venue.trim()&&<a className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-full border px-4" href={"https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent(event.venue)} target="_blank" rel="noopener noreferrer"><MapPin className="size-4" aria-hidden="true"/> Directions</a>}</li>)}</ol></section>}<PublicEventActions slug={slug} eventAt={draft.eventAt} functions={draft.scheduleLayout?calendarFunctions(draft):undefined}/><PublicRsvp slug={slug} enabled={draft.rsvpEnabled!==false}/>
 <p className="text-center font-body text-body-sm text-light-on-surface-variant"><Link href={"/support?report="+slug} className="underline">Report invitation</Link> · Made with <Link href="/" className="text-light-tertiary underline">CreateInvite</Link></p></div></div></main>;
}
