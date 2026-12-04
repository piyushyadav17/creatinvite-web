"use client";
import {toast} from "sonner";
export default function PublicLinkActions({slug}:{slug:string}){
 const url=()=>window.location.origin+"/i/"+slug;
 const btn="rounded-full border border-light-outline px-4 py-2 font-label text-label-md";
 return <div className="flex flex-wrap gap-2"><a className={btn} href={"/i/"+slug} target="_blank" rel="noreferrer">Open link</a><button type="button" className={btn} onClick={()=>void navigator.clipboard.writeText(url()).then(()=>toast.success("Link copied.")).catch(()=>toast.error("Unable to copy link."))}>Copy link</button><button type="button" className={btn} onClick={()=>window.open("https://wa.me/?text="+encodeURIComponent("You're invited! "+url()),"_blank","noopener,noreferrer")}>Share link on WhatsApp</button></div>;
}
