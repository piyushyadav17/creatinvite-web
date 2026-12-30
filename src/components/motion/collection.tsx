import AnimatedCover from "./animated-cover";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Heart, Play } from "lucide-react";
import { motionDesigns } from "@/lib/motion";

export default function MotionCollection({event="all",query="",bookmarks,limit,onlySaved=false}:{
   event?:string;limit?:number; query?:string;onlySaved?:boolean;
   bookmarks?:{ids:string[];toggle:(id:string)=>void}
 }) {
  const terms=query.toLowerCase().trim().split(/\s+/);
  const matches=motionDesigns.filter(item=>{
    if(event!=="all"&&item.event!==event)return false;
    if(onlySaved&&!bookmarks?.ids.includes(item.id))return false;
    const search=[item.name,item.description,item.audio,item.event,item.label,item.keywords,"invitation animation video mp4"].join(" ").toLowerCase();
    return terms.every(term=>search.includes(term));
  }).slice(0,limit);
  return <div className="mx-auto w-full max-w-5xl">
    {matches.length===0&&<p role="status" className="py-8 text-center">No matching videos. Try another occasion or search term.</p>}
    <ul className="grid gap-5 md:grid-cols-2">
      {matches.map(item=><li key={item.id} className="relative" data-template-family={item.id} data-template-id={item.id}>
        <Link href={"/templates/"+item.id} prefetch={false} className="group flex h-full items-center gap-4 rounded-3xl border border-[#e7d8cb] bg-[#fffdf9] p-3 text-[#36252a] shadow-sm transition-shadow hover:shadow-md sm:gap-6 sm:p-5">
          <div className="relative w-[35%] shrink-0 overflow-hidden rounded-2xl">
            <Image src={item.poster} alt={item.alt} width={480} height={854} unoptimized className="w-full"/>
            {item.sample&&<AnimatedCover design={item}/>}
            <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-black/65 px-2 py-1 text-xs text-white"><Play size={11} fill="currentColor" aria-hidden/>0:{item.duration}</span>
          </div>
          <div className="min-w-0">
            <p className="pr-8 text-xs font-semibold uppercase tracking-wide text-[#842b46]">{item.label} · Free</p>
            <h3 className="mt-2 font-display text-2xl site-heading-style leading-tight sm:text-3xl">{item.name}</h3>
            <p className="mt-2 text-sm text-[#665653] sm:text-base">{item.description}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[#842b46] group-hover:underline">Edit video <ArrowRight size={16} aria-hidden/></span>
          </div>
        </Link>
        {bookmarks&&<button type="button" aria-label={(bookmarks.ids.includes(item.id)?"Remove favorite ":"Favorite ")+item.name}
          aria-pressed={bookmarks.ids.includes(item.id)} title="Save design on this browser"
          onClick={()=>bookmarks.toggle(item.id)}
          className="absolute right-1 top-1 grid size-11 place-items-center rounded-full text-[#842b46] hover:bg-[#f8e9e7]">
          <Heart size={19} aria-hidden fill={bookmarks.ids.includes(item.id)?"currentColor":"none"}/>
        </button>}
      </li>)}
    </ul>
  </div>
}
