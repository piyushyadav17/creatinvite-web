"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { CONSENT_EVENT, getConsent, saveConsent, productionHost } from "@/lib/customer-funnel";
import { AD_CONSENT_EVENT, getAdConsent, saveAdConsent, isolateAds, syncAds } from "@/lib/advertising";

function subscribe(update: () => void) {
  const events = ["storage", "pageshow", CONSENT_EVENT, AD_CONSENT_EVENT];
  for (const event of events) window.addEventListener(event, update);
  return () => {
    for (const event of events) window.removeEventListener(event, update);
  };
}

export function usePreferences() {
  const production = useSyncExternalStore(subscribe, productionHost, () => false);
  const analytics = useSyncExternalStore(subscribe, getConsent, () => null);
  const advertising = useSyncExternalStore(subscribe, getAdConsent, () => null);
  return { production, analytics, advertising };
}

const secondary = "min-h-11 rounded-full border border-light-outline px-3 font-label text-sm sm:px-4";

export function CookieSettings() {
  const { production, analytics, advertising } = usePreferences();
  if (!production) return null;
  return (
    <section aria-label="Cookie preferences" className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4 text-sm">
      <h2 className="font-headline text-headline-md">Your cookie choices</h2>
      <p className="mt-1">Change each setting independently for this browser.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={secondary} onClick={() => {
          if (advertising === null) saveAdConsent("denied");
          saveConsent(analytics === "granted" ? "denied" : "granted");
        }}>
          {analytics === "granted" ? "Disable Google Analytics" : "Allow Google Analytics"}
        </button>
        <button type="button" className={secondary} onClick={() => {
          if (analytics === null) saveConsent("denied");
          saveAdConsent(advertising === "granted" ? "denied" : "granted");
        }}>
          {advertising === "granted" ? "Disable advertising" : "Allow advertising"}
        </button>
      </div>
    </section>
  );
}

type Props = ReturnType<typeof usePreferences> & { path: string; query: string; publicPage: boolean };

export function CookieBanner({ production, analytics, advertising, path, query, publicPage }: Props) {
  useEffect(isolateAds, []);
  useEffect(syncAds, [production, advertising, path, query]);

  if (!production || !publicPage || path === "/privacy" || (analytics !== null && advertising !== null)) return null;

  function save(allow: boolean) {
    const choice = allow ? "granted" : "denied";
    saveConsent(choice);
    saveAdConsent(choice);
  }

  return (
    <form
      aria-label="Optional cookies"
      className="createinvite-consent-banner fixed inset-x-3 bottom-3 z-40 mx-auto max-h-[85dvh] max-w-2xl overflow-y-auto rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-4 text-light-on-surface shadow-xl sm:p-5"
      key={String(analytics) + String(advertising)}
      onSubmit={(event) => {
        event.preventDefault();
        save(new FormData(event.currentTarget).has("optionalCookies"));
      }}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="font-label text-label-lg">Optional cookies</p>
        <Link href="/privacy" className="text-sm underline">Privacy &amp; settings</Link>
      </div>
      <label className="flex min-h-11 cursor-pointer items-start gap-3 py-1 text-sm">
        <input className="mt-0.5 size-5 shrink-0 accent-light-primary" type="checkbox" name="optionalCookies" autoComplete="off" />
        <span>Allow Google and its partners to use cookies for analytics and personalized ads.</span>
      </label>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:justify-end">
        <button type="button" onClick={() => save(false)} className={secondary}>Reject all</button>
        <button type="submit" className="min-h-11 rounded-full bg-light-primary px-2 font-label text-sm text-light-on-primary sm:px-4">Save choice</button>
      </div>
    </form>
  );
}
