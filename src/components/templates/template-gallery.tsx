"use client";

import {rememberGallery,restoreGallery,galleryFromParams,galleryParams,type GalleryState} from "@/lib/gallery-return";
import { useEffect, useState } from "react";
import {useSearchParams,useRouter} from "next/navigation";
import {useCloudFavorites} from "@/lib/use-cloud-favorites";
import { Search, SlidersHorizontal, Heart, LayoutGrid, FileText } from "lucide-react";
import Link from "next/link";
import TemplateCard from "@/components/template-card";
import { matchesTemplate } from "@/lib/template-search";
import { curateTemplates } from "@/lib/template-curation";
import { STYLES, TEMPLATE_EVENT_FILTERS, type EventId, type Template } from "@/lib/data";
import { cn } from "@/lib/utils";

import {PAID_TEMPLATES_ENABLED} from "@/lib/template-access";
const TIERS = ["All", "Free", "Premium"] as const;

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "min-h-11 shrink-0 rounded-full border px-gutter-md py-1.5 font-label text-label-md transition-colors duration-150",
        active
          ? "border-light-primary bg-light-primary text-light-on-primary"
          : "border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-outline",
      )}
    >
      {children}
    </button>
  );
}

export default function TemplateGallery({ initialEvent, templates, restore=false }: { initialEvent: EventId | "all"; templates:Template[];restore?:boolean }) {
  const favorites=useCloudFavorites();
  const params=useSearchParams();
  const router=useRouter();
  const {event,query:urlQuery,tier:requestedTier,sort,style,favoritesOnly,limit}=galleryFromParams(params,initialEvent);
  const tier=PAID_TEMPLATES_ENABLED?requestedTier:"All";
  // Typing must update immediately; URL transitions can render on a later frame.
  const [query,setQuery]=useState(urlQuery);
  const [previousQuery,setPreviousQuery]=useState(urlQuery);
  if(previousQuery!==urlQuery){setPreviousQuery(urlQuery);setQuery(urlQuery);}
  const [savedLimit,setSavedLimit]=useState(12);
  const [showStyles,setShowStyles]=useState(style !== "All Styles");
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
  const results = (() => {
    const q = query.trim().toLowerCase();
    const list = templates.filter((t) => {
      if(favorites.ids.includes(t.id)||favorites.localIds.includes(t.id))return false;
      if (event !== "all" && t.event !== event) return false;
      if (tier !== "All" && t.tier !== tier) return false;
      if (style !== "All Styles" && !t.styles.includes(style)) return false;
      if (!q) return true;
      return matchesTemplate(t, q);
    });
    const sorted = list.sort((a, b) =>
      sort === "newest" ? (b.sortOrder||0)-(a.sortOrder||0) || Number(Boolean(b.layout)) - Number(Boolean(a.layout)) || b.popularity - a.popularity : b.popularity - a.popularity,
    );
    // Filter first so an exact design-name search still finds a hidden variation.
    // Saved favorites always retain their original entries.
    return curateTemplates(sorted);
  })();

  const clearFilters = () => updateFilters({query:"",event:window.location.pathname.startsWith("/occasions/")?initialEvent:"all",style:"All Styles",sort:"newest",limit:12});

  const savedTemplates=templates.filter(t=>favorites.ids.includes(t.id));
  const browserTemplates=favorites.mode==="account"?templates.filter(t=>favorites.localIds.includes(t.id)&&!favorites.ids.includes(t.id)):[];
  const eventLabel = templates.find(t => t.event === event)?.eventLabel;
  const tabClass=(active:boolean)=>cn("flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-medium sm:flex-none sm:px-6",active?"bg-light-primary text-light-on-primary shadow-sm":"text-light-on-surface-variant hover:bg-gold-tint");
  const tabs=<nav aria-label="Template collection" className="flex flex-wrap items-center gap-2 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-2">
    <button type="button" aria-pressed={!favoritesOnly} onClick={()=>updateFilters({favoritesOnly:false})} className={tabClass(!favoritesOnly)}><LayoutGrid className="size-4 shrink-0" aria-hidden="true"/>Browse templates</button>
    <button type="button" aria-pressed={favoritesOnly} onClick={()=>{updateFilters({favoritesOnly:true});setSavedLimit(12);}} className={tabClass(favoritesOnly)}><Heart className="size-4 shrink-0" aria-hidden="true"/>Saved templates ({savedTemplates.length+browserTemplates.length})</button>
    <Link href="/dashboard" className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-light-outline-variant px-4 text-sm font-medium sm:ml-auto sm:w-auto"><FileText className="size-4" aria-hidden="true"/>My invitations</Link>
  </nav>;
  if(restore&&params.has("restore"))return <p role="status" className="mt-section-sm font-body text-body-md">Restoring your gallery…</p>;
  if(favoritesOnly)return <div className="mt-section-sm flex flex-col gap-gutter-lg">{tabs}
    <section aria-labelledby="saved-templates-title" className="rounded-2xl border border-champagne-gold/50 bg-light-surface-container-lowest p-4 sm:p-6">
      <h2 id="saved-templates-title" className="font-headline text-headline-md">Your saved templates</h2>
      <p className="mt-2 text-sm text-light-on-surface-variant">Designs you marked with a heart. Customized invitations are kept separately in My invitations.</p>
      {favorites.mode==="error"&&<p role="status" className="mt-4 text-sm text-light-error">Account favorites could not be loaded. Refresh to retry; browser favorites are shown if available.</p>}
      {favorites.busy&&!favorites.mode?<p role="status" className="mt-6">Loading saved templates…</p>:savedTemplates.length>0?<div className="mt-6 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3">{savedTemplates.slice(0,savedLimit).map(template=><TemplateCard key={template.id} template={template} favorite={true} favoriteBusy={favorites.busy} onFavorite={id=>void favorites.toggle(id)} onPreview={rememberCurrentGallery}/>)}</div>:<div className="mt-6 rounded-xl border border-dashed border-light-outline-variant p-8 text-center"><Heart className="mx-auto mb-3 size-8 text-light-tertiary" aria-hidden="true"/><p className="font-headline text-headline-sm">No saved templates yet</p><p className="mt-2 text-sm">Tap the heart on any design to save it for later.</p><button type="button" onClick={()=>updateFilters({favoritesOnly:false})} className="mt-4 min-h-11 rounded-full bg-light-primary px-5 text-light-on-primary">Browse templates</button></div>}
      {savedTemplates.length>savedLimit&&<button type="button" onClick={()=>setSavedLimit(v=>v+12)} className="mt-5 min-h-11 rounded-full border px-5">Show more saved templates</button>}
      {favorites.ids.length>savedTemplates.length&&<p className="mt-4 text-sm text-light-on-surface-variant">Some saved designs are no longer available in the active catalog.</p>}
    </section>
    {browserTemplates.length>0&&<section className="rounded-2xl border border-light-outline-variant p-4 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-headline text-headline-md">Saved on this browser</h2><p className="mt-1 text-sm">Copy these designs into your account to use them on other devices.</p></div><button type="button" disabled={favorites.busy} onClick={()=>void favorites.importLocal()} className="min-h-11 rounded-full bg-light-primary px-5 text-light-on-primary disabled:opacity-50">Save to my account</button></div><div className="mt-5 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3">{browserTemplates.map(template=><TemplateCard key={template.id} template={template} favorite={true} favoriteBusy={favorites.busy} onFavorite={favorites.toggleBrowser} onPreview={rememberCurrentGallery}/>)}</div></section>}
  </div>;

  return (
    <div className="mt-section-sm flex flex-col gap-gutter-lg">
      {tabs}
      {favorites.mode==="error"&&<p role="status" className="text-sm text-light-error">Favorites unavailable. Refresh to retry.</p>}
      <h2 className="font-headline text-headline-md">Explore new designs</h2>
      <p className="font-body text-body-sm text-light-on-surface-variant">{PAID_TEMPLATES_ENABLED?"Premium prices are for reference; paid checkout is not available yet.":"Every design is free to personalize and download."}</p>
      <div className="flex flex-col gap-gutter-md md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-light-on-surface-variant" aria-hidden="true" />
          <input
            type="search"
            maxLength={120}
            value={query}
            onChange={(e) => {setQuery(e.target.value);updateFilters({query:e.target.value,limit:12},true);}}
            placeholder="Search occasion, design or theme…"
            aria-label="Search invitation templates"
            className="w-full rounded-full border border-light-outline-variant bg-light-surface-container-lowest py-3 pl-11 pr-gutter-md font-body text-body-md placeholder:text-light-on-surface-variant/70 focus:border-champagne-gold focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          {PAID_TEMPLATES_ENABLED&&TIERS.map((t) => (
            <Chip key={t} active={tier === t} onClick={() => {updateFilters({tier:t,limit:12});}}>
              {t}
            </Chip>
          ))}
          <select
            aria-label="Sort templates"
            value={sort}
            onChange={(e) => updateFilters({sort:e.target.value === "newest" ? "newest" : "popular"})}
            className="min-h-11 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-1.5 font-label text-label-md"
          >
            <option value="newest">Sort by: Newest</option>
            <option value="popular">Sort by: Popular</option>
          </select>
        </div>
      </div>

      <div className="flex gap-gutter-sm overflow-x-auto pb-1" role="group" aria-label="Event filters">
        {eventFilters.filter(f=>f.id==="all"||templates.some(t=>t.event===f.id)).map((f) => (
          <Chip key={f.id} active={event === f.id} onClick={() => {updateFilters({event:f.id,limit:12});}}>
            {f.label}
          </Chip>
        ))}
      </div>
      <div className="flex items-center justify-between gap-3"><button type="button" aria-expanded={showStyles} onClick={() => setShowStyles(v => !v)} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-light-outline px-4 font-label text-label-md"><SlidersHorizontal className="size-4" aria-hidden="true" /> Style filters{style !== "All Styles" ? `: ${style}` : ""}</button><button type="button" onClick={clearFilters} className="min-h-11 px-3 text-light-tertiary underline">Clear filters</button></div>
      {showStyles && <div className="flex items-center gap-gutter-sm overflow-x-auto pb-1" role="group" aria-label="Style filters">
        <span className="shrink-0 font-label text-label-md text-light-on-surface-variant">Style:</span>
        {["All Styles", ...STYLES].map((s) => (
          <Chip key={s} active={style === s} onClick={() => {updateFilters({style:s,limit:12});}}>
            {s}
          </Chip>
        ))}
      </div>}

      <p className="font-body text-body-sm text-light-on-surface-variant" aria-live="polite">
        Showing {Math.min(limit, results.length)} of {results.length} template{results.length === 1 ? "" : "s"}
      </p>

      {results.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3 [&>article]:[content-visibility:auto] [&>article]:[contain-intrinsic-size:auto_600px]">
          {results.slice(0,limit).map((template) => (
            <TemplateCard key={template.id} template={template} onPreview={rememberCurrentGallery} favorite={favorites.ids.includes(template.id)} favoriteBusy={favorites.busy} onFavorite={id=>void favorites.toggle(id)} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-light-outline-variant py-section-sm text-center font-body text-body-lg text-light-on-surface-variant">
          {tier === "Free" && event !== "all" && !templates.some(t => t.event === event && t.tier === "Free") ? <>
            <p>No free templates are currently available for this occasion. Explore free designs for other occasions or view all designs for this occasion.</p>
            <div className="mt-3 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => updateFilters({event:"all",tier:"Free",query:"",style:"All Styles",limit:12})} className="min-h-11 rounded-full bg-light-primary px-5 text-light-on-primary">Browse free designs for all occasions</button>
              <button type="button" onClick={() => updateFilters({tier:"All",query:"",style:"All Styles",limit:12})} className="min-h-11 rounded-full border border-light-outline px-5">View all designs for this occasion</button>
            </div>
          </> : <><p>No new designs match your search.</p>
            {(savedTemplates.length + browserTemplates.length) > 0 && <button type="button" onClick={() => updateFilters({favoritesOnly:true})} className="block mx-auto min-h-11 underline">Check saved templates</button>}
            <button type="button" onClick={() => updateFilters({query:"",style:"All Styles",tier:"All",limit:12})} className="mt-3 min-h-11 rounded-full bg-light-primary px-5 text-light-on-primary">Show all {eventLabel?.toLowerCase()} designs</button></>}
        </div>
      )}
      {results.length>limit&&<button type="button" className="self-center rounded-full border border-light-outline px-gutter-xl py-3 font-label text-label-md" onClick={()=>updateFilters({limit:limit+12})}>Show more templates</button>}
    </div>
  );
}
