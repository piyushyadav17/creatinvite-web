"use client";
import {useCloudFavorites} from "@/lib/use-cloud-favorites";
import TemplateCard from "@/components/template-card";
import {curateTemplates} from "@/lib/template-curation";
import type {EventId,Template} from "@/lib/data";
import Link from "next/link";
import {cn} from "@/lib/utils";
import {ArrowRight} from "lucide-react";

export default function PopularTemplates({templates,event,onEventChange}:{templates:Template[];event:EventId|"all";onEventChange:(event:EventId|"all")=>void}){
 const favorites=useCloudFavorites();
 const filters=[{id:"all" as const,label:"All designs"},...Array.from(new Map(templates.map(t=>[t.event,{id:t.event,label:t.eventLabel}])).values())];
 const matching=curateTemplates(templates.filter(t=>(event==="all"||t.event===event)).sort((a,b)=>Number(Boolean(b.isFeatured))-Number(Boolean(a.isFeatured))||(b.sortOrder||0)-(a.sortOrder||0)||b.popularity-a.popularity));
 const gallery=event==="all"?"/templates":event.startsWith("custom-")?"/templates?event="+encodeURIComponent(event):"/occasions/"+event;
 return <section id="templates" className="scroll-mt-24 bg-light-surface py-12 lg:py-20"><div className="mx-auto max-w-7xl px-gutter-md lg:px-gutter-xl">
 <header className="mx-auto max-w-2xl text-center"><p className="font-label text-label-sm uppercase tracking-widest text-light-tertiary">Find your perfect design</p><h2 className="mt-2 font-display text-display-md-mobile lg:text-display-md">Find a Design You Love</h2><p className="mt-3 text-light-on-surface-variant">Explore different visual styles, then make your favorite design your own.</p></header>
 <div role="group" aria-label="Filter featured templates" className="my-6 flex flex-wrap justify-center gap-2">{filters.map(f=><button key={f.id} type="button" aria-pressed={event===f.id} onClick={()=>onEventChange(f.id)} className={cn("min-h-11 rounded-full border px-4 py-2 font-label text-label-sm transition-colors",event===f.id?"border-light-primary bg-light-primary text-light-on-primary":"border-light-outline-variant bg-white hover:bg-gold-tint")}>{f.label}</button>)}</div>
 <p role="status" className="mb-4 text-center text-sm text-light-on-surface-variant">Showing {Math.min(8,matching.length)} of {matching.length} designs</p>
 {matching.length?<ul className="grid grid-cols-1 items-stretch gap-4 min-[420px]:grid-cols-2 lg:grid-cols-4">{matching.slice(0,8).map(t=><li key={t.id} className="min-w-0"><TemplateCard template={t} favorite={favorites.ids.includes(t.id)} onFavorite={id=>void favorites.toggle(id)} favoriteBusy={favorites.busy}/></li>)}</ul>:<div role="status" className="rounded-xl border p-6 text-center">No designs match this occasion. <button className="underline" onClick={()=>onEventChange("all")}>Show all designs</button></div>}
 <div className="mt-8 text-center"><Link href={gallery} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-light-primary px-7 py-3 font-label text-label-md text-light-on-primary">{event==="all"?"Browse more designs":"View all "+matching[0]?.eventLabel+" designs"} <ArrowRight className="size-4" aria-hidden="true"/></Link></div>
 </div></section>;
}
