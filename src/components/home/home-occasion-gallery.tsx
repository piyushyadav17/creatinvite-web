"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import type {Template,EventId} from "@/lib/data";
import EventGrid from "./event-grid";
import PopularTemplates from "./popular-templates";
export default function HomeOccasionGallery({templates}:{templates:Template[]|null}){
 const router=useRouter();
 const [event,setEvent]=useState<EventId|"all">("all");
 function select(id:EventId){setEvent(id);requestAnimationFrame(()=>document.getElementById("templates")?.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"}));}
 return <><EventGrid available={templates?.map(t=>t.event)} onSelect={templates?select:undefined}/>{templates?<PopularTemplates templates={templates} event={event} onEventChange={setEvent}/>:<section id="templates" className="mx-auto max-w-7xl px-gutter-md py-12 text-center"><h2 className="font-display text-display-md-mobile">Featured invitation designs</h2><p className="mt-3 text-light-on-surface-variant">Designs are temporarily unavailable. Your invitations are safe.</p><button type="button" onClick={()=>router.refresh()} className="mt-5 inline-flex min-h-12 items-center rounded-full bg-light-primary px-6 text-light-on-primary">Try again</button></section>}</>;
}
