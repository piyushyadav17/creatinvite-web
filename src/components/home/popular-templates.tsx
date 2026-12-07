"use client";
import {useCloudFavorites} from "@/lib/use-cloud-favorites";
import TemplateCard from "@/components/template-card";
import {curateTemplates} from "@/lib/template-curation";
import type {EventId,Template} from "@/lib/data";
import Link from "next/link";
import {cn} from "@/lib/utils";
import {ArrowRight,Heart} from "lucide-react";
import {useState} from "react";

export default function PopularTemplates({templates,event,onEventChange}:{templates:Template[];event:EventId|"all";onEventChange:(event:EventId|"all")=>void}){
 const favorites=useCloudFavorites();
 const [showAllSaved,setShowAllSaved]=useState(false);
 const saved=(favorites.mode==="guest"||favorites.mode==="account")?templates.filter(t=>favorites.ids.includes(t.id)):[];
 const filters=[{id:"all" as const,label:"All designs"},...Array.from(new Map(templates.map(t=>[t.event,{id:t.event,label:t.eventLabel}])).values())];
 const matching=curateTemplates(templates.filter(t=>!favorites.ids.includes(t.id)&&!favorites.localIds.includes(t.id)&&(event==="all"||t.event===event)).sort((a,b)=>Number(Boolean(b.isFeatured))-Number(Boolean(a.isFeatured))||(b.sortOrder||0)-(a.sortOrder||0)||b.popularity-a.popularity));
 const gallery=event==="all"?"/templates":"/templates?event="+encodeURIComponent(event);
 return <section id="templates" className="scroll-mt-24 bg-light-surface py-12 lg:py-20"><div className="mx-auto max-w-7xl px-gutter-md lg:px-gutter-xl">
 {(saved.length>0||favorites.canImport)&&<section aria-labelledby="saved-designs-heading" className="mb-12 rounded-2xl border border-champagne-gold/50 bg-light-surface-container-lowest p-4 sm:p-6">
 <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><p className="flex items-center gap-2 font-label text-label-sm text-light-tertiary"><Heart className="size-4" aria-hidden="true"/> Your favorites</p><h2 id="saved-designs-heading" className="mt-1 font-display text-display-md-mobile">Saved templates</h2><p className="mt-1 text-sm text-light-on-surface-variant">Pick up a design you liked and make it your own.</p></div>{saved.length>4&&<button type="button" aria-expanded={showAllSaved} className="min-h-11 rounded-full border px-4 text-sm" onClick={()=>setShowAllSaved(v=>!v)}>{showAllSaved?"Show fewer":"View all "+saved.length+" saved designs"}</button>}</div>
 {favorites.canImport&&<button type="button" disabled={favorites.busy} onClick={()=>void favorites.importLocal()} className="mb-4 min-h-11 rounded-full border border-light-outline px-4 text-sm disabled:opacity-50">Save browser favorites to your account</button>}
 {saved.length>0&&<ul className="grid grid-cols-1 items-stretch gap-4 min-[420px]:grid-cols-2 lg:grid-cols-4">{(showAllSaved?saved:saved.slice(0,4)).map(t=><li key={t.id} className="min-w-0"><TemplateCard template={t} favorite={true} onFavorite={id=>void favorites.toggle(id)} favoriteBusy={favorites.busy}/></li>)}</ul>}
 </section>}
 <header className="mx-auto max-w-2xl text-center"><p className="font-label text-label-sm uppercase tracking-widest text-light-tertiary">Find your perfect design</p><h2 className="mt-2 font-display text-display-md-mobile lg:text-display-md">Find a Design You Love</h2><p className="mt-3 text-light-on-surface-variant">Explore different visual styles, then make your favorite design your own.</p></header>
 <div role="group" aria-label="Filter featured templates" className="my-6 flex flex-wrap justify-center gap-2">{filters.map(f=><button key={f.id} type="button" aria-pressed={event===f.id} onClick={()=>onEventChange(f.id)} className={cn("min-h-11 rounded-full border px-4 py-2 font-label text-label-sm transition-colors",event===f.id?"border-light-primary bg-light-primary text-light-on-primary":"border-light-outline-variant bg-white hover:bg-gold-tint")}>{f.label}</button>)}</div>
 <p role="status" className="mb-4 text-center text-sm text-light-on-surface-variant">Showing {Math.min(8,matching.length)} of {matching.length} designs</p>
 {matching.length?<ul className="grid grid-cols-1 items-stretch gap-4 min-[420px]:grid-cols-2 lg:grid-cols-4">{matching.slice(0,8).map(t=><li key={t.id} className="min-w-0"><TemplateCard template={t} favorite={favorites.ids.includes(t.id)} onFavorite={id=>void favorites.toggle(id)} favoriteBusy={favorites.busy}/></li>)}</ul>:<div role="status" className="rounded-xl border p-6 text-center">No designs match this occasion. <button className="underline" onClick={()=>onEventChange("all")}>Show all designs</button></div>}
 <div className="mt-8 text-center"><Link href={gallery} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-light-primary px-7 py-3 font-label text-label-md text-light-on-primary">Browse more designs <ArrowRight className="size-4" aria-hidden="true"/></Link></div>
 </div></section>;
}
