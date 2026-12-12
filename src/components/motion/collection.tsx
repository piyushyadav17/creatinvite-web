import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Heart, Play } from "lucide-react";
import { motionDesigns } from "@/lib/motion";

export default function MotionCollection({event="all",query="",bookmarks,onlySaved=false}:{
   event?:string; query?:string;onlySaved?:boolean;
   bookmarks?:{ids:string[];toggle:(id:string)=>void}
 }) {
  if(event!=="all" && event!=="wedding")return (
    <section className="my-6 rounded-2xl border border-light-outline-variant bg-white p-6 text-center">
      <h2 className="font-headline text-headline-md">No video invitations for this occasion yet</h2>
      <p className="mt-2 text-light-on-surface-variant">Wedding videos are available now. You can still open invitations you saved earlier.</p>
      <div className="mt-3 flex flex-wrap justify-center gap-4">
        <Link href="/templates" className="py-3 font-bold underline">Browse wedding videos</Link>
        <Link href="/dashboard" className="py-3 underline">My invitations</Link>
      </div>
    </section>
  );
  const matches=motionDesigns.filter(item=>!onlySaved||bookmarks?.ids.includes(item.id)).filter(item=>query.toLowerCase().trim().split(/\s+/).every(term=>
    (item.name+" "+item.description+" "+item.audio+" wedding invitation animation video mp4 शादी विवाह").toLowerCase().includes(term)));
  return <div className="mx-auto w-full max-w-5xl">
    {matches.length===0&&<p role="status" className="py-8 text-center">No matching videos. Try “Royal Baraat” or “Ivory Garden”.</p>}
    <ul className="grid gap-5 md:grid-cols-2">
      {matches.map(item=><li key={item.id} className="relative" data-template-family={item.id} data-template-id={item.id}>
        <Link href={"/templates/"+item.id} prefetch={false} className="group flex h-full items-center gap-4 rounded-3xl border border-[#e7d8cb] bg-[#fffdf9] p-3 text-[#36252a] shadow-sm transition-shadow hover:shadow-md sm:gap-6 sm:p-5">
          <div className="relative w-[35%] shrink-0 overflow-hidden rounded-2xl">
            <Image src={item.poster} alt={item.alt} width={480} height={854} unoptimized className="w-full"/>
            <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-black/65 px-2 py-1 text-xs text-white"><Play size={11} fill="currentColor" aria-hidden/>0:35</span>
          </div>
          <div className="min-w-0">
            <p className="pr-8 text-xs font-semibold uppercase tracking-wide text-[#842b46]">{item.audio} · Free</p>
            <h3 className="mt-2 font-display text-2xl font-semibold leading-tight sm:text-3xl">{item.name}</h3>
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
