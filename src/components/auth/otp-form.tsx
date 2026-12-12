"use client";
import { useRouter } from "next/navigation";
import { trackFunnel } from "@/lib/customer-funnel";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { customerProfileStatus, sendEmailOtp, verifyEmailOtp } from "./otp-actions";
import ProfileForm from "./profile-form";
const INPUT = "w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-3 font-body text-body-md focus:border-champagne-gold focus:outline-none";
export default function OtpForm({ onVerified, initialProfile = false }: { onVerified?: () => void; initialProfile?: boolean }) {
  const router = useRouter();
  const [profile,setProfile] = useState(initialProfile);
  const [verified,setVerified] = useState(false);
  const [email,setEmail] = useState("");
  const [code,setCode] = useState("");
  const [sent,setSent] = useState(false);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [until,setUntil] = useState(0);
  const [remaining,setRemaining] = useState(0);
  const lock = useRef(false);
  useEffect(() => {
    if (!until) return;
    const tick = () => setRemaining(Math.max(0,Math.ceil((until-Date.now())/1000)));
    tick();
    const timer = window.setInterval(tick,1000);
    return () => window.clearInterval(timer);
  },[until]);
  async function send() {
    if (lock.current || remaining) return;
    lock.current=true; setBusy(true); setError("");
    try {
      const result=await sendEmailOtp(email);
      if (result.error) { setError(result.error); return; }
      setSent(true); setCode(""); setRemaining(60); setUntil(Date.now()+60000);
    } catch { setError("Unable to send a code. Please try again."); }
    finally { lock.current=false; setBusy(false); }
  }
  function finish() { if (onVerified) onVerified(); else { router.replace("/"); router.refresh(); } }
  async function continueVerified() {
    const status = await customerProfileStatus();
    if (status === "complete") { trackFunnel("login"); finish(); }
    else if (status === "incomplete") setProfile(true);
    else if (status === "guest") { setVerified(false); setSent(false); setCode(""); setError("Your session expired. Request a new code."); }
    else setError("Unable to load your profile. Please try again.");
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!sent) { await send(); return; }
    if (lock.current) return;
    lock.current=true; setBusy(true); setError("");
    try {
      if (!verified) {
        const result=await verifyEmailOtp(email,code);
        if (result.error) { setError(result.error); return; }
        setVerified(true);
      }
      await continueVerified();
    } catch { setError("Unable to verify the code. Please try again."); }
    finally { lock.current=false; setBusy(false); }
  }
  if (profile) return <ProfileForm onComplete={finish} />;
  return <form onSubmit={submit} aria-busy={busy} className="flex max-w-md flex-col gap-gutter-md">
    {!sent ? <div className="flex flex-col gap-1.5"><label htmlFor="otp-email" className="font-label text-label-md">Email address</label><input id="otp-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} disabled={busy} className={INPUT} /></div> :
    <><p className="font-body text-body-sm">Enter the verification code sent to <strong>{email}</strong>.</p><label htmlFor="otp-code" className="font-label text-label-md">Verification code</label><input id="otp-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required autoFocus value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,"").slice(0,6))} disabled={busy || verified} className={INPUT+" text-center text-2xl tracking-[0.5em]"} /></>}
    {error && <p role="alert" className="font-body text-body-sm text-light-error">{error}</p>}
    <button type="submit" disabled={busy || (sent && code.length!==6) || (!sent && remaining>0)} className="rounded-full bg-light-primary px-gutter-xl py-3 font-label text-label-lg text-light-on-primary disabled:opacity-60">{busy ? "Please wait…" : verified ? "Try again" : sent ? "Verify & Continue" : "Send verification code"}</button>
    {sent && !verified ? <div className="flex flex-wrap justify-between gap-2 font-label text-label-md"><button type="button" disabled={busy} onClick={()=>{setSent(false);setCode("");setError("");}} className="underline">Change email</button><button type="button" disabled={busy || remaining>0} onClick={()=>void send()} className="underline disabled:opacity-60">{remaining ? `Resend in ${remaining}s` : "Resend code"}</button></div> : !sent ? <p className="font-body text-body-sm text-light-on-surface-variant">No password needed. New accounts are created automatically when you verify your email.</p> : null}
  </form>;
}
