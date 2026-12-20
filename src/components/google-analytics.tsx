"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { CookieBanner, usePreferences } from "@/components/cookie-preferences";
import {
  getConsent, publicCampaign, stopMeasurement, trackFunnel, trackPage,
} from "@/lib/customer-funnel";

export default function GoogleAnalytics() {
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const preferences = usePreferences();
  const { analytics: consent, production } = preferences;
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

  return <CookieBanner {...preferences} path={path} query={query} publicPage={publicPage} />;
}
