"use client";
import {useEffect,useState} from "react";
const eventAt="2028-02-14T18:00:00+05:30";
export default function DemoGuestActions(){
 const [now,setNow]=useState<number|null>(null),[response,setResponse]=useState("");
 useEffect(()=>{const tick=()=>setNow(Date.now());tick();const timer=setInterval(tick,1000);return()=>clearInterval(timer)},[]);
 const seconds=now===null?null:Math.max(0,Math.floor((Date.parse(eventAt)-now)/1000));
 const parts=seconds===null?[]:[Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60];
 const calendar="https://calendar.google.com/calendar/render?action=TEMPLATE&text=CreateInvite+sample+wedding&dates=20280214T123000Z%2F20280214T153000Z&details=Fictional+demo+event";
 return <><section className="rounded-2xl border bg-white p-5"><h2 className="font-headline text-headline-md">Countdown</h2>{seconds===null?<p>Loading countdown…</p>:<div className="my-4 grid grid-cols-4 gap-2">{parts.map((n,i)=><div key={i} className="rounded-lg bg-gold-tint p-2 text-center"><p className="font-headline text-headline-sm tabular-nums">{n}</p><p className="text-xs">{["Days","Hours","Minutes","Seconds"][i]}</p></div>)}</div>}<a href={calendar} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-full border px-4">Add sample to calendar</a></section><section className="rounded-2xl border bg-white p-5"><h2 className="font-headline text-headline-md">Try the RSVP</h2><p className="mt-2 text-sm">This is a demonstration. No guest response or personal information is collected.</p><div className="mt-3 flex flex-wrap gap-2">{["Attending","Maybe","Unable to attend"].map(v=><button key={v} type="button" aria-pressed={response===v} onClick={()=>setResponse(v)} className={"min-h-11 rounded-full border px-4 "+(response===v?"bg-light-primary text-light-on-primary":"bg-white")}>{v}</button>)}</div><p role="status" className="mt-3 text-sm">{response&&"Sample response selected: "+response+". Nothing was submitted."}</p></section></>;
}
