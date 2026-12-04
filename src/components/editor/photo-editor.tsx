"use client";
import Image from "next/image";
import {useRef,useState} from "react";
import {toast} from "sonner";
import {compressPhoto} from "@/lib/compress-photo";
import {uploadInvitationPhoto} from "@/lib/photo-actions";
import {customerProfileStatus} from "@/components/auth/otp-actions";
import OtpForm from "@/components/auth/otp-form";
import {useDraftStore,type InvitationDraft} from "@/lib/draft-store";
export default function PhotoEditor({draft,update}:{draft:InvitationDraft;update:(p:Partial<InvitationDraft>)=>void}){
 const [busy,setBusy]=useState(false),[auth,setAuth]=useState(false),[profile,setProfile]=useState(false);
 const lock=useRef(false),pending=useRef<Blob|null>(null);
 const photos=draft.photos||[];
 async function upload(blob:Blob){
 const status=await customerProfileStatus();
 if(status!=="complete"){if(status==="error")throw new Error("Unable to check account.");pending.current=blob;setProfile(status==="incomplete");setAuth(true);return;}
 const form=new FormData();form.append("photo",blob,"photo.webp");
 const result=await uploadInvitationPhoto(form);if(!result.path)throw new Error(result.error||"Upload failed.");
 const current=useDraftStore.getState().draft.photos||[];
 if(current.length>=6)throw new Error("Six photo limit reached.");
 update({photos:[...current,result.path]});toast.success("Optimized photo added.");
 }
 async function run(file:File|Blob,compressed=false){if(lock.current)return;lock.current=true;setBusy(true);try{await upload(compressed?file:await compressPhoto(file as File));}catch(e){toast.error(e instanceof Error?e.message:"Upload failed.");}finally{lock.current=false;setBusy(false);}}
 return <section className="flex flex-col gap-3"><h3 className="font-label text-label-sm uppercase tracking-widest text-light-tertiary">Personal photos</h3><p className="font-body text-body-sm">Up to six photos. Compressed automatically before upload. Photos stay private until published.</p><div className="grid grid-cols-3 gap-2">{photos.map((path,i)=><div key={path} className="min-w-0"><Image src={"/api/invitation-photo/"+path} alt={"Photo "+(i+1)} width={160} height={160} unoptimized className="aspect-square w-full rounded-lg object-cover"/><button type="button" disabled={busy} className="mt-1 text-sm underline" onClick={()=>update({photos:photos.filter((_,j)=>i!==j)})}>Remove</button></div>)}</div><label className="cursor-pointer rounded-full border border-light-outline px-4 py-3 text-center font-label text-label-md">{busy?"Optimizing / uploading…":"Add photo"}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy||photos.length>=6} className="sr-only" onChange={e=>{const file=e.target.files?.[0];e.target.value="";if(file)void run(file);}}/></label>{auth&&<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"><section role="dialog" aria-modal="true" aria-label="Sign in to upload" className="max-h-[90vh] w-full max-w-md overflow-auto rounded-xl bg-light-surface p-5"><button type="button" className="mb-3 underline" onClick={()=>{pending.current=null;setAuth(false);}}>Cancel</button><OtpForm initialProfile={profile} onVerified={()=>{setAuth(false);const blob=pending.current;pending.current=null;if(blob)void run(blob,true);}}/></section></div>}</section>;
}
