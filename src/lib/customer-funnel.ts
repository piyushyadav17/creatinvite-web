import { isMarketingPath } from "@/lib/public-seo-paths";

const ID = "G-N84RE1RESM";
const CONSENT_KEY = "createinvite-google-analytics-consent-v2";
export const CONSENT_EVENT = "createinvite-google-analytics-consent";
type Consent = "granted" | "denied" | null;
let sessionConsent: Consent = null;

export function getConsent(): Consent {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    if (value === "granted" || value === "denied") return value;
    // Respect earlier opt-outs. Ask again before extending a public-page opt-in to outcomes.
    if (localStorage.getItem("createinvite-google-analytics-consent-v1") === "denied") return "denied";
  } catch { /* Browser storage may be disabled. */ }
  return sessionConsent;
}

export function saveConsent(value: Exclude<Consent, null>) {
  sessionConsent = value;
  try { localStorage.setItem(CONSENT_KEY, value); } catch { /* Session only. */ }
  if (value === "denied") stopMeasurement();
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

export function productionHost() {
  return typeof window !== "undefined" && ["createinvite.in", "www.createinvite.in"].includes(window.location.hostname);
}

// Only known campaign labels. Never forward raw query strings or arbitrary UTM values.
const labels = {
  utm_source: ["pinterest", "instagram", "youtube", "reddit", "facebook", "linkedin", "quora", "whatsapp", "google"],
  utm_medium: ["organic_social", "organic", "social", "referral", "video", "email"],
  utm_campaign: ["roka_guide", "first_birthday", "hindi_wedding", "engagement", "birthday", "wedding", "griha_pravesh"],
  utm_content: ["floral_pin", "carousel", "reel", "short", "bio", "guide", "pin"],
};

export function publicCampaign(path: string, query: string) {
  if (!isMarketingPath(path)) return null;
  const params = new URLSearchParams(query);
  for (const [key, value] of params) {
    if (!Object.hasOwn(labels, key) || !labels[key as keyof typeof labels].includes(value) || params.getAll(key).length !== 1) return null;
  }
  return {
    campaign_source: params.get("utm_source") ?? undefined,
    campaign_medium: params.get("utm_medium") ?? undefined,
    campaign_name: params.get("utm_campaign") ?? undefined,
    campaign_content: params.get("utm_content") ?? undefined,
  };
}

const actions = [
  "view_template", "select_template", "start_customization", "sign_up", "login", "save_invitation",
  "publish_invitation", "download_invitation", "share_whatsapp", "copy_invitation_link", "add_guest",
  "rsvp_submitted", "contact_support", "template_preview", "blog_cta_click",
] as const;
type FunnelEvent = typeof actions[number];
type Command = (command: string, name: string | Date, values?: Record<string, unknown>) => void;
let frame: HTMLIFrameElement | undefined;
let command: Command | undefined;
let pending: Parameters<Command>[] = [];

export function stopMeasurement() {
  pending = [];
  command?.("consent", "update", { analytics_storage: "denied" });
  command = undefined;
  frame?.remove();
  frame = undefined;
}

// The GA stream has automatic measurements. Keep the tag in a separate blank document
// with no referrer, SPA history changes, forms, invitation links or customer content.
function send(...args: Parameters<Command>) {
  if (!productionHost() || getConsent() !== "granted") return;
  try {
    if (command) return command(...args);
    if (pending.length < 32) pending.push(args);
    if (frame) return;
    const element = document.createElement("iframe");
    frame = element;
    element.hidden = true;
    element.title = "Optional analytics";
    element.referrerPolicy = "no-referrer";
    element.src = "/measurement.html";
    element.onload = () => {
      if (element !== frame || getConsent() !== "granted") return;
      const context = element.contentWindow as (Window & { dataLayer?: unknown[] }) | null;
      if (!context || context.location.pathname !== "/measurement.html") return;
      const layer: unknown[] = [];
      context.dataLayer = layer;
      command = function () {
        // Google tag consumes Arguments objects.
        // eslint-disable-next-line prefer-rest-params
        layer.push(arguments);
      };
      command("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
      command("js", new Date());
      command("config", ID, {
        send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
        allow_enhanced_conversions: false, page_location: window.location.origin + "/", page_title: "CreateInvite", page_referrer: "",
      });
      for (const item of pending) command(...item);
      pending = [];
      const script = context.document.createElement("script");
      script.async = true;
      script.referrerPolicy = "no-referrer";
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
      context.document.head.appendChild(script);
    };
    document.body.appendChild(element);
  } catch { /* Optional measurement cannot interrupt an invitation. */ }
}

export function trackPage(path: string, query: string, previous: string | null) {
  const campaign = publicCampaign(path, query);
  if (!campaign || window.location.hash) return;
  const origin = window.location.origin;
  let referrer = previous && isMarketingPath(previous) ? origin + previous : "";
  if (!previous && document.referrer) {
    try {
      const url = new URL(document.referrer);
      if (url.origin !== origin && /^https?:$/.test(url.protocol)) referrer = url.origin;
    } catch { /* Omit invalid referrers. */ }
  }
  send("event", "page_view", {
    send_to: ID, page_location: origin + path, page_referrer: referrer,
    page_title: path === "/" ? "CreateInvite" : "CreateInvite " + path, ...campaign,
  });
  if (path.startsWith("/templates/")) trackFunnel("view_template");
}

// Accept fixed action names only. No IDs, invitation content, email, phone, or guest URLs.
export function trackFunnel(event: FunnelEvent) {
  if (!productionHost() || !actions.includes(event)) return;
  const { origin, pathname } = window.location;
  const publicPath = isMarketingPath(pathname) &&
    document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href === origin + pathname;
  send("event", event, {
    send_to: ID, page_location: origin + (publicPath ? pathname : "/"), page_title: "CreateInvite", page_referrer: "",
  });
}
