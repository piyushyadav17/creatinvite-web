"use client";

import { useState, useRef, type FormEvent } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { submitAuth } from "./auth-actions";

const INPUT = "w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-3 font-body text-body-md focus:border-champagne-gold focus:outline-none";
type Mode = "signin" | "signup" | "forgot" | "reset";
const LABELS = { signin: "Sign in", signup: "Create account", forgot: "Send reset link", reset: "Update password" };

export default function LoginForm({ mode = "signin", initialError = "", initialMessage = "", recovery = false }: { mode?: Mode; initialError?: string; initialMessage?: string; recovery?: boolean }) {
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError);
  const pending = useRef(false);
  const [message, setMessage] = useState(initialMessage);
  const newPassword = mode === "signup" || mode === "reset";

  async function run(action: Mode | "google", form: FormData) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await submitAuth(action, form);
      if (result.redirect) { window.location.assign(result.redirect); return; }
      setError(result.error ?? "");
      setMessage(result.message ?? "");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(mode, new FormData(event.currentTarget));
  }

  return (
    <form className="flex max-w-md flex-col gap-gutter-md" onSubmit={submit} aria-busy={busy}>
      {mode === "signup" && <div className="flex flex-col gap-1.5">
        <label htmlFor="name" className="font-label text-label-md">Full name</label>
        <input id="name" name="name" autoComplete="name" minLength={2} maxLength={120} required className={INPUT} disabled={busy} />
      </div>}
      {mode !== "reset" && <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="font-label text-label-md">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" maxLength={254} required className={INPUT} disabled={busy} />
      </div>}
      {mode === "reset" && !recovery && <div className="flex flex-col gap-1.5">
        <label htmlFor="currentPassword" className="font-label text-label-md">Current password</label>
        <input id="currentPassword" name="currentPassword" type={visible ? "text" : "password"} autoComplete="current-password" required maxLength={1024} disabled={busy} className={INPUT} />
        <Link href="/forgot-password" className="font-label text-label-md text-light-tertiary underline">Forgot current password?</Link>
      </div>}
      {mode !== "forgot" && <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="font-label text-label-md">Password</label>
        <div className="relative">
          <input id="password" name="password" type={visible ? "text" : "password"} autoComplete={newPassword ? "new-password" : "current-password"} minLength={newPassword ? 8 : undefined} maxLength={newPassword ? 72 : 1024} required disabled={busy} className={INPUT + " pr-12"} />
          <button type="button" aria-label={visible ? "Hide password" : "Show password"} onClick={() => setVisible(!visible)} className="absolute right-3 top-1/2 -translate-y-1/2 p-1">
            {visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
        </div>
      </div>}
      {newPassword && <div className="flex flex-col gap-1.5">
        <label htmlFor="confirmPassword" className="font-label text-label-md">Confirm password</label>
        <input id="confirmPassword" name="confirmPassword" type={visible ? "text" : "password"} autoComplete="new-password" minLength={8} maxLength={72} required disabled={busy} className={INPUT} />
      </div>}
      {mode === "signin" && <Link href="/forgot-password" className="self-end font-label text-label-md text-light-tertiary underline">Forgot password?</Link>}
      {error && <p role="alert" className="font-body text-body-sm text-light-error">{error}</p>}
      {message && <p role="status" className="font-body text-body-sm text-light-on-surface">{message}</p>}
      <button type="submit" disabled={busy} className="rounded-full bg-light-primary px-gutter-xl py-3 font-label text-label-lg text-light-on-primary transition-colors hover:bg-light-primary-container disabled:opacity-60">
        {busy ? "Please wait…" : LABELS[mode]}
      </button>
      {(mode === "signin" || mode === "signup") && process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true" && <button type="button" disabled={busy} onClick={() => void run("google", new FormData())} className="rounded-full border border-light-outline px-gutter-lg py-3 font-label text-label-md disabled:opacity-60">Continue with Google</button>}
      <p className="font-body text-body-sm text-light-on-surface-variant">
        {mode === "signin" ? "New to CreateInvite? " : "Already have an account? "}
        <Link href={mode === "signin" ? "/register" : "/login"} className="text-light-tertiary underline underline-offset-4">{mode === "signin" ? "Create an account" : "Sign in"}</Link>
      </p>
    </form>
  );
}
