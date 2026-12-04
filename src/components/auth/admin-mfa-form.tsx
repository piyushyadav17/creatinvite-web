"use client";
import {useState,useRef,type FormEvent} from "react";
import {ShieldCheck} from "lucide-react";
import {beginAdminMfa,verifyAdminMfa} from "./admin-actions";
export default function AdminMfaForm(){
  const [factor,setFactor]=useState("");
  const [factors,setFactors]=useState<{id:string;name:string}[]>([]);
  const [qr,setQr]=useState("");
  const [secret,setSecret]=useState("");
  const [code,setCode]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const lock=useRef(false);
  async function start(){
    if(lock.current)return;lock.current=true;setBusy(true);setError("");
    try{
      const result=await beginAdminMfa();
      if(result.error){setError(result.error);return;}
      if(result.factors?.length){setFactors(result.factors);setFactor(result.factors[0].id);}
      else if(result.factorId){setFactor(result.factorId);setQr(result.qr||"");setSecret(result.secret||"");}
      else setError("Unable to load authenticator.");
    }catch{setError("Unable to load authenticator.");}
    finally{lock.current=false;setBusy(false);}
  }
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(lock.current)return;lock.current=true;setBusy(true);setError("");
    try{
      const result=await verifyAdminMfa(factor,code);
      if(result.success){setSecret("");setQr("");window.location.assign("/admin/dashboard");return;}
      setError(result.error||"Verification failed.");
    }catch{setError("Verification failed. Please try again.");}
    finally{lock.current=false;setBusy(false);}
  }
  const btn="w-full rounded-full bg-light-primary px-gutter-lg py-3 font-label text-label-lg text-light-on-primary disabled:opacity-60";
  return <div className="mt-gutter-lg flex flex-col gap-gutter-md">
    <div className="flex flex-col items-center gap-2 text-center"><ShieldCheck className="size-10 text-light-primary"/><h1 className="font-display text-display-md-mobile">Two-step verification</h1><p className="font-body text-body-sm text-light-on-surface-variant">Secure your administrator account with an authenticator app.</p></div>
    {!factor?<button className={btn} disabled={busy} onClick={()=>void start()}>{busy?"Loading…":"Continue to authenticator"}</button>:<form onSubmit={submit} className="flex flex-col gap-gutter-md">
      {secret && <div className="flex flex-col gap-3 rounded-xl border border-light-outline-variant p-3 text-center"><p className="font-body text-body-sm">Scan with Google Authenticator or another TOTP app. Keep the setup key private.</p>
        {/* Native img: Supabase returns a local data URI; no remote QR service. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {qr.startsWith("data:image/svg+xml") && <img src={qr} alt="Authenticator setup QR code" className="mx-auto size-48 bg-white p-2"/>}
        <details><summary className="cursor-pointer font-label text-label-md">Enter setup key manually</summary><code className="block break-all p-2 text-sm">{secret}</code></details>
        <p className="font-body text-body-sm">Enter the current code from your app to finish setup.</p></div>}
      {factors.length>1 && <label className="font-label text-label-md">Authenticator<select value={factor} onChange={e=>setFactor(e.target.value)} className="mt-2 w-full rounded-lg border p-3">{factors.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select></label>}
      <label className="font-label text-label-md">6-digit authenticator code<input className="mt-2 w-full rounded-lg border border-light-outline-variant p-3 text-center text-2xl tracking-[0.4em]" inputMode="numeric" autoComplete="one-time-code" required pattern="[0-9]{6}" maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,"").slice(0,6))} disabled={busy}/></label>
      <button className={btn} disabled={busy||code.length!==6}>{busy?"Verifying…":"Verify & open dashboard"}</button>
    </form>}
    {error && <p role="alert" className="font-body text-body-sm text-light-error">{error}</p>}
  </div>;
}
