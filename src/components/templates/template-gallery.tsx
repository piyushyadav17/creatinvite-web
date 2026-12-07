"use client";

import {rememberGallery,restoreGallery} from "@/lib/gallery-return";
import { useEffect,useMemo, useState } from "react";
import {useCloudFavorites} from "@/lib/use-cloud-favorites";
import { Search, SlidersHorizontal } from "lucide-react";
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
      if(favoritesOnly&&!favorites.ids.includes(t.id))return false;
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
    return favoritesOnly ? sorted : curateTemplates(sorted);
  }, [query, tier, sort, event, style,templates,favoritesOnly,favorites.ids]);

  const clearFilters = () => { setQuery(""); setTier("All"); setEvent("all"); setStyle("All Styles"); setSort("newest"); setFavoritesOnly(false); setLimit(12); };

  return (
    <div className="mt-section-sm flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center gap-3"><Chip active={favoritesOnly} onClick={()=>{setFavoritesOnly(v=>!v);setLimit(12);}}>Saved designs</Chip>{favorites.canImport&&<button disabled={favorites.busy} type="button" className="min-h-11 underline" onClick={()=>void favorites.importLocal()}>Import browser favorites</button>}{favorites.mode==="error"&&<span role="status" className="text-sm">Account favorites unavailable; refresh to retry.</span>}{favoritesOnly&&favorites.busy&&<span role="status" className="text-sm">Loading saved designs…</span>}</div>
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
          <p>No designs match these filters.</p><button type="button" onClick={clearFilters} className="mt-3 min-h-11 rounded-full bg-light-primary px-5 text-light-on-primary">Show all designs</button>
        </div>
      )}
      {results.length>limit&&<button type="button" className="self-center rounded-full border border-light-outline px-gutter-xl py-3 font-label text-label-md" onClick={()=>setLimit(v=>v+12)}>Show more templates</button>}
    </div>
  );
}
