"use client";

import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {ArrowRight,Bookmark,FileText} from "lucide-react";
import {createSupabaseBrowserClient} from "@/lib/supabase/client";
import {listRecentInvitations} from "@/lib/invitation-actions";
import {readDeviceDraft} from "@/lib/device-draft";
import {useDraftStore,type SavedInvitation} from "@/lib/draft-store";
import {useConfirmation} from "@/components/confirmation-provider";
import {hasWorkingChanges} from "@/lib/confirm-new-design";

export default function RecentInvitations(){
 const router=useRouter();
 const confirm=useConfirmation();
 const hydrated=useDraftStore(s=>s.hydrated);
 const [items,setItems]=useState<SavedInvitation[]>([]);
 const [device,setDevice]=useState(false);
 const [unavailable,setUnavailable]=useState(false);
 const ownerId=useRef<string|null>(null);
 const version=useRef(0);
 useEffect(()=>{
  const client=createSupabaseBrowserClient();
  let active=true;
  let timer:number|undefined;
  const load=()=>{
   if(timer!==undefined)window.clearTimeout(timer);
   const seq=++version.current;
   timer=window.setTimeout(()=>{
    if(!active)return;
    setDevice(Boolean(readDeviceDraft()));
    if(!ownerId.current)return;
    void listRecentInvitations().then(result=>{
     if(!active||seq!==version.current)return;
     setItems(result.items||[]);
     setUnavailable(Boolean(result.error));
    }).catch(()=>{if(active&&seq===version.current){setItems([]);setUnavailable(true);}});
   },0);
  };
  const subscription=client?.auth.onAuthStateChange((_event,session)=>{
   const id=session?.user.id||null;
   if(ownerId.current!==id){
    ownerId.current=id;
    ++version.current;
    setItems([]);
    setUnavailable(false);
   }
   load();
  }).data.subscription;
  load();
  window.addEventListener("focus",load);
  window.addEventListener("storage",load);
  window.addEventListener("createinvite-auth-changed",load);
  return ()=>{active=false;++version.current;if(timer!==undefined)window.clearTimeout(timer);subscription?.unsubscribe();window.removeEventListener("focus",load);window.removeEventListener("storage",load);window.removeEventListener("createinvite-auth-changed",load);};
 },[]);
 async function resume(item:SavedInvitation){
  if(!hydrated||!ownerId.current)return;
  const expected=ownerId.current;
  if(hasWorkingChanges()&&useDraftStore.getState().activeDraftId!==item.id&&!await confirm({title:"Open saved invitation?",description:"Your current working design will be replaced. Saved copies will stay available.",confirmLabel:"Continue editing"}))return;
  if(ownerId.current!==expected)return;
  useDraftStore.getState().openCloudDraft(item);
  router.push("/editor");
 }
 if(!items.length&&!device&&!unavailable)return null;
 const button="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-light-primary px-4 py-2 text-sm font-medium text-light-on-primary";
 return <section aria-labelledby="recent-invitations-heading" className="border-b border-light-outline-variant bg-light-surface-container-lowest"><div className="mx-auto max-w-7xl px-gutter-md py-6 lg:px-gutter-xl">
 <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><p className="flex items-center gap-2 font-label text-label-sm text-light-tertiary"><Bookmark className="size-4" aria-hidden="true"/> Welcome back</p><h2 id="recent-invitations-heading" className="mt-1 font-display text-display-md-mobile">Your saved invitations</h2><p className="mt-1 text-sm text-light-on-surface-variant">Continue where you left off, or start something new.</p></div><Link href="/dashboard" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-light-outline px-4 text-sm">My invitations <ArrowRight className="size-4" aria-hidden="true"/></Link></div>
 <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{items.map(item=><article key={item.id} className="flex min-w-0 flex-col gap-3 rounded-xl border border-light-outline-variant bg-light-surface p-4 shadow-paper"><div className="flex min-w-0 items-start gap-3"><div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-gold-tint text-light-tertiary"><FileText className="size-5" aria-hidden="true"/></div><div className="min-w-0 flex-1"><h3 className="break-words font-headline text-headline-sm line-clamp-2">{item.draft.names||"Untitled invitation"}</h3><p className="text-sm capitalize text-light-on-surface-variant">{item.draft.event.replaceAll("-"," ")} · {item.status==="published"?"Published":"Draft"}</p></div></div><p className="text-xs text-light-on-surface-variant">Updated {new Date(item.updatedAt).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}</p><button type="button" disabled={!hydrated} onClick={()=>void resume(item)} className={button+" mt-auto disabled:opacity-50"}>Continue editing <ArrowRight className="size-4" aria-hidden="true"/></button></article>)}
 {device&&<article className="flex min-w-0 flex-col gap-3 rounded-xl border border-light-outline-variant bg-light-surface p-4 shadow-paper"><div className="flex items-start gap-3"><div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-gold-tint text-light-tertiary"><Bookmark className="size-5" aria-hidden="true"/></div><div><h3 className="font-headline text-headline-sm">Saved on this device</h3><p className="text-sm text-light-on-surface-variant">A browser copy is ready to resume.</p></div></div><p className="text-xs text-light-on-surface-variant">Available on this browser for up to 30 days.</p><Link href="/resume" className={button+" mt-auto"}>Resume invitation <ArrowRight className="size-4" aria-hidden="true"/></Link></article>}</div>
 {unavailable&&<p role="status" className="mt-3 text-sm text-light-on-surface-variant">Saved account invitations could not be loaded. <Link href="/dashboard" className="underline">Open My invitations</Link> to check your account.</p>}
 </div></section>;
}
