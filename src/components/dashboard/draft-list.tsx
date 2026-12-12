"use client";
import { trackFunnel } from "@/lib/customer-funnel";
import {useConfirmation} from "@/components/confirmation-provider";
import Link from "next/link";
import PublicLinkActions from "@/components/invitation/public-link-actions";
import {useState,useEffect,useRef,useCallback} from "react";
import {Sparkles,Trash2} from "lucide-react";
import {toast} from "sonner";
import {useDraftStore,type SavedInvitation} from "@/lib/draft-store";
import {listInvitations,saveInvitation,deleteSavedInvitation,publishInvitation,unpublishInvitation} from "@/lib/invitation-actions";
import DraftLoading from "@/components/draft-loading";
import InvitationCard from "@/components/invitation-card";
import OtpForm from "@/components/auth/otp-form";
import {customerProfileStatus} from "@/components/auth/otp-actions";
export default function DraftList(){
 const confirm=useConfirmation();
 const [items,setItems]=useState<SavedInvitation[]>([]);
 const [query,setQuery]=useState("");
 const [filter,setFilter]=useState<"all"|"draft"|"published">("all");
 const [applied,setApplied]=useState({query:"",filter:"all" as "all"|"draft"|"published"});
 const [state,setState]=useState<"loading"|"guest"|"incomplete"|"ready"|"error">("loading");
 const [page,setPage]=useState(0);
 const [more,setMore]=useState(false);
 const [busy,setBusy]=useState(false);
 const lock=useRef(false);
 const [error,setError]=useState("");
 const legacy=useDraftStore(s=>s.savedDrafts);
 const hydrated=useDraftStore(s=>s.hydrated);
 const load=useCallback(async(p:number,criteria:{query:string;filter:"all"|"draft"|"published"})=>{
  setState("loading");
  try{
   const status=await customerProfileStatus();
   if(status!=="complete"){setItems([]);setState(status==="error"?"error":status);return;}
   const result=await listInvitations(p,criteria.query,criteria.filter);
   if(!result.items){setError(result.error||"Unable to load invitations.");setState("error");return;}
   setItems(result.items);setApplied(criteria);setPage(p);setMore(Boolean(result.more));setState("ready");
  }catch{setState("error");}
 },[]);
 useEffect(()=>{const timer=window.setTimeout(()=>void load(0,{query:"",filter:"all"}),0);return ()=>window.clearTimeout(timer);},[load]);
 async function mutate(kind:"duplicate"|"remove"|"import"|"publish"|"unpublish",item:SavedInvitation){
  if(lock.current)return;
  if(kind==="remove"&&!await confirm({title:"Delete invitation?",description:item.status==="published"?"The public invitation link will stop working and the invitation, associated guest records and responses will be permanently deleted. This cannot be undone.":"This permanently deletes the saved invitation and associated guest records. This action cannot be undone.",confirmLabel:item.status==="published"?"Unpublish & delete":"Delete invitation",danger:true}))return;
  if(kind==="publish"&&!await confirm({title:"Publish invitation?",description:"Anyone with the link can view the saved invitation details, including RSVP contact text.",confirmLabel:"Publish invitation"}))return;
  if(kind==="unpublish"&&!await confirm({title:"Unpublish invitation?",description:"Guests will no longer be able to open the public link. Your saved design will remain in your account.",confirmLabel:"Unpublish",danger:true}))return;
  if(lock.current)return;
  lock.current=true;setBusy(true);
  try{
   const result=kind==="publish"?await publishInvitation(item.id):kind==="unpublish"?await unpublishInvitation(item.id):kind==="remove"?await deleteSavedInvitation(item.id,item.status==="published"):await saveInvitation(kind==="import"&&/^[0-9a-f-]{36}$/i.test(item.id)?item.id:crypto.randomUUID(),item.draft);
   if(result.error){toast.error(result.error);if(kind==="remove")await load(0,applied);return;}
   if(kind==="publish"&&item.status!=="published")trackFunnel("publish_invitation");
   if(kind==="import")trackFunnel("save_invitation");
   if(kind==="import"||kind==="remove")useDraftStore.getState().removeDraft(item.id);
   if(kind==="remove"&&useDraftStore.getState().cloudSaved?.id===item.id)useDraftStore.setState({cloudSaved:null});
   if(kind==="unpublish"&&useDraftStore.getState().cloudSaved?.id===item.id)useDraftStore.setState({cloudSaved:null});
   toast.success(kind==="publish"?"Invitation published.":kind==="unpublish"?"Invitation unpublished.":kind==="remove"?"Invitation deleted.":kind==="duplicate"?"Invitation duplicated.":"Invitation saved to your account.");
   await load(0,applied);
  }catch{toast.error("Unable to complete action. Try again.");}
  finally{lock.current=false;setBusy(false);}
 }
 if(state==="loading"||!hydrated)return <DraftLoading/>;
 if(state==="guest"||state==="incomplete")return <section className="mt-section-sm mx-auto max-w-md rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg"><h2 className="mb-4 font-headline text-headline-md">Sign in to view your invitations</h2><OtpForm initialProfile={state==="incomplete"} onVerified={()=>void load(0,applied)}/></section>;
 if(state==="error")return <section className="mt-section-sm rounded-xl border p-gutter-lg"><p role="alert">{error||"Unable to load invitations."}</p><button className="mt-3 underline" onClick={()=>void load(page,applied)}>Try again</button></section>;
 const visible=items;
 const btn="min-h-11 rounded-full border border-light-outline px-gutter-md py-2.5 font-label text-label-md disabled:opacity-60";
 return <>
 {legacy.length>0&&<section className="mt-gutter-lg rounded-xl border border-light-outline-variant p-gutter-md"><h2 className="font-headline text-headline-sm">Drafts from this browser</h2><p className="my-2 font-body text-body-sm">Choose which older local drafts to save to your account.</p>{legacy.map(item=><div key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-2"><span>{item.draft.names||"Untitled invitation"}</span><div className="flex flex-wrap gap-2"><button className={btn} disabled={busy} onClick={()=>void mutate("import",item)}>Save to account</button><button className={btn+" text-light-error"} disabled={busy} onClick={async()=>{if(await confirm({title:"Delete browser draft?",description:"Only this older browser draft will be removed. Account invitations will remain.",confirmLabel:"Delete",danger:true}))useDraftStore.getState().removeDraft(item.id);}}>Delete</button></div></div>)}</section>}
 <form onSubmit={e=>{e.preventDefault();void load(0,{query,filter});}} className="mt-6 flex flex-col gap-3 sm:flex-row"><input type="search" aria-label="Search invitation titles" placeholder="Search invitation titles" maxLength={120} value={query} onChange={e=>setQuery(e.target.value)} className="min-h-12 flex-1 rounded-lg border border-light-outline-variant px-4"/><select aria-label="Filter invitation status" value={filter} onChange={e=>setFilter(e.target.value as typeof filter)} className="min-h-12 rounded-lg border border-light-outline-variant px-4"><option value="all">All statuses</option><option value="draft">Drafts</option><option value="published">Published</option></select><button type="submit" disabled={busy} className={btn}>Search</button><button type="button" disabled={busy} className={btn} onClick={()=>{setQuery("");setFilter("all");void load(0,{query:"",filter:"all"});}}>Clear</button></form>
 
 {items.length===0&&(applied.query||applied.filter!=="all")?<p role="status" className="mt-6 rounded-xl border p-6 text-center">No invitations match your search.</p>:items.length===0?<section className="mt-section-sm flex flex-col items-center gap-gutter-md rounded-2xl border border-dashed border-light-outline-variant bg-light-surface-container-lowest px-gutter-lg py-section-sm text-center"><div className="flex size-16 items-center justify-center rounded-full bg-gold-tint text-light-tertiary"><Sparkles className="size-7"/></div><h2 className="font-headline text-headline-md">Your invitation list is ready</h2><p className="font-body text-body-md">Start with a template and save it to your account.</p><Link href="/create" className="rounded-full bg-light-primary px-gutter-xl py-3 text-light-on-primary">Create an invitation</Link></section>:<div className="mt-section-sm grid gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">{visible.map(item=><article key={item.id} className="flex flex-col gap-gutter-md rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md shadow-paper"><InvitationCard draft={item.draft} compact className="mx-auto w-full max-w-xs"/><div><h2 className="font-headline text-headline-sm">{item.draft.names||"Untitled invitation"}</h2><p className="font-label text-label-sm">{item.status==="published"?"Published":"Draft"}</p><p className="font-body text-body-sm text-light-on-surface-variant">Updated {new Date(item.updatedAt).toLocaleString()}</p></div><div className="flex flex-wrap gap-2"><Link href="/editor" onClick={()=>useDraftStore.getState().openCloudDraft(item)} className="rounded-full bg-light-primary px-gutter-md py-2.5 font-label text-label-md text-light-on-primary">Continue editing</Link><button className={btn} disabled={busy} onClick={()=>void mutate("duplicate",item)}>Duplicate</button>{item.status==="published"?<><button className={btn} disabled={busy} onClick={()=>void mutate("unpublish",item)}>Unpublish</button><button className={btn} disabled={busy} onClick={()=>void mutate("publish",item)}>Publish latest</button><button className={btn+" inline-flex items-center gap-2 text-light-error"} disabled={busy} onClick={()=>void mutate("remove",item)}><Trash2 className="size-4" aria-hidden="true"/>Delete</button></>:<><button className={btn} disabled={busy} onClick={()=>void mutate("publish",item)}>Publish</button><button className={btn+" inline-flex items-center gap-2 text-light-error"} disabled={busy} onClick={()=>void mutate("remove",item)}><Trash2 className="size-4" aria-hidden="true"/>Delete</button></>}</div><Link href={"/dashboard/guests/"+item.id} className={btn}>Guests, RSVP & analytics</Link>{item.slug&&<PublicLinkActions slug={item.slug}/>}</article>)}</div>}
 <div className="mt-gutter-lg flex items-center justify-between"><button disabled={busy||page===0} className={btn} onClick={()=>void load(page-1,applied)}>Previous</button><span>Page {page+1}</span><button disabled={busy||!more} className={btn} onClick={()=>void load(page+1,applied)}>Next</button></div>
 </>;
}
