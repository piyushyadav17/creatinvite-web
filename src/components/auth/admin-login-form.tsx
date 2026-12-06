"use client";

import { useState, useRef, type FormEvent } from "react";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { adminSignIn } from "./admin-actions";

const field = "w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest py-3 pl-11 pr-11 font-body text-body-md focus:border-champagne-gold focus:outline-none";

export default function AdminLoginForm() {
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const form = new FormData(event.currentTarget);
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      const result = await adminSignIn(form);
      if (result.success) { window.location.assign(result.requiresMfa?"/admin/mfa":"/admin/dashboard"); return; }
      setError(result.error || "Unable to sign in.");
    } catch {
      setError("Unable to sign in. Please try again.");
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return <form onSubmit={submit} aria-busy={busy} className="mt-gutter-lg flex flex-col gap-gutter-md">
    <div className="flex flex-col gap-1.5">
      <label htmlFor="admin-email" className="font-label text-label-md">Email address</label>
      <div className="relative">
        <Mail className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-light-on-surface-variant" aria-hidden="true" />
        <input id="admin-email" name="email" type="email" autoComplete="username" maxLength={254} required disabled={busy} placeholder="Admin email address" className={field} />
      </div>
    </div>
    <div className="flex flex-col gap-1.5">
      <label htmlFor="admin-password" className="font-label text-label-md">Password</label>
      <div className="relative">
        <Lock className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-light-on-surface-variant" aria-hidden="true" />
        <input id="admin-password" name="password" type={visible ? "text" : "password"} autoComplete="current-password" required maxLength={1024} disabled={busy} className={field} />
        <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 p-1">{visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</button>
      </div>
    </div>
    {error && <p role="alert" className="font-body text-body-sm text-light-error">{error}</p>}
    <button type="submit" disabled={busy} className="rounded-full bg-light-primary px-gutter-xl py-3 font-label text-label-lg text-light-on-primary hover:bg-light-primary-container disabled:opacity-60">{busy ? "Signing in…" : "Sign in to Dashboard"}</button>
  </form>;
}
