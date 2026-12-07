"use client";
import {useConfirmation} from "@/components/confirmation-provider";
import {useRef,useState,useEffect} from "react";
import {toast} from "sonner";
import OtpForm from "@/components/auth/otp-form";
import {customerProfileStatus} from "@/components/auth/otp-actions";
import {saveInvitation,autosaveInvitation} from "@/lib/invitation-actions";
import {useDraftStore} from "@/lib/draft-store";
import {useRouter} from "next/navigation";
import {invitationLimitIssue} from "@/lib/invitation-limits";
function stableValue(value:unknown):unknown {
 if(Array.isArray(value))return value.map(stableValue);
 if(value&&typeof value==="object")return Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>[k,stableValue(v)]));
 return value;
}
function sameDraft(a:unknown,b:unknown){return JSON.stringify(stableValue(a))===JSON.stringify(stableValue(b));}
type Status=Awaited<ReturnType<typeof customerProfileStatus>>;
export default function FlowSaveButton({initialStatus,enableAutosave=false}:{initialStatus:Status;enableAutosave?:boolean}){
 const confirm=useConfirmation();
 const [status,setStatus]=useState(initialStatus),[busy,setBusy]=useState(false),[open,setOpen]=useState(false),[profile,setProfile]=useState(false);
 const [autoEnabled,setAutoEnabled]=useState(true),[autoMessage,setAutoMessage]=useState("");
 const lock=useRef(false);const router=useRouter();
 const hydrated=useDraftStore(s=>s.hydrated);
 const draft=useDraftStore(s=>s.draft);
 const saved=useDraftStore(s=>s.cloudSaved);
 const activeId=useDraftStore(s=>s.activeDraftId);
 const same=Boolean(saved&&saved.id===activeId&&sameDraft(saved.draft,draft));
 const [previousInitialStatus,setPreviousInitialStatus]=useState(initialStatus);
 if(previousInitialStatus!==initialStatus){setPreviousInitialStatus(initialStatus);setStatus(initialStatus);}
 useEffect(()=>{const refresh=()=>{void customerProfileStatus().then(setStatus);};window.addEventListener("focus",refresh);window.addEventListener("createinvite-auth-changed",refresh);return()=>{window.removeEventListener("focus",refresh);window.removeEventListener("createinvite-auth-changed",refresh);};},[]);
 useEffect(()=>{
  if(!enableAutosave||!autoEnabled||!hydrated||status!=="complete"||!saved||saved.id!==activeId||same||busy)return;
  const timer=window.setTimeout(async()=>{
   if(lock.current)return;
   const before=useDraftStore.getState();
   if(before.activeDraftId!==saved.id||before.cloudSaved?.updatedAt!==saved.updatedAt||before.draft!==draft)return;
   lock.current=true;setBusy(true);setAutoMessage("");
   try{
    const result=await autosaveInvitation(saved.id,draft,saved.updatedAt);
    const current=useDraftStore.getState();
    if(current.activeDraftId!==saved.id||current.cloudSaved?.updatedAt!==saved.updatedAt)return;
    if(result.item){current.setCloudSaved(result.item);setAutoMessage("");}
    else{setAutoEnabled(false);setAutoMessage(result.error||"Autosave paused. Your changes remain here.");}
   }catch{setAutoEnabled(false);setAutoMessage("Autosave paused. Your changes remain here.");}
   finally{lock.current=false;setBusy(false);}
  },1500);
  return ()=>window.clearTimeout(timer);
 },[enableAutosave,autoEnabled,hydrated,status,saved,activeId,same,busy,draft]);
 async function save(){
  const s=useDraftStore.getState();
  const id=s.activeDraftId&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s.activeDraftId)?s.activeDraftId:crypto.randomUUID();
  useDraftStore.setState({activeDraftId:id});
  const revision=s.cloudSaved?.id===id?s.cloudSaved:null;
  const result=revision?await autosaveInvitation(id,s.draft,revision.updatedAt):await saveInvitation(id,s.draft);
  if(!result.item){setAutoEnabled(false);setAutoMessage(result.error||"Unable to save invitation. Your working design is safe.");toast.error(result.error||"Unable to save invitation.");return;}
  if(useDraftStore.getState().activeDraftId===id)useDraftStore.getState().setCloudSaved(result.item);setAutoMessage("");setAutoEnabled(true);toast.success("Invitation saved to your account.");
 }
 async function run(verified=false){
  if(lock.current||!hydrated)return;
  const limitIssue=invitationLimitIssue(useDraftStore.getState().draft);if(limitIssue){toast.error(limitIssue.message);return;}
  if(autoMessage&&!verified&&!await confirm({title:"Retry saving?",description:"Your working design is safe. If a newer cloud version exists, it will not be overwritten. Save a device copy before reopening a newer account version.",confirmLabel:"Retry save"}))return;
  if(lock.current)return;
  lock.current=true;setBusy(true);
  try{
   const current=await customerProfileStatus();setStatus(current);
   if(current==="complete"){setOpen(false);await save();if(verified){window.dispatchEvent(new Event("createinvite-auth-changed"));router.refresh();}}
   else if(current==="guest"||current==="incomplete"){setProfile(current==="incomplete");setOpen(true);}
   else toast.error("Unable to check your account. Please try again.");
  }catch{toast.error("Unable to save. Your design is still available.");}finally{lock.current=false;setBusy(false);}
 }
 const label=busy?"Saving…":status==="guest"?"Save & Sign In":status==="incomplete"?"Complete profile & save":status==="error"?"Save invitation":same?"Saved":saved&&saved.id===activeId?"Save changes":"Save invitation";
 return <><div className="flex min-w-0 flex-col items-end"><button type="button" disabled={!hydrated||busy||(status==="complete"&&same)} onClick={()=>void run()} className="font-label text-label-md text-light-on-surface transition-colors hover:text-light-tertiary disabled:opacity-60">{label}</button>{autoMessage&&<span role="status" className="max-w-48 text-right text-xs text-light-error">{autoMessage}</span>}</div>{open&&<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onKeyDown={e=>{if(e.key==="Escape")setOpen(false);}}><section role="dialog" aria-modal="true" aria-labelledby="flow-save-title" className="max-h-[90vh] w-full max-w-md overflow-auto rounded-2xl bg-light-surface-container-lowest p-gutter-lg shadow-paper"><div className="mb-gutter-md flex items-center justify-between"><h2 id="flow-save-title" className="font-headline text-headline-md">Save your invitation</h2><button type="button" onClick={()=>setOpen(false)} aria-label="Close">✕</button></div><p className="mb-4 text-sm">Your current design will stay here.</p><OtpForm initialProfile={profile} onVerified={()=>{setOpen(false);void run(true);}}/></section></div>}</>;
}
