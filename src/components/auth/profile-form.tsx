"use client";
import { trackFunnel } from "@/lib/customer-funnel";
import { useRef,useState,type FormEvent } from "react";
import { completeCustomerProfile } from "./otp-actions";
const INPUT="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-3 font-body text-body-md focus:border-champagne-gold focus:outline-none";
export default function ProfileForm({onComplete}:{onComplete:()=>void}) {
  const [firstName,setFirstName]=useState("");
  const [lastName,setLastName]=useState("");
  const [mobile,setMobile]=useState("");
  const [gender,setGender]=useState("");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const lock=useRef(false);
  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault(); if(lock.current)return;
    lock.current=true;setBusy(true);setError("");
    try {
      const result=await completeCustomerProfile({firstName,lastName,mobile,gender});
      if(result.error){setError(result.error);return;}
      trackFunnel("sign_up");
      onComplete();
    } catch {setError("Unable to save your profile. Please try again.");}
    finally {lock.current=false;setBusy(false);}
  }
  return <form onSubmit={submit} aria-busy={busy} className="flex max-w-md flex-col gap-gutter-md">
    <div><h2 className="font-headline text-headline-md">Complete your profile</h2><p className="mt-2 font-body text-body-sm text-light-on-surface-variant">Tell us a little about yourself to get started.</p></div>
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="flex flex-col gap-1.5 font-label text-label-md">First name <span className="sr-only">(required)</span><input className={INPUT} required autoComplete="given-name" maxLength={60} value={firstName} onChange={e=>setFirstName(e.target.value)} disabled={busy} placeholder="First name *"/></label>
      <label className="flex flex-col gap-1.5 font-label text-label-md">Last name (optional)<input className={INPUT} autoComplete="family-name" maxLength={60} value={lastName} onChange={e=>setLastName(e.target.value)} disabled={busy} placeholder="Last name"/></label>
    </div>
    <label className="flex flex-col gap-1.5 font-label text-label-md">Mobile number (optional)<input className={INPUT} type="tel" inputMode="tel" autoComplete="tel" maxLength={16} value={mobile} onChange={e=>setMobile(e.target.value)} disabled={busy} placeholder="e.g. +919876543210"/></label>
    <fieldset disabled={busy} className="flex flex-col gap-2"><legend className="mb-2 font-label text-label-md">Gender *</legend><div className="grid grid-cols-2 gap-2">{[["male","Male"],["female","Female"],["other","Other"],["prefer_not_to_say","Prefer not to say"]].map(([value,label])=><label key={value} className={"flex items-center gap-2 rounded-lg border p-3 font-body text-body-sm "+(gender===value?"border-light-primary bg-gold-tint":"border-light-outline-variant")}><input required type="radio" name="gender" value={value} checked={gender===value} onChange={()=>setGender(value)} />{label}</label>)}</div></fieldset>
    {error && <p role="alert" className="font-body text-body-sm text-light-error">{error}</p>}
    <button type="submit" disabled={busy || !firstName.trim() || !gender} className="rounded-full bg-light-primary px-gutter-xl py-3 font-label text-label-lg text-light-on-primary disabled:opacity-60">{busy?"Saving…":"Continue"}</button>
    <p className="font-body text-body-sm text-light-on-surface-variant">Your details are stored privately in your account.</p>
  </form>;
}
