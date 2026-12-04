"use client";
import {useEffect,useState} from "react";
import {CalendarPlus,Share2,Copy} from "lucide-react";
export default function PublicEventActions({slug,eventAt}:{slug:string;eventAt?:string}){
 const [now,setNow]=useState<number|null>(null);const [notice,setNotice]=useState("");
 useEffect(()=>{if(!eventAt)return;const tick=()=>setNow(Date.now());tick();const timer=setInterval(tick,1000);return()=>clearInterval(timer);},[eventAt]);
 const seconds=now!==null&&eventAt?Math.max(0,Math.floor((Date.parse(eventAt)-now)/1000)):null;
 const parts=seconds===null?[]:[Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60];
 const labels=["Days","Hours","Minutes","Seconds"];
 const btn="inline-flex items-center justify-center gap-2 rounded-full border border-light-outline px-4 py-3 font-label text-label-md";
 return <><section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md">
 {eventAt&&<><h2 className="font-headline text-headline-md">Countdown</h2>{seconds===null?<p className="py-4">Loading countdown…</p>:seconds===0?<p className="py-4">The event has started.</p>:<div className="my-4 grid grid-cols-4 gap-2">{parts.map((n,i)=><div key={i} className="min-w-0 rounded-lg bg-gold-tint p-2 text-center"><p className="font-headline text-headline-sm tabular-nums">{String(n).padStart(2,"0")}</p><p className="text-xs">{labels[i]}</p></div>)}</div>}<a href={"/i/"+slug+"/calendar"} className={btn}><CalendarPlus className="size-4"/> Add to calendar</a><div className="my-4 border-t border-light-outline-variant"/></>}
 <h2 className="font-headline text-headline-sm">Share this invitation</h2><div className="mt-3 flex flex-wrap gap-2"><button className={btn} onClick={()=>window.open("https://wa.me/?text="+encodeURIComponent("You're invited! "+window.location.origin+"/i/"+slug),"_blank","noopener,noreferrer")}><Share2 className="size-4"/> WhatsApp</button><button className={btn} onClick={async()=>{try{await navigator.clipboard.writeText(window.location.origin+"/i/"+slug);setNotice("Link copied.");}catch{setNotice("Unable to copy. Copy the URL from your browser.");}}}><Copy className="size-4"/> Copy link</button></div><p role="status" className="mt-2 text-sm">{notice}</p></section></>;
}
