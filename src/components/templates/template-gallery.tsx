"use client";

import {rememberGallery,restoreGallery} from "@/lib/gallery-return";
import { useEffect,useMemo, useState } from "react";
import {useCloudFavorites} from "@/lib/use-cloud-favorites";
import { Search, SlidersHorizontal, Heart, LayoutGrid, FileText } from "lucide-react";
import Link from "next/link";
import TemplateCard from "@/components/template-card";
import { curateTemplates } from "@/lib/template-curation";
import { STYLES, TEMPLATE_EVENT_FILTERS, type EventId, type Template } from "@/lib/data";
import { cn } from "@/lib/utils";

const TIERS = ["All", "Free", "Premium"] as const;
type Tier = (typeof TIERS)[number];
type Sort = "popular" | "newest";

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

export default function TemplateGallery({ initialEvent, templates, initialFavorites=false,restore=false }: { initialEvent: EventId | "all"; templates:Template[];initialFavorites?:boolean;restore?:boolean }) {
  const favorites=useCloudFavorites();
  const [favoritesOnly,setFavoritesOnly]=useState(initialFavorites);
  const [savedLimit,setSavedLimit]=useState(12);
  const [showStyles, setShowStyles] = useState(false);
  const [limit, setLimit] = useState(12);
  const [query, setQuery] = useState("");
  const [tier, setTier] = useState<Tier>("All");
  const [sort, setSort] = useState<Sort>("newest");
  const [event, setEvent] = useState<EventId | "all">(initialEvent);
  const [style, setStyle] = useState<string>("All Styles");

  useEffect(()=>{if(!restore)return;const timer=window.setTimeout(()=>{const saved=restoreGallery();if(!saved)return;setEvent(saved.event);setQuery(saved.query);setTier(saved.tier);setSort(saved.sort);setStyle(saved.style);setFavoritesOnly(saved.favoritesOnly);setLimit(saved.limit);setShowStyles(saved.style!=="All Styles");},0);return()=>window.clearTimeout(timer)},[restore]);
  const eventFilters=[...TEMPLATE_EVENT_FILTERS,...Array.from(new Map(templates.filter(t=>!TEMPLATE_EVENT_FILTERS.some(f=>f.id===t.event)).map(t=>[t.event,{id:t.event,label:t.eventLabel}])).values())];
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = templates.filter((t) => {
      if(favorites.ids.includes(t.id)||favorites.localIds.includes(t.id))return false;
      if (event !== "all" && t.event !== event) return false;
      if (tier !== "All" && t.tier !== tier) return false;
      if (style !== "All Styles" && !t.styles.includes(style)) return false;
      if (!q) return true;
      return [t.name, t.eventLabel, t.heading, t.names, ...t.styles].join(" ").toLowerCase().includes(q);
    });
    const sorted = list.sort((a, b) =>
      sort === "newest" ? (b.sortOrder||0)-(a.sortOrder||0) || Number(Boolean(b.layout)) - Number(Boolean(a.layout)) || b.popularity - a.popularity : b.popularity - a.popularity,
    );
    // Filter first so an exact design-name search still finds a hidden variation.
    // Saved favorites always retain their original entries.
    return curateTemplates(sorted);
  }, [query, tier, sort, event, style,templates,favorites.ids,favorites.localIds]);

  const clearFilters = () => { setQuery(""); setTier("All"); setEvent("all"); setStyle("All Styles"); setSort("newest"); setLimit(12); };

  const savedTemplates=templates.filter(t=>favorites.ids.includes(t.id));
  const browserTemplates=favorites.mode==="account"?templates.filter(t=>favorites.localIds.includes(t.id)&&!favorites.ids.includes(t.id)):[];
  const tabClass=(active:boolean)=>cn("flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-medium sm:flex-none sm:px-6",active?"bg-light-primary text-light-on-primary shadow-sm":"text-light-on-surface-variant hover:bg-gold-tint");
  const tabs=<nav aria-label="Template collection" className="flex flex-wrap items-center gap-2 rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-2">
    <button type="button" aria-pressed={!favoritesOnly} onClick={()=>setFavoritesOnly(false)} className={tabClass(!favoritesOnly)}><LayoutGrid className="size-4 shrink-0" aria-hidden="true"/>Browse templates</button>
    <button type="button" aria-pressed={favoritesOnly} onClick={()=>{setFavoritesOnly(true);setSavedLimit(12);}} className={tabClass(favoritesOnly)}><Heart className="size-4 shrink-0" aria-hidden="true"/>Saved templates ({savedTemplates.length+browserTemplates.length})</button>
    <Link href="/dashboard" className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-light-outline-variant px-4 text-sm font-medium sm:ml-auto sm:w-auto"><FileText className="size-4" aria-hidden="true"/>My invitations</Link>
  </nav>;
  if(favoritesOnly)return <div className="mt-section-sm flex flex-col gap-gutter-lg">{tabs}
    <section aria-labelledby="saved-templates-title" className="rounded-2xl border border-champagne-gold/50 bg-light-surface-container-lowest p-4 sm:p-6">
      <h2 id="saved-templates-title" className="font-headline text-headline-md">Your saved templates</h2>
      <p className="mt-2 text-sm text-light-on-surface-variant">Designs you marked with a heart. Customized invitations are kept separately in My invitations.</p>
      {favorites.mode==="error"&&<p role="status" className="mt-4 text-sm text-light-error">Account favorites could not be loaded. Refresh to retry; browser favorites are shown if available.</p>}
      {favorites.busy&&!favorites.mode?<p role="status" className="mt-6">Loading saved templates…</p>:savedTemplates.length>0?<div className="mt-6 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3">{savedTemplates.slice(0,savedLimit).map(template=><TemplateCard key={template.id} template={template} favorite={true} favoriteBusy={favorites.busy} onFavorite={id=>void favorites.toggle(id)} onPreview={()=>rememberGallery({event,query,tier,sort,style,favoritesOnly:true,limit})}/>)}</div>:<div className="mt-6 rounded-xl border border-dashed border-light-outline-variant p-8 text-center"><Heart className="mx-auto mb-3 size-8 text-light-tertiary" aria-hidden="true"/><p className="font-headline text-headline-sm">No saved templates yet</p><p className="mt-2 text-sm">Tap the heart on any design to save it for later.</p><button type="button" onClick={()=>setFavoritesOnly(false)} className="mt-4 min-h-11 rounded-full bg-light-primary px-5 text-light-on-primary">Browse templates</button></div>}
      {savedTemplates.length>savedLimit&&<button type="button" onClick={()=>setSavedLimit(v=>v+12)} className="mt-5 min-h-11 rounded-full border px-5">Show more saved templates</button>}
      {favorites.ids.length>savedTemplates.length&&<p className="mt-4 text-sm text-light-on-surface-variant">Some saved designs are no longer available in the active catalog.</p>}
    </section>
    {browserTemplates.length>0&&<section className="rounded-2xl border border-light-outline-variant p-4 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-headline text-headline-md">Saved on this browser</h2><p className="mt-1 text-sm">Copy these designs into your account to use them on other devices.</p></div><button type="button" disabled={favorites.busy} onClick={()=>void favorites.importLocal()} className="min-h-11 rounded-full bg-light-primary px-5 text-light-on-primary disabled:opacity-50">Save to my account</button></div><div className="mt-5 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3">{browserTemplates.map(template=><TemplateCard key={template.id} template={template} favorite={true} favoriteBusy={favorites.busy} onFavorite={favorites.toggleBrowser} onPreview={()=>rememberGallery({event,query,tier,sort,style,favoritesOnly:true,limit})}/>)}</div></section>}
  </div>;

  return (
    <div className="mt-section-sm flex flex-col gap-gutter-lg">
      {tabs}
      {favorites.mode==="error"&&<p role="status" className="text-sm text-light-error">Favorites unavailable. Refresh to retry.</p>}
      <div><h2 className="font-headline text-headline-md">Explore new designs</h2><p className="mt-1 text-sm text-light-on-surface-variant">Saved templates are kept in their own collection above.</p></div>
      <p className="font-body text-body-sm text-light-on-surface-variant">Premium prices are for reference; paid checkout is not available yet.</p>
      {!favoritesOnly && !query.trim() && <p className="font-body text-body-sm text-light-on-surface-variant">Explore a curated selection of distinct styles. Choose an occasion or search for a specific design.</p>}
      <div className="flex flex-col gap-gutter-md md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-light-on-surface-variant" aria-hidden="true" />
          <input
            type="search"
            maxLength={120}
            value={query}
            onChange={(e) => {setQuery(e.target.value);setLimit(12);}}
            placeholder="Search wedding, haldi, floral, minimal, Hindi..."
            aria-label="Search invitation templates"
            className="w-full rounded-full border border-light-outline-variant bg-light-surface-container-lowest py-3 pl-11 pr-gutter-md font-body text-body-md placeholder:text-light-on-surface-variant/70 focus:border-champagne-gold focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          {TIERS.map((t) => (
            <Chip key={t} active={tier === t} onClick={() => {setTier(t);setLimit(12);}}>
              {t}
            </Chip>
          ))}
          <select
            aria-label="Sort templates"
            value={sort}
            onChange={(e) => setSort(e.target.value === "newest" ? "newest" : "popular")}
            className="min-h-11 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-1.5 font-label text-label-md"
          >
            <option value="newest">Sort by: Newest</option>
            <option value="popular">Sort by: Popular</option>
          </select>
        </div>
      </div>

      <div className="flex gap-gutter-sm overflow-x-auto pb-1" role="group" aria-label="Event filters">
        {eventFilters.filter(f=>f.id==="all"||templates.some(t=>t.event===f.id)).map((f) => (
          <Chip key={f.id} active={event === f.id} onClick={() => {setEvent(f.id);setLimit(12);}}>
            {f.label}
          </Chip>
        ))}
      </div>
      <div className="flex items-center justify-between gap-3"><button type="button" aria-expanded={showStyles} onClick={() => setShowStyles(v => !v)} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-light-outline px-4 font-label text-label-md"><SlidersHorizontal className="size-4" aria-hidden="true" /> Style filters{style !== "All Styles" ? `: ${style}` : ""}</button><button type="button" onClick={clearFilters} className="min-h-11 px-3 text-light-tertiary underline">Clear filters</button></div>
      {showStyles && <div className="flex items-center gap-gutter-sm overflow-x-auto pb-1" role="group" aria-label="Style filters">
        <span className="shrink-0 font-label text-label-md text-light-on-surface-variant">Style:</span>
        {["All Styles", ...STYLES].map((s) => (
          <Chip key={s} active={style === s} onClick={() => {setStyle(s);setLimit(12);}}>
            {s}
          </Chip>
        ))}
      </div>}

      <p className="font-body text-body-sm text-light-on-surface-variant" aria-live="polite">
        Showing {Math.min(limit, results.length)} of {results.length} template{results.length === 1 ? "" : "s"}
      </p>

      {results.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3">
          {results.slice(0,limit).map((template) => (
            <TemplateCard key={template.id} template={template} onPreview={()=>rememberGallery({event,query,tier,sort,style,favoritesOnly,limit})} favorite={favorites.ids.includes(template.id)} favoriteBusy={favorites.busy} onFavorite={id=>void favorites.toggle(id)} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-light-outline-variant py-section-sm text-center font-body text-body-lg text-light-on-surface-variant">
          <p>No unsaved designs match these filters.</p><button type="button" onClick={clearFilters} className="mt-3 min-h-11 rounded-full bg-light-primary px-5 text-light-on-primary">Clear filters</button>
        </div>
      )}
      {results.length>limit&&<button type="button" className="self-center rounded-full border border-light-outline px-gutter-xl py-3 font-label text-label-md" onClick={()=>setLimit(v=>v+12)}>Show more templates</button>}
    </div>
  );
}
