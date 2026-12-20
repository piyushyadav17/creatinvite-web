import { productionHost } from "@/lib/customer-funnel";
import { isMarketingPath } from "@/lib/public-seo-paths";

export const AD_CONSENT_EVENT = "createinvite-advertising-consent";
const key = "createinvite-advertising-consent-v1";
type Choice = "granted" | "denied";
let sessionChoice: Choice | null = null;

export function getAdConsent(): Choice | null {
  if (sessionChoice) return sessionChoice;
  try {
    const value = localStorage.getItem(key);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

export function saveAdConsent(choice: Choice) {
  try {
    localStorage.setItem(key, choice);
    sessionChoice = null;
  } catch {
    // A blocked storage write must never restore an old opt-in on this page.
    sessionChoice = choice;
  }
  window.dispatchEvent(new Event(AD_CONSENT_EVENT));
}

// Template detail screens can contain personal invitation details.
const contentPages = new Set([
  "/", "/blog", "/faq", "/about", "/how-it-works", "/hindi-wedding-invitation-maker",
  "/whatsapp-invitation-maker", "/wedding-invitation-website", "/rsvp-invitation",
]);

export function isAdPage(url: URL) {
  const path = url.pathname;
  return !url.search && !url.hash && isMarketingPath(path) &&
    (contentPages.has(path) || path.startsWith("/blog/") || path.startsWith("/occasions/"));
}

const scriptId = "createinvite-adsense";

function canLoadAds() {
  return productionHost() && getAdConsent() === "granted" && isAdPage(new URL(window.location.href));
}

// Removing a script tag does not stop a running third-party script. Leave its
// document behind when crossing into the editor, account or any non-ad page.
export function isolateAds() {
  function check() {
    if (window.location.hash === "#google_vignette") return;
    if (document.getElementById(scriptId) && !canLoadAds()) window.location.reload();
  }
  function followLink(event: MouseEvent) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
    const link = event.target.closest("a[href]");
    if (!(link instanceof HTMLAnchorElement) || link.target || link.hasAttribute("download") || !document.getElementById(scriptId)) return;
    const url = new URL(link.href);
    if (url.origin === window.location.origin && !isAdPage(url) && url.pathname !== window.location.pathname) {
      event.preventDefault();
      window.location.assign(url.href);
    }
  }
  document.addEventListener("click", followLink, true);
  window.addEventListener("pageshow", check);
  window.addEventListener("hashchange", check);
  return () => {
    document.removeEventListener("click", followLink, true);
    window.removeEventListener("pageshow", check);
    window.removeEventListener("hashchange", check);
  };
}

export function syncAds() {
  if (document.getElementById(scriptId)) {
    if (!canLoadAds()) window.location.reload();
    return;
  }
  if (!canLoadAds()) return;

  const controller = new AbortController();
  const page = window.location.href;
  const publisher = document.querySelector<HTMLMetaElement>('meta[name="google-adsense-account"]')?.content;
  if (!publisher || !/^ca-pub-\d{16}$/.test(publisher)) return;
  async function load() {
    const response = await fetch("/api/ad-eligibility", {
      signal: controller.signal, cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer",
    });
    if (!response.ok || (await response.json()).allowed !== true) return;
    if (controller.signal.aborted || !canLoadAds() || window.location.href !== page ||
        document.getElementById(scriptId)) return;
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical?.href !== page) return;
    const script = document.createElement("script");
    script.id = scriptId;
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + publisher;
    document.head.appendChild(script);
  }
  // A failed eligibility check or cancelled navigation leaves this page ad-free.
  void load().catch(() => {});
  return () => controller.abort();
}
