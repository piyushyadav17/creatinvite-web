"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";

const ID = "G-N84RE1RESM";
const CONSENT_KEY = "createinvite-google-analytics-consent-v1";
const CONSENT_EVENT = "createinvite-google-analytics-consent";
const PUBLIC_PAGES = new Set(["/", "/templates", "/pricing", "/privacy", "/terms"]);
const OCCASION_PAGE = /^\/occasions\/(wedding|birthday|engagement|haldi|mehendi|housewarming|baby-shower|anniversary|festival)$/;

type Consent = "granted" | "denied" | null;
type GoogleWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  "ga-disable-G-N84RE1RESM"?: boolean;
};
let sessionConsent: Consent = null;

function getConsent(): Consent {
  try {
    const stored = localStorage.getItem(CONSENT_KEY);
    if (stored === "granted" || stored === "denied") return stored;
  } catch { /* A browser may block storage. */ }
  return sessionConsent;
}
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CONSENT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CONSENT_EVENT, callback);
  };
}
function saveConsent(value: Exclude<Consent, null>) {
  sessionConsent = value;
  try { localStorage.setItem(CONSENT_KEY, value); } catch { /* Session-only preference. */ }
  const w = window as GoogleWindow;
  if (value === "denied") {
    w["ga-disable-G-N84RE1RESM"] = true;
    w.gtag?.("consent", "update", { analytics_storage: "denied" });
  }
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

export default function GoogleAnalytics() {
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const consent = useSyncExternalStore(subscribe, getConsent, () => null);
  const production = useSyncExternalStore(
    () => () => {},
    () => ["createinvite.in", "www.createinvite.in"].includes(window.location.hostname),
    () => false,
  );
  const path = pathname?.replace(/\/$/, "") || "/";
  const publicPage = (PUBLIC_PAGES.has(path) || OCCASION_PAGE.test(path)) && !query;
  const lastPage = useRef<string | null>(null);

  useEffect(() => {
    const w = window as GoogleWindow;
    const allowed = production && publicPage && consent === "granted" && !window.location.hash;
    w["ga-disable-G-N84RE1RESM"] = !allowed;
    if (!allowed) {
      lastPage.current = null;
      return;
    }
    if (!document.getElementById("createinvite-ga4")) {
      w.dataLayer ??= [];
      // Google tag expects commands to be queued as Arguments objects.
      w.gtag = function (...args: unknown[]) {
        void args;
        // Google gtag queues Arguments objects (the documented snippet), not rest arrays.
        // eslint-disable-next-line prefer-rest-params
        w.dataLayer?.push(arguments);
      };
      w.gtag("consent", "default", {
        analytics_storage: "granted",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
      w.gtag("js", new Date());
      w.gtag("config", ID, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        page_location: window.location.origin + path,
        page_referrer: "",
      });
      const script = document.createElement("script");
      script.id = "createinvite-ga4";
      script.async = true;
      script.referrerPolicy = "no-referrer";
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
      document.head.appendChild(script);
    } else {
      w.gtag?.("consent", "update", { analytics_storage: "granted" });
    }
    if (lastPage.current === path) return;
    let referrer = "";
    if (lastPage.current) {
      referrer = window.location.origin + lastPage.current;
    } else {
      try {
        const previous = new URL(document.referrer);
        if (["http:", "https:"].includes(previous.protocol) && previous.origin !== window.location.origin) referrer = previous.origin;
      } catch { /* Empty or invalid referrer. */ }
    }
    lastPage.current = path;
    w.gtag?.("event", "page_view", {
      send_to: ID,
      page_location: window.location.origin + path,
      page_referrer: referrer,
      page_title: path === "/" ? "CreateInvite" : "CreateInvite " + path,
    });
    // Disable enhanced measurement in the GA4 web stream before launch.
  }, [production, publicPage, path, consent]);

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
      <p className="font-label text-label-lg">Help us improve CreateInvite</p>
      <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">Allow optional Google Analytics cookies to help us understand how public pages are used. You can change this anytime in our <Link href="/privacy" className="underline">privacy policy</Link>.</p>
      <div className="mt-3 flex flex-wrap justify-end gap-2">
        <button type="button" onClick={() => saveConsent("denied")} className="min-h-11 rounded-full border border-light-outline px-4 font-label text-label-md">Decline</button>
        <button type="button" onClick={() => saveConsent("granted")} className="min-h-11 rounded-full bg-light-primary px-4 font-label text-label-md text-light-on-primary">Allow analytics</button>
      </div>
    </section>
  );
}
