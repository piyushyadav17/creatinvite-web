"use client";

import {trackFunnel} from "@/lib/customer-funnel";
import Image from "next/image";
import { Play, Pause, RotateCcw, Download } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { motionDesigns, type MotionDesign } from "@/lib/motion";
import { art, demo } from "../../../public/motion/art.js";
import { locationData, makeQr, saveFile, scenes, sceneTime, type Scene, type Details } from "./tools";
import { guestInvite } from "./guest";
import styles from "./studio.module.css";

function loadFonts(){
  return Promise.all(["16px Swash","16px Script","16px Lora","bold 16px Lora","italic 16px Lora"].map(font=>document.fonts.load(font)));
}

export default function Studio({ initial }: {initial: MotionDesign}) {
  const [design,setDesign]=useState(initial);
  const [scene,setScene]=useState<Scene>("Wedding");
  const [draft,setDraft]=useState<Details>(demo);
  const [music,setMusic]=useState(true);
  const [playing,setPlaying]=useState(false);
  const [status,setStatus]=useState("");
  const [active,setActive]=useState<"mp4"|"html"|null>(null);
  const started=useRef(false);
  const autoDate=useRef(true);
  const job=useRef<AbortController|null>(null);
  const video=useRef<HTMLVideoElement>(null);
  const canvas=useRef<HTMLCanvasElement>(null);
  const seek=useRef<HTMLInputElement>(null);
  const counter=useRef<HTMLSpanElement>(null);
  const garden=design.clip==="garden";
  const url="/motion/"+design.clip+".mp4";
  const location=locationData(draft);
  const sound=music&&!garden;

  useEffect(()=>()=>job.current?.abort(),[]);
  useEffect(()=>{
    const v=video.current!;
    const ctx=canvas.current!.getContext("2d")!;
    const qr=garden||!location?null:makeQr(location);
    let frame=0,disposed=false;
    function paint(){
      if(disposed||v.readyState<2||v.seeking)return;
      ctx.drawImage(v,0,0,ctx.canvas.width,ctx.canvas.height);
      art(ctx,v.currentTime,draft,design.clip,qr);
      if(seek.current)seek.current.value=String(v.currentTime);
      if(counter.current)counter.current.textContent="0:"+String(Math.floor(v.currentTime)).padStart(2,"0")+" / 0:35";
    }
    function loop(){cancelAnimationFrame(frame);paint();if(!disposed&&!v.paused)frame=requestAnimationFrame(loop)}
    v.addEventListener("play",loop);
    v.addEventListener("seeked",paint);
    v.addEventListener("loadeddata",paint);
    // Cached video metadata can arrive before hydration.
    if(v.readyState>=1&&v.currentTime===0&&v.paused&&scene==="Wedding")v.currentTime=17;
    loop();
    loadFonts().then(paint).catch(()=>setStatus("A font failed to load. Refresh before exporting."));
    return ()=>{
      disposed=true;cancelAnimationFrame(frame);
      v.removeEventListener("play",loop);v.removeEventListener("seeked",paint);v.removeEventListener("loadeddata",paint);
    };
  },[draft,design,garden,location,scene]);

  function play(){
    video.current?.play().catch((error:Error)=>{if(error.name!=="AbortError")setStatus("Tap Play to start the invitation.")});
  }
  function jump(t:number){
    const v=video.current!;
    v.pause();
    v.currentTime=Math.min(t,v.duration||35);
  }
  function show(next:Scene){
    setScene(next);jump(sceneTime(next,garden));
    if(next==="Opening")play();
  }
  function change(key:keyof Details,value:string){
    if(!started.current){trackFunnel("select_template");trackFunnel("start_customization");started.current=true}
    const patch:Partial<Details>={[key]:value};
    if(key==="first")autoDate.current=false;
    if(key==="date"&&value&&autoDate.current){
      const previous=new Date(value+"T00:00:00Z");
      previous.setUTCDate(previous.getUTCDate()-1);
      patch.first=previous.toISOString().slice(0,10);
    }
    setDraft({...draft,...patch});setStatus("");jump(sceneTime(scene,garden));
  }
  function validate():[Scene,string]|null{
    if(!draft.bride.trim()||!draft.groom.trim()||!draft.venue.trim()||!draft.address.trim()||!draft.date||!draft.time||draft.date<"1900-01-01"||draft.date>"2199-12-31")
      return ["Wedding","Enter both names, a valid wedding date, time, venue and address."];
    if(!garden){
      if(draft.pre.trim()&&(!draft.first||draft.first>draft.date))return ["Events","Choose a pre-wedding date on or before the wedding."];
      if(!draft.post.trim()||[draft.pre,draft.post].some(s=>s.split("\n").length>4||s.split("\n").some(line=>line.length>42)))
        return ["Events","Add your wedding events. Use up to four lines per day, with 42 characters per line."];
    }
    if(!draft.family.trim()||!location)return ["Family","Enter a family name and use a valid Google Maps link or leave the link blank."];
    return null;
  }
  async function download(kind:"mp4"|"html"){
    if(job.current){job.current.abort();return}
    const error=validate();
    if(error){show(error[0]);setStatus(error[1]);return}
    const controller=new AbortController();
    const {signal}=controller;
    job.current=controller;video.current?.pause();setActive(kind);setStatus("Preparing invitation…");
    try{
      await loadFonts();
      const response=await fetch(url,{signal});
      if(!response.ok)throw Error("Video unavailable");
      const blob=await response.blob();
      const qr=garden?null:makeQr(location);
      const data=kind==="html"?await guestInvite(blob,design.clip,draft,sound,qr,signal)
        :await (await import("./export.js")).movie(blob,design.clip,draft,sound,(p:number)=>setStatus("Creating MP4 · "+p+"%"),signal,qr);
      signal.throwIfAborted();
      saveFile(data,design.id+"."+kind);trackFunnel("download_invitation");
      setStatus(kind==="html"?"Open the downloaded HTML invitation in a browser.":"MP4 ready. Check your downloads.");
    }catch{
      setStatus(signal.aborted?"Download cancelled.":kind==="mp4"?"MP4 export failed. Try the latest desktop Chrome or download the animated invite.":"Download failed. Check your connection and try again.");
    }finally{job.current=null;setActive(null)}
  }
  function field(name:keyof Details,label:string,maxLength:number,type="text",wide=false){
    const props={name,value:draft[name],maxLength,onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>)=>change(name,e.target.value)};
    return <label className={wide?styles.wide:undefined}>{label}
      {type==="textarea"?<textarea {...props} rows={3}/>:<input {...props} type={type} max={name==="first"?draft.date:undefined}/>}
    </label>
  }
  const toggle=()=>playing?video.current?.pause():play();
  return <main className={styles.studio}>
    <div className={styles.layout}>
      <section className={styles.stage} aria-label="Invitation preview">
        <video ref={video} src={url} playsInline hidden muted={!sound} preload="auto"
          onLoadedMetadata={e=>{e.currentTarget.currentTime=sceneTime(scene,garden);if(seek.current)seek.current.max=String(e.currentTarget.duration)}}
          onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setStatus("The video could not load. Please refresh and try again.")}/>
        <canvas ref={canvas} width={garden?810:720} height={garden?1440:1280} onClick={toggle} aria-label={design.name+" wedding invitation"}/>
        <div className={styles.controls}>
          <button aria-label={playing?"Pause":"Play"} onClick={toggle}>{playing?<Pause size={17} fill="currentColor"/>:<Play size={17} fill="currentColor"/>}</button>
          <input ref={seek} aria-label="Seek invitation" type="range" min="0" max="35" step=".01" defaultValue="17" onChange={e=>jump(+e.target.value)}/>
          <span ref={counter}>0:17 / 0:35</span>
          <button onClick={()=>{jump(0);play()}}><RotateCcw size={13}/> Start over</button>
        </div>
      </section>
      <section className={styles.work}>
        <p>Video &amp; animation</p><h1>Your wedding invitation</h1>
        <fieldset disabled={!!active}>
          <div className={styles.themes}>
            {motionDesigns.map(item=><button key={item.id} aria-pressed={item.id===design.id} onClick={()=>{
              if(item.id===design.id)return;
              video.current?.pause();setPlaying(false);setScene("Wedding");setDesign(item);setStatus("");
              const path="/templates/"+item.id;
              window.history.replaceState(null,"",path);
              const canonical=document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
              if(canonical)canonical.href=new URL(path,canonical.href).href;
              document.title=item.name+" Wedding Video Invitation | CreateInvite.in";
            }}>
              <Image unoptimized src={item.poster} alt={item.alt} width={52} height={72}/>
              <span>{item.name}<small>35 sec · {item.audio}</small></span>
            </button>)}
          </div>
          <nav aria-label="Preview scene">{scenes.filter(s=>s!==(garden?"Events":"Initials")).map(s=>
            <button key={s} aria-pressed={s===scene} onClick={()=>show(s)}>{s}</button>)}</nav>
          <div className={styles.grid}>
            {scene==="Wedding"&&<>
              {field("bride","Bride",24)}{field("groom","Groom",24)}
              {field("date","Wedding date",10,"date")}{field("time","Time",5,"time")}
              {field("venue","Venue",44,"text",true)}{field("address","Address",66,"text",true)}
            </>}
            {scene==="Opening"&&<p className={styles.wide}>{design.description}</p>}
            {scene==="Events"&&<>
              {field("first","Pre-wedding date",10,"date",true)}
              {field("pre","Pre-wedding events",170,"textarea",true)}
              {field("post","Wedding day events",170,"textarea",true)}
              <p className={styles.wide}>Enter up to four events per day. Clear the pre-wedding events for a one-day schedule.</p>
            </>}
            {scene==="Family"&&<>
              {field("family","Family names, without “Family”",36,"text",true)}
              {field("map","Google Maps link (optional)",120,"url",true)}
              <p className={styles.wide}>Leave the link blank to search by venue and address. {garden?"Directions appear in the animated invite.":"The venue QR code updates automatically."}</p>
              {location?<a className="underline" target="_blank" rel="noopener noreferrer" href={location}>Check location ↗</a>:<p className={styles.wide}>Paste a valid HTTPS Google Maps link.</p>}
            </>}
            {scene==="Initials"&&<p className={styles.wide}>Your monogram updates when you change the names in the Wedding tab.</p>}
          </div>
          {!garden&&<label className={styles.music}><input type="checkbox" checked={music} onChange={e=>setMusic(e.target.checked)}/>Include original music</label>}
        </fieldset>
        <div className={styles.actions}>
          {(["mp4","html"] as const).map(k=><button key={k} disabled={!!active&&active!==k} onClick={()=>download(k)}>
            {active===k?"Cancel":<>{k==="mp4"?"Download MP4":"Animated invite"} <Download size={15}/></>}
          </button>)}
        </div>
        <p role="status">{status}</p>
        <p>Share the MP4 on WhatsApp or download an interactive HTML invitation with directions. Edits stay in this tab.</p>
      </section>
    </div>
  </main>
}
