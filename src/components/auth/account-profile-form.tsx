"use client";
import {useState,useRef,type FormEvent} from "react";
import {Pencil,CheckCircle2} from "lucide-react";
import {useRouter} from "next/navigation";
import {profileSchema,genderOptions,type ProfileInput} from "@/lib/profile-schema";
import {updateCustomerProfile} from "./profile-actions";
const field="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-3 font-body text-body-md focus:border-champagne-gold focus:outline-none disabled:opacity-60";
export default function AccountProfileForm({initial,email,verified}:{initial:ProfileInput;email:string;verified:boolean}){
  const [saved,setSaved]=useState(initial);
  const [values,setValues]=useState(initial);
  const [editing,setEditing]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [success,setSuccess]=useState(false);
  const lock=useRef(false);
  const router=useRouter();
  const dirty=Object.keys(values).some(k=>values[k as keyof ProfileInput]!==saved[k as keyof ProfileInput]);
  function change(key:keyof ProfileInput,value:string){setValues(v=>({...v,[key]:value}));setError("");}
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(lock.current||!editing)return;
    const parsed=profileSchema.safeParse(values);
    if(!parsed.success){setError(parsed.error.issues[0]?.message||"Check your details.");return;}
    lock.current=true;setBusy(true);setError("");setSuccess(false);
    try{
      const result=await updateCustomerProfile(parsed.data);
      if(!result.success){setError(result.error||"Unable to update your profile.");return;}
      setSaved(parsed.data);setValues(parsed.data);setEditing(false);setSuccess(true);router.refresh();
    }catch{setError("Unable to update your profile. Try again.");}
    finally{lock.current=false;setBusy(false);}
  }
  const displayGender=genderOptions.find(([key])=>key===saved.gender)?.[1]||"Not provided";
  return <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg shadow-paper">
    <div className="mb-gutter-lg flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-headline text-headline-md">Personal information</h2><p className="mt-1 font-body text-body-sm text-light-on-surface-variant">Manage your account details.</p></div>{!editing&&<button type="button" onClick={()=>{setEditing(true);setSuccess(false);}} className="inline-flex items-center gap-2 rounded-full border border-light-outline px-4 py-2 font-label text-label-md"><Pencil className="size-4"/> Edit profile</button>}</div>
    <form onSubmit={submit} aria-busy={busy} className="flex flex-col gap-gutter-md">
      <div className="grid gap-gutter-md sm:grid-cols-2">
        {([["firstName","First name",true,"given-name"],["lastName","Last name",false,"family-name"]] as const).map(([key,label,required,auto])=><label key={key} className="flex min-w-0 flex-col gap-2 font-label text-label-md">{label}{editing&&required?" *":""}{editing?<input className={field} value={values[key]} onChange={e=>change(key,e.target.value)} required={required} autoComplete={auto} maxLength={60} disabled={busy}/>:<span className="break-words rounded-lg bg-light-surface-container-low px-3 py-3 font-body text-body-md">{saved[key]||"Not provided"}</span>}</label>)}
        <div className="flex min-w-0 flex-col gap-2"><label className="font-label text-label-md">Email address</label><div className="break-all rounded-lg bg-light-surface-container-low px-3 py-3 font-body text-body-md">{email||"Not provided"}</div><span className="flex items-center gap-1 font-body text-body-sm text-light-on-surface-variant">{verified&&<CheckCircle2 className="size-4 text-emerald-600"/>}{verified?"Verified email · Read only":"Email not verified"}</span></div>
        <label className="flex min-w-0 flex-col gap-2 font-label text-label-md">Mobile number (optional){editing?<input className={field} type="tel" autoComplete="tel" maxLength={16} value={values.mobile} onChange={e=>change("mobile",e.target.value)} disabled={busy} placeholder="+919876543210"/>:<span className="break-words rounded-lg bg-light-surface-container-low px-3 py-3 font-body text-body-md">{saved.mobile||"Not provided"}</span>}</label>
      </div>
      {editing?<fieldset disabled={busy}><legend className="mb-2 font-label text-label-md">Gender *</legend><div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">{genderOptions.map(([key,label])=><label key={key} className={"flex items-center gap-2 rounded-lg border p-3 font-body text-body-sm "+(values.gender===key?"border-light-primary bg-gold-tint":"border-light-outline-variant")}><input type="radio" name="gender" required checked={values.gender===key} onChange={()=>change("gender",key)}/>{label}</label>)}</div></fieldset>:<div className="flex flex-col gap-2"><span className="font-label text-label-md">Gender</span><span className="rounded-lg bg-light-surface-container-low px-3 py-3 font-body text-body-md">{displayGender}</span></div>}
      {error&&<p role="alert" className="font-body text-body-sm text-light-error">{error}</p>}
      {success&&<p role="status" className="flex items-center gap-2 font-body text-body-sm text-emerald-700"><CheckCircle2 className="size-4"/> Profile updated successfully.</p>}
      {editing&&<div className="flex flex-wrap gap-3"><button type="submit" disabled={busy||!dirty||!values.firstName.trim()||!values.gender} className="rounded-full bg-light-primary px-gutter-lg py-3 font-label text-label-md text-light-on-primary disabled:opacity-60">{busy?"Saving…":"Save changes"}</button><button type="button" disabled={busy} onClick={()=>{setValues(saved);setEditing(false);setError("");}} className="rounded-full border border-light-outline px-gutter-lg py-3 font-label text-label-md disabled:opacity-60">Cancel</button></div>}
    </form>
  </section>;
}
