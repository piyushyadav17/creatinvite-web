import {isEventId,type EventId} from "@/lib/data";
export type GalleryState={event:EventId|"all";query:string;tier:"All"|"Free"|"Premium";sort:"newest"|"popular";style:string;favoritesOnly:boolean;limit:number};
const KEY="createinvite-gallery-return";
export function rememberGallery(state:GalleryState){try{sessionStorage.setItem(KEY,JSON.stringify(state))}catch{}}
export function restoreGallery():GalleryState|null{
 try{const v=JSON.parse(sessionStorage.getItem(KEY)||"null");if(!v||typeof v!=="object")return null;
 return {event:typeof v.event==="string"&&isEventId(v.event)?v.event:"all",query:typeof v.query==="string"?v.query.slice(0,120):"",tier:v.tier==="Free"||v.tier==="Premium"?v.tier:"All",sort:v.sort==="popular"?"popular":"newest",style:typeof v.style==="string"?v.style.slice(0,80):"All Styles",favoritesOnly:v.favoritesOnly===true,limit:Number.isInteger(v.limit)?Math.max(12,Math.min(120,v.limit)):12};
 }catch{return null}
}
