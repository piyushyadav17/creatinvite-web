"use client";
import {useState} from "react";
import Link from "next/link";
import {useDraftStore} from "@/lib/draft-store";
import {readDeviceDraft,saveDeviceDraft,clearDeviceDraft} from "@/lib/device-draft";
export default function DeviceDraftControls({mode}:{mode:"save"|"restore"}){
 const ready=useDraftStore(s=>s.hydrated);
 const [notice,setNotice]=useState("");
 const [restored,setRestored]=useState(false);
 const button="inline-flex min-h-11 items-center rounded-full border border-light-outline px-4 text-sm disabled:opacity-50";
 if(mode==="save")return <section className="rounded-xl border border-light-outline-variant p-4"><h2 className="font-headline text-headline-sm">Continue later without signing in</h2><p className="my-2 text-sm">Save a copy on this browser for up to 30 days. Anyone using this browser may access it. Avoid on shared devices.</p><button type="button" className={button} disabled={!ready} onClick={()=>{if(readDeviceDraft()&&!window.confirm("Replace the invitation previously saved on this device?"))return;setNotice(saveDeviceDraft(useDraftStore.getState().draft)?"Saved on this device. Open Resume invitation from the homepage later.":"Unable to save. Check the invitation details or browser storage.");}}>Save on this device</button><p role="status" className="mt-2 text-sm">{notice}</p></section>;
 return <section className="mx-auto max-w-3xl space-y-4 rounded-xl border p-5"><h1 className="font-display text-display-md-mobile">Resume an invitation</h1><p>Restore a copy previously saved on this browser. This replaces the current working design, not your cloud invitations.</p><div className="flex flex-wrap gap-2"><button type="button" className={button} disabled={!ready} onClick={()=>{const draft=readDeviceDraft();if(!draft){setNotice("No saved invitation found on this browser, or its 30-day storage period expired.");return;}if(!window.confirm("Restore the saved copy and replace your current working design?"))return;useDraftStore.setState({draft,activeDraftId:null,cloudSaved:null,seededTemplateId:draft.templateId,undoStack:[],redoStack:[]});setRestored(true);setNotice("Invitation restored.");}}>Restore saved copy</button><button type="button" className={button} onClick={()=>{if(window.confirm("Remove the saved copy from this browser?")){clearDeviceDraft();setNotice("Device copy removed.");}}}>Clear device copy</button>{restored&&<Link href="/editor" className={button}>Continue editing</Link>}</div><p role="status">{notice}</p><Link href="/create" className="underline">Create a new invitation</Link></section>;
}
