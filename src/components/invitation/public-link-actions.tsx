"use client";
import { trackFunnel } from "@/lib/customer-funnel";

import {useState} from "react";
import {toast} from "sonner";
import CopyTextButton from "@/components/copy-text-button";
import {publicInvitationUrl,whatsappUrl} from "@/lib/invitation-sharing";

export default function PublicLinkActions({slug}:{slug:string}) {
  const [lang,setLang] = useState<"en"|"hi">("en");
  const [phone,setPhone] = useState("");
  const [message,setMessage] = useState("");
  const url = publicInvitationUrl(slug);
  if (!url) return null;
  const text = (message.trim() ? message.trim()+" " : lang === "hi" ? "आप सादर आमंत्रित हैं! कृपया निमंत्रण देखें: " : "You're warmly invited! View your invitation: ")+url;
  const destination = whatsappUrl(text,phone);
  const btn = "inline-flex min-h-11 items-center justify-center rounded-full border border-light-outline px-4 py-2 font-label text-label-md";
  return <div className="flex flex-col gap-2">
    <label className="text-sm">Sharing language <select className="ml-2 rounded-lg border p-2" value={lang} onChange={e => setLang(e.target.value === "hi" ? "hi" : "en")}><option value="en">English</option><option value="hi">हिन्दी</option></select></label>
    <label className="text-sm">Recipient phone (optional, country code)<input className="mt-1 block w-full rounded-lg border px-3 py-2" type="tel" value={phone} maxLength={30} onChange={e => setPhone(e.target.value)} placeholder="+91 9876543210" aria-invalid={!destination} /></label>
    {!destination && <p role="alert" className="text-sm text-light-error">Enter a valid international phone number, or leave it empty to choose a chat in WhatsApp.</p>}
    <label className="text-sm">Personal message (optional)<textarea maxLength={1000} value={message} onChange={e => setMessage(e.target.value)} placeholder="Write your own invitation message" className="mt-1 block w-full rounded-lg border px-3 py-2" rows={2}/></label>
    <div className="flex flex-wrap gap-2">
      <a className={btn} href={url} target="_blank" rel="noopener noreferrer">Open link</a>
      <CopyTextButton onCopied={()=>trackFunnel("copy_invitation_link")} text={url} label="Copy link" success="Link copied." className={btn} />
      <a className={btn} href={destination || undefined} aria-disabled={!destination} onClick={e => {if(!destination)e.preventDefault();else trackFunnel("share_whatsapp");}}>WhatsApp</a>
      <CopyTextButton text={text} className={btn} />
      <button type="button" className={btn} onClick={async () => {
        try {
          if (navigator.share) await navigator.share({text});
          else toast.info("Use Copy message, then paste it into your preferred app.");
        } catch(e) {
          if (!(e instanceof DOMException && e.name === "AbortError")) toast.error("Unable to share. Use Copy message instead.");
        }
      }}>More sharing options</button>
    </div>
  </div>;
}
