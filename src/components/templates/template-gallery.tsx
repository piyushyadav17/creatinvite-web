"use client";

import {rememberGallery,restoreGallery,galleryFromParams,galleryParams,type GalleryState} from "@/lib/gallery-return";
import { useEffect, useState } from "react";
import {useSearchParams,useRouter} from "next/navigation";
import {useCloudFavorites} from "@/lib/use-cloud-favorites";
import { Search, Heart, LayoutGrid, FileText } from "lucide-react";
import Link from "next/link";
import TemplateCard from "@/components/template-card";
import {motionById} from "@/lib/motion";
import MotionCollection from "@/components/motion/collection";

import { TEMPLATE_EVENT_FILTERS, type EventId, type Template } from "@/lib/data";
import { cn } from "@/lib/utils";

export default function TemplateGallery({ initialEvent, templates, restore=false }: { initialEvent: EventId | "all"; templates:Template[];restore?:boolean }) {
  const favorites=useCloudFavorites();
  const params=useSearchParams();
  const router=useRouter();
  const {event,query:urlQuery,favoritesOnly}=galleryFromParams(params,initialEvent);
  // Typing must update immediately; URL transitions can render on a later frame.
  const [query,setQuery]=useState(urlQuery);
  const [previousQuery,setPreviousQuery]=useState(urlQuery);
  if(previousQuery!==urlQuery){setPreviousQuery(urlQuery);setQuery(urlQuery);}
  const [savedLimit,setSavedLimit]=useState(12);
  function updateFilters(patch:Partial<GalleryState>, replace=false) {
    // Read the synchronous URL so rapid occasion/filter/search actions cannot overwrite each other.
    const next={...galleryFromParams(new URLSearchParams(window.location.search),initialEvent),...patch};
    const url=new URL(window.location.href);
    const filters=galleryParams(next);
    for(const key of ["event","pricing","q","sort","style","favorites","limit","restore"])url.searchParams.delete(key);
    for(const [key,value] of filters)url.searchParams.set(key,value);
    if(next.favoritesOnly!==favoritesOnly)router.push(url.pathname+url.search,{scroll:false});
    else window.history[replace ? "replaceState" : "pushState"](null,"",url.pathname+url.search);
    rememberGallery(next);
  }
  function rememberCurrentGallery(){
    rememberGallery(galleryFromParams(new URLSearchParams(window.location.search),initialEvent));
  }
  useEffect(()=>{
    if(!restore || !params.has("restore"))return;
    const saved=restoreGallery();
    if(!saved){const url=new URL(window.location.href);url.searchParams.delete("restore");window.history.replaceState(null,"",url.pathname+url.search);return;}
    // Explicit pricing always wins over a remembered gallery session.
    if(params.has("pricing"))saved.tier=galleryFromParams(params).tier;
    window.history.replaceState(null,"",window.location.pathname+"?"+galleryParams(saved));
  },[restore,params]);
  const eventFilters=[...TEMPLATE_EVENT_FILTERS,...Array.from(new Map(templates.filter(t=>!TEMPLATE_EVENT_FILTERS.some(f=>f.id===t.event)).map(t=>[t.event,{id:t.event,label:t.eventLabel}])).values())];
  const bookmarks={ids:favorites.localIds.filter(id=>motionById(id)),toggle:favorites.toggleBrowser};
  const savedTemplates=templates.filter(t=>favorites.ids.includes(t.id));
  const browserTemplates=favorites.mode==="account"?templates.filter(t=>favorites.localIds.includes(t.id)&&!favorites.ids.includes(t.id)):[];

  const tabClass=(active:boolean)=>cn("flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-medium sm:flex-none sm:px-6",active?"bg-light-primary text-light-on-primary shadow-sm":"text-light-on-surface-variant hover:bg-gold-tint");
  const tabs=<nav aria-label="Template collection" className="flex flex-wrap items-center gap-2 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-2">
    <button type="button" aria-pressed={!favoritesOnly} onClick={()=>updateFilters({favoritesOnly:false})} className={tabClass(!favoritesOnly)}><LayoutGrid className="size-4 shrink-0" aria-hidden="true"/>Browse templates</button>
    <button type="button" aria-pressed={favoritesOnly} onClick={()=>{updateFilters({favoritesOnly:true});setSavedLimit(12);}} className={tabClass(favoritesOnly)}><Heart className="size-4 shrink-0" aria-hidden="true"/>Saved templates ({savedTemplates.length+browserTemplates.length+bookmarks.ids.length})</button>
    <Link href="/dashboard" className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-light-outline-variant px-4 text-sm font-medium sm:ml-auto sm:w-auto"><FileText className="size-4" aria-hidden="true"/>My invitations</Link>
  </nav>;
  if(restore&&params.has("restore"))return <p role="status" className="mt-section-sm font-body text-body-md">Restoring your gallery…</p>;
  if(favoritesOnly)return <div className="mt-section-sm flex flex-col gap-gutter-lg">{tabs}
    <section aria-labelledby="saved-templates-title" className="rounded-2xl border border-champagne-gold/50 bg-light-surface-container-lowest p-4 sm:p-6">
      <h2 id="saved-templates-title" className="font-headline text-headline-md">Your saved templates</h2>
      <p className="mt-2 text-sm text-light-on-surface-variant">Video favorites stay on this browser. Previous invitation drafts are available in My invitations.</p>
      {bookmarks.ids.length>0&&<div className="mt-5"><MotionCollection bookmarks={bookmarks} onlySaved/></div>}
      {favorites.mode==="error"&&<p role="status" className="mt-4 text-sm text-light-error">Account favorites could not be loaded. Refresh to retry; browser favorites are shown if available.</p>}
      {favorites.busy&&!favorites.mode?<p role="status" className="mt-6">Loading saved templates…</p>:savedTemplates.length>0?<div className="mt-6 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3">{savedTemplates.slice(0,savedLimit).map(template=><TemplateCard key={template.id} template={template} favorite={true} favoriteBusy={favorites.busy} onFavorite={id=>void favorites.toggle(id)} onPreview={rememberCurrentGallery}/>)}</div>:bookmarks.ids.length?null:<div className="mt-6 rounded-xl border border-dashed border-light-outline-variant p-8 text-center"><Heart className="mx-auto mb-3 size-8 text-light-tertiary" aria-hidden="true"/><p className="font-headline text-headline-sm">No saved templates yet</p><p className="mt-2 text-sm">Tap the heart on any design to save it for later.</p><button type="button" onClick={()=>updateFilters({favoritesOnly:false})} className="mt-4 min-h-11 rounded-full bg-light-primary px-5 text-light-on-primary">Browse templates</button></div>}
      {savedTemplates.length>savedLimit&&<button type="button" onClick={()=>setSavedLimit(v=>v+12)} className="mt-5 min-h-11 rounded-full border px-5">Show more saved templates</button>}
      {favorites.ids.filter(id=>!motionById(id)).length>savedTemplates.length&&<p className="mt-4 text-sm text-light-on-surface-variant">Some saved designs are no longer available in the active catalog.</p>}
    </section>
    {browserTemplates.length>0&&<section className="rounded-2xl border border-light-outline-variant p-4 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-headline text-headline-md">Saved on this browser</h2><p className="mt-1 text-sm">Copy these designs into your account to use them on other devices.</p></div><button type="button" disabled={favorites.busy} onClick={()=>void favorites.importLocal()} className="min-h-11 rounded-full bg-light-primary px-5 text-light-on-primary disabled:opacity-50">Save to my account</button></div><div className="mt-5 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3">{browserTemplates.map(template=><TemplateCard key={template.id} template={template} favorite={true} favoriteBusy={favorites.busy} onFavorite={favorites.toggleBrowser} onPreview={rememberCurrentGallery}/>)}</div></section>}
  </div>;

  return (
    <div className="mt-6 flex flex-col gap-5">
      {tabs}
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <Search aria-hidden className="absolute left-4 top-4 size-4"/>
          <input type="search" aria-label="Search invitation templates" value={query} maxLength={120}
            onChange={e=>{setQuery(e.target.value);updateFilters({query:e.target.value},true)}}
            placeholder="Search video designs" className="min-h-12 w-full rounded-xl border border-light-outline-variant bg-white pl-11 pr-4"/>
        </label>
        <select aria-label="Occasion" value={event} className="min-h-12 max-w-full rounded-xl border border-light-outline-variant bg-white px-4"
          onChange={e=>{const next=e.target.value as GalleryState["event"];setQuery("");updateFilters({event:next,query:""})}}>
          {eventFilters.map(f=><option key={f.id} value={f.id}>{f.label}</option>)}
        </select>
      </div>
      <MotionCollection event={event} query={query} bookmarks={bookmarks}/>
    </div>
  );
}
