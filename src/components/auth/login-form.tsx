"use client";

import { useState } from "react";
import { toast } from "sonner";

const INPUT =
  "w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-3 font-body text-body-md focus:border-champagne-gold focus:outline-none";

export default function LoginForm() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");

  return (
    <form
      className="flex max-w-md flex-col gap-gutter-md"
      onSubmit={(e) => {
        e.preventDefault();
        toast.info("Accounts will be available when sign-in is connected. You can keep designing without an account for now.");
      }}
    >
      {mode === "signup" && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name" className="font-label text-label-md">Full name</label>
          <input id="name" name="name" autoComplete="name" required className={INPUT} />
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="font-label text-label-md">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className={INPUT} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="font-label text-label-md">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={mode === "signin" ? "current-password" : "new-password"}
          minLength={8}
          required
          className={INPUT}
        />
      </div>
      <button
        type="submit"
        className="rounded-full bg-light-primary px-gutter-xl py-3 font-label text-label-lg text-light-on-primary transition-colors hover:bg-light-primary-container"
      >
        {mode === "signin" ? "Sign in" : "Create account"}
      </button>
      <p className="font-body text-body-sm text-light-on-surface-variant">
        {mode === "signin" ? "New to CreateInvite?" : "Already have an account?"}{" "}
        <button
          type="button"
          onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
          className="text-light-tertiary underline underline-offset-4"
        >
          {mode === "signin" ? "Create an account" : "Sign in"}
        </button>
      </p>
    </form>
  );
}
