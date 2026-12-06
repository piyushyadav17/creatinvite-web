"use client";
import {useState} from "react";
import {toast} from "sonner";
export default function PublicLinkActions({slug}:{slug:string}){
 const [lang,setLang]=useState<"en"|"hi">("en");
 const [phone,setPhone]=useState("");
 const [message,setMessage]=useState("");
 const url=()=>window.location.origin+"/i/"+slug;
 const text=()=> (message.trim() ? message.trim()+" " : lang==="hi"?"आप सादर आमंत्रित हैं! कृपया निमंत्रण देखें: ":"You're warmly invited! View your invitation: ")+url();
 const btn="min-h-11 rounded-full border border-light-outline px-4 py-2 font-label text-label-md";
 return <div className="flex flex-col gap-2"><label className="text-sm">Sharing language <select className="ml-2 rounded-lg border p-2" value={lang} onChange={e=>setLang(e.target.value==="hi"?"hi":"en")}><option value="en">English</option><option value="hi">हिन्दी</option></select></label><label className="text-sm">Recipient phone (optional, country code)<input className="mt-1 block w-full rounded-lg border px-3 py-2" type="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+91 9876543210"/></label><label className="text-sm">Personal message (optional)<textarea maxLength={1000} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Write your own invitation message" className="mt-1 block w-full rounded-lg border px-3 py-2" rows={2}/></label><div className="flex flex-wrap gap-2"><a className={btn} href={"/i/"+slug} target="_blank" rel="noreferrer">Open link</a><button type="button" className={btn} onClick={()=>void navigator.clipboard.writeText(url()).then(()=>toast.success("Link copied.")).catch(()=>toast.error("Unable to copy link."))}>Copy link</button><button type="button" className={btn} onClick={()=>{const n=phone.replace(/[+\s()-]/g,"");if(n&&!/^[1-9][0-9]{6,14}$/.test(n)){toast.error("Enter a valid international phone number.");return;}window.open("https://wa.me/"+n+"?text="+encodeURIComponent(text()),"_blank","noopener,noreferrer");}}>WhatsApp</button><button type="button" className={btn} onClick={async()=>{try{if(navigator.share)await navigator.share({text:text()});else{await navigator.clipboard.writeText(text());toast.success("Message copied.");}}catch(e){if(!(e instanceof DOMException&&e.name==="AbortError"))toast.error("Unable to share.");}}}>More sharing options</button></div></div>;
}
