import {isEventId,type EventId} from "@/lib/data";
export type GalleryState={event:EventId|"all";query:string;tier:"All"|"Free"|"Premium";sort:"newest"|"popular";style:string;favoritesOnly:boolean;limit:number};
const KEY="createinvite-gallery-return";
export function rememberGallery(state:GalleryState){try{sessionStorage.setItem(KEY,JSON.stringify(state))}catch{}}
export function restoreGallery():GalleryState|null{
 try{const v=JSON.parse(sessionStorage.getItem(KEY)||"null");if(!v||typeof v!=="object")return null;
 return {event:typeof v.event==="string"&&isEventId(v.event)?v.event:"all",query:typeof v.query==="string"?v.query.slice(0,120):"",tier:v.tier==="Free"||v.tier==="Premium"?v.tier:"All",sort:v.sort==="popular"?"popular":"newest",style:typeof v.style==="string"?v.style.slice(0,80):"All Styles",favoritesOnly:v.favoritesOnly===true,limit:Number.isInteger(v.limit)?Math.max(12,Math.min(120,v.limit)):12};
 }catch{return null}
}

/** URL state is authoritative across reload, browser history and editor returns. */
export function galleryFromParams(params:Pick<URLSearchParams,"get">, initialEvent:GalleryState["event"]="all"):GalleryState {
 const rawEvent=params.get("event");
 return {
  event:rawEvent===null?initialEvent:isEventId(rawEvent)?rawEvent:"all",
  query:(params.get("q")||"").slice(0,120),
  tier:params.get("pricing")==="free"?"Free":params.get("pricing")==="premium"?"Premium":"All",
  sort:params.get("sort")==="popular"?"popular":"newest",
  style:(params.get("style")||"All Styles").slice(0,80),
  favoritesOnly:params.get("favorites")==="1",
  limit:Math.max(12,Math.min(120,Math.floor(Number(params.get("limit")))||12)),
 };
}
export function galleryParams(state:GalleryState) {
 const params=new URLSearchParams();
 params.set("event",state.event);
 params.set("pricing",state.tier.toLowerCase());
 if(state.query)params.set("q",state.query);
 if(state.sort!=="newest")params.set("sort",state.sort);
 if(state.style!=="All Styles")params.set("style",state.style);
 if(state.favoritesOnly)params.set("favorites","1");
 if(state.limit!==12)params.set("limit",String(state.limit));
 return params;
}
