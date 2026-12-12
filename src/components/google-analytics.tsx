"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CONSENT_EVENT, getConsent, productionHost, publicCampaign, saveConsent, stopMeasurement, trackFunnel, trackPage,
} from "@/lib/customer-funnel";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CONSENT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CONSENT_EVENT, callback);
  };
}
export default function GoogleAnalytics() {
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const consent = useSyncExternalStore(subscribe, getConsent, () => null);
  const production = useSyncExternalStore(subscribe, productionHost, () => false);
  const path = pathname?.replace(/\/$/, "") || "/";
  const publicPage = publicCampaign(path, query) !== null;
  const lastPage = useRef<string | null>(null);

  useEffect(() => {
    if (!production || consent !== "granted") stopMeasurement();
    if (!production || !publicPage || consent !== "granted" || window.location.hash) {
      lastPage.current = null;
      return;
    }
    if (lastPage.current === path) return;
    // On a client navigation Next can stream the new canonical after the URL changes.
    function measure() {
      const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!canonical || new URL(canonical.href).pathname !== path || window.location.pathname !== path) return false;
      if (getConsent() !== "granted" || window.location.hash) return false;
      trackPage(path, query, lastPage.current);
      lastPage.current = path;
      return true;
    }
    if (measure()) return;
    const observer = new MutationObserver(() => { if (measure()) observer.disconnect(); });
    observer.observe(document.head, {childList:true, subtree:true, attributes:true, attributeFilter:["href"]});
    return () => observer.disconnect();
  }, [production, publicPage, path, query, consent]);

  useEffect(() => {
    if (!production || consent !== "granted") return;
    const supportClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest("a[data-support-action]")) {
        trackFunnel("contact_support");
      }
    };
    document.addEventListener("click", supportClick);
    return () => document.removeEventListener("click", supportClick);
  }, [production, consent]);

  if (!production || !publicPage) return null;
  if (consent !== null) {
    return path === "/privacy" ? (
      <section aria-label="Google Analytics preferences" className="mx-auto mb-6 max-w-3xl rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4 text-sm">
        <p>Optional Google Analytics: {consent === "granted" ? "Allowed" : "Declined"}</p>
        <button type="button" className="mt-2 min-h-11 rounded-full border border-light-outline px-4" onClick={() => saveConsent(consent === "granted" ? "denied" : "granted")}>
          {consent === "granted" ? "Disable Google Analytics" : "Allow Google Analytics"}
        </button>
      </section>
    ) : null;
  }
  return (
    <section aria-label="Optional website analytics" className="createinvite-consent-banner fixed inset-x-3 bottom-3 z-40 mx-auto max-w-2xl rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-4 text-light-on-surface shadow-xl sm:p-5">
      <p className="font-label text-label-lg">Optional analytics cookies</p>
      <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">Allow Google Analytics to measure public page visits and actions like saving, sharing and RSVPs. Change your choice in our <Link href="/privacy" className="underline">Privacy Policy</Link>.</p>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:justify-end">
        <button type="button" onClick={() => saveConsent("denied")} className="min-h-11 rounded-full border border-light-outline px-2 font-label text-sm sm:px-4">Reject cookies</button>
        <button type="button" onClick={() => saveConsent("granted")} className="min-h-11 rounded-full bg-light-primary px-2 font-label text-sm sm:px-4 text-light-on-primary">Accept cookies</button>
      </div>
    </section>
  );
}
