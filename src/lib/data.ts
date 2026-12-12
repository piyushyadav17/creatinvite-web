import { COLLECTION_TEMPLATES } from "@/lib/template-collection";
export type EventId =
  | "wedding"
  | "engagement"
  | "haldi"
  | "mehendi"
  | "sangeet"
  | "reception"
  | "birthday"
  | "anniversary"
  | "baby-shower"
  | "housewarming"
  | "party"
  | "festival"
  | "other"
  | `custom-${string}`;

export type EventCategory = {
  id: EventId;
  label: string;
  description: string;
  icon: string;
  devanagari?: string;
};

export const EVENTS: EventCategory[] = [
  { id: "wedding", label: "Wedding", description: "Ceremony, vows & bilingual cards", icon: "heart", devanagari: "शुभ विवाह" },
  { id: "engagement", label: "Engagement / Roka", description: "Ring ceremony & Roka announcements", icon: "gem" },
  { id: "haldi", label: "Haldi", description: "Marigold & Phoolon Ki Holi", icon: "sun", devanagari: "शुभ हल्दी" },
  { id: "mehendi", label: "Mehendi", description: "Henna afternoon & garden brunch", icon: "flower" },
  { id: "sangeet", label: "Sangeet", description: "Music, dance & evening gala", icon: "music" },
  { id: "reception", label: "Reception", description: "Evening dinner & celebration", icon: "wine" },
  { id: "birthday", label: "Birthday", description: "First birthdays to milestone dinners", icon: "cake" },
  { id: "anniversary", label: "Anniversary", description: "Silver, golden & family dinners", icon: "sparkles" },
  { id: "baby-shower", label: "Baby Shower", description: "Godh Bharai & welcoming brunch", icon: "baby" },
  { id: "housewarming", label: "Housewarming", description: "Griha Pravesh & new home puja", icon: "home", devanagari: "गृह प्रवेश" },
  { id: "party", label: "Party", description: "Cocktail nights & house gatherings", icon: "party" },
  { id: "festival", label: "Festival & Puja", description: "Diwali, Holi, Eid & festive pujas", icon: "lamp" },
  { id: "other", label: "Other Special Event", description: "Graduation, naming & custom events", icon: "calendar" },
];

export function isEventId(value:string):value is EventId {return EVENTS.some(e=>e.id===value)||/^custom-[a-z0-9-]{1,57}$/.test(value);}

export const TEMPLATE_EVENT_FILTERS: { id: EventId | "all"; label: string }[] = [
  { id: "all", label: "All Events" },
  { id: "wedding", label: "Wedding" },
  { id: "engagement", label: "Engagement" },
  { id: "haldi", label: "Haldi" },
  { id: "mehendi", label: "Mehendi" },
  { id: "sangeet", label: "Sangeet" },
  { id: "reception", label: "Reception" },
  { id: "birthday", label: "Birthday" },
  { id: "anniversary", label: "Anniversary" },
  { id: "baby-shower", label: "Baby Shower" },
  { id: "housewarming", label: "Housewarming" },
  { id: "festival", label: "Festivals" },
  { id: "party", label: "Party" },
  { id: "other", label: "Other Events" },
];

export const STYLES = [
  "Minimal",
  "Floral",
  "Royal",
  "Modern",
  "Traditional",
  "Elegant",
  "Fun",
  "Indian",
  "Western",
] as const;

export type Theme = "royal" | "sage" | "blush" | "marigold" | "ivory" | "night";

export type Template = {
  id: string;
  name: string;
  event: EventId;
  eventLabel: string;
  styles: string[];
  tier: "Free" | "Premium";
  theme: Theme;
  image: string;
  heading: string;
  names: string;
  details: string;
  popularity: number;
  priceMinor?: number;
  salePriceMinor?: number | null;
  isFeatured?: boolean;
  sortOrder?: number;
  isActive?: boolean;
  layout?: "royal" | "floral" | "traditional" | "minimal" | "kids" | "dark";
  variant?: number;
  defaultPaper?: "ivory" | "blush" | "sage" | "gold";
};

export const TEMPLATES: Template[] = [
  { id: "udaipur-heritage-vivah", name: "Udaipur Heritage Vivah", event: "wedding", eventLabel: "Wedding", styles: ["Royal", "Indian", "Traditional"], tier: "Free", theme: "royal", image: "/images/invite/gold-lotus.png", heading: "॥ श्री गणेशाय नमः ॥", names: "Vikram & Devika", details: "18 Jan 2027 • City Palace, Jaipur", popularity: 98 },
  { id: "sage-botanical-vows", name: "Sage Botanical Vows", event: "wedding", eventLabel: "Wedding", styles: ["Minimal", "Floral", "Western"], tier: "Free", theme: "sage", image: "/images/invite/sage-wreath.png", heading: "Together Forever", names: "Rohan & Maya", details: "07 Feb 2027 • The Manor, New Delhi", popularity: 91 },
  { id: "blush-rose-engagement", name: "Blush Rose Engagement", event: "engagement", eventLabel: "Engagement", styles: ["Floral", "Elegant", "Western"], tier: "Free", theme: "blush", image: "/images/invite/blush-roses.png", heading: "She Said Yes", names: "Siddharth & Tara", details: "12 Dec 2026 • Olive Bistro, Hyderabad", popularity: 88 },
  { id: "marigold-haldi-morning", name: "Marigold Haldi Morning", event: "haldi", eventLabel: "Haldi", styles: ["Indian", "Traditional", "Fun"], tier: "Premium", theme: "marigold", image: "/images/invite/gold-lotus.png", heading: "शुभ हल्दी समारोह", names: "Haldi & Phoolon Ki Holi", details: "13 Dec 2026 • Courtyard Lawn", popularity: 84 },
  { id: "ivory-milestone-soiree", name: "Ivory Milestone Soirée", event: "birthday", eventLabel: "Birthday", styles: ["Modern", "Minimal", "Elegant"], tier: "Free", theme: "ivory", image: "/images/invite/blush-roses.png", heading: "Thirty Years", names: "Neha's 30th Dinner", details: "Saturday, 8:00 PM • Bastian, Mumbai", popularity: 79 },
  { id: "griha-pravesh-blessing", name: "Griha Pravesh Blessing", event: "housewarming", eventLabel: "Housewarming", styles: ["Indian", "Traditional"], tier: "Premium", theme: "marigold", image: "/images/invite/gold-lotus.png", heading: "॥ गृह प्रवेश निमंत्रण ॥", names: "New Home Puja", details: "Verma Family • Indiranagar, Bengaluru", popularity: 72 },
  { id: "sangeet-starlight-night", name: "Sangeet Starlight Night", event: "sangeet", eventLabel: "Sangeet", styles: ["Royal", "Modern"], tier: "Free", theme: "night", image: "/images/invite/gold-lotus.png", heading: "Dance & Music", names: "Mehendi & Sangeet", details: "13 Dec 2026 • 7:30 PM • Royal Courtyard", popularity: 86 },
  { id: "little-cloud-godh-bharai", name: "Little Cloud Godh Bharai", event: "baby-shower", eventLabel: "Baby Shower", styles: ["Minimal", "Fun"], tier: "Premium", theme: "sage", image: "/images/invite/sage-wreath.png", heading: "Baby Shower Brunch", names: "Honoring Priya Kapoor", details: "24 Jan 2027 • Garden Terrace", popularity: 69 },
  { id: "champagne-reception-minimal", name: "Champagne Reception Minimal", event: "reception", eventLabel: "Reception", styles: ["Minimal", "Elegant", "Western"], tier: "Free", theme: "ivory", image: "/images/invite/blush-roses.png", heading: "Reception", names: "Arjun & Clara", details: "Dinner & Cocktails • Taj Lands End, Mumbai", popularity: 81 },
  ...COLLECTION_TEMPLATES,
];

export const THEME_STYLES: Record<
  Theme,
  { paper: string; frame: string; accent: string; ink: string; muted: string }
> = {
  royal: { paper: "bg-gold-tint", frame: "border-champagne-gold", accent: "text-light-tertiary", ink: "text-light-on-surface", muted: "text-light-on-surface-variant" },
  sage: { paper: "bg-sage-tint", frame: "border-muted-sage", accent: "text-light-secondary", ink: "text-light-on-surface", muted: "text-light-on-surface-variant" },
  blush: { paper: "bg-blush-tint", frame: "border-blush-pink", accent: "text-light-tertiary", ink: "text-light-on-surface", muted: "text-light-on-surface-variant" },
  marigold: { paper: "bg-gold-tint", frame: "border-champagne-gold", accent: "text-light-tertiary", ink: "text-light-on-surface", muted: "text-light-on-surface-variant" },
  ivory: { paper: "bg-light-surface-container-lowest", frame: "border-light-outline-variant", accent: "text-light-tertiary", ink: "text-light-on-surface", muted: "text-light-on-surface-variant" },
  night: { paper: "bg-light-primary", frame: "border-champagne-gold", accent: "text-champagne-gold", ink: "text-light-on-primary", muted: "text-light-on-primary-container" },
};

export const CURRENT_FREE_FEATURES = [
  "Choose and preview available designs",
  "Customize in English, Hindi or both",
  "Download PNG, JPG and PDF",
  "Save drafts on this device",
  "Save to your account (sign-in required)",
  "Publish links and manage RSVP (sign-in required)",
];

export const PRICING = [
  {
    name: "Free",
    note: "Available now — no payment required",
    badge: null,
    cta: "Start for Free",
    featured: true,
    features: CURRENT_FREE_FEATURES,
  },
  {
    name: "Personal",
    note: "Pricing to be announced",
    badge: "Coming Soon",
    cta: "Coming soon",
    featured: false,
    features: ["Additional premium designs", "Enhanced export options", "Watermark removal", "Additional design options"],
  },
  {
    name: "Premium",
    note: "Pricing to be announced",
    badge: "Coming Soon",
    cta: "Coming soon",
    featured: false,
    features: ["Additional premium designs", "Expanded customization", "Additional animation options", "Future premium enhancements"],
  },
];

export const FAQS = [
 {q:"Can I create an invitation for free?",a:"Yes. Start designing with available templates and preview your invitation without paying. Paid checkout is not available yet."},
 {q:"Do I need an account?",a:"No. Download a wedding video or animated HTML invitation without signing in. Video edits stay in your tab."},
 {q:"Can I write in Hindi?",a:"Yes. Enter English, हिन्दी or bilingual text and review the preview before sharing."},
 {q:"Can guests open an invitation without an app?",a:"Yes. Published invitations open in a web browser without requiring a CreateInvite account."},
 {q:"How do I download my invitation?",a:"Select Download MP4 in the video editor. For an interactive file with directions, select Animated invite. Earlier saved cards retain PNG, JPG and PDF downloads."},
 {q:"How do I share on WhatsApp?",a:"Download the MP4 and attach it in WhatsApp. Previously published invitation links can also be shared."},
 {q:"Can I change details after sharing?",a:"Update your video while the editor is open and download a new copy to send to guests. Earlier published cards can still be edited and republished."},
 {q:"How does RSVP work?",a:"Sign in, manage guests and share individual RSVP links. Responses appear in My Invitations when RSVP collection is enabled."},
 {q:"How long is an invitation link available?",a:"A published link is available while it remains active and has not expired. You can unpublish it from your account."},
 {q:"Who can see my invitation?",a:"Drafts in your account are private. Anyone with an active published link can view the published details. Only publish information you are comfortable sharing."},
 {q:"Can I resume on the same browser?",a:"Use Save on this device to keep a browser copy for up to 30 days, then open Resume invitation. Avoid using this on shared devices."},
 {q:"How much do premium plans cost?",a:"Final Personal and Premium prices will be announced when paid checkout is ready."},
];

export const FEATURES = [
  { icon: "pen", title: "Easy customization", body: "Edit text, fonts, colors, and motifs with simple guided controls." },
  { icon: "crown", title: "Beautiful premium templates", body: "Editorial layouts spanning Indian traditional, floral, royal, and minimal styles." },
  { icon: "phone", title: "Mobile-friendly invitations", body: "Designed to look crisp on every phone screen your guests open." },
  { icon: "download", title: "Download your invitation", body: "Export PDF, PNG or JPG files from your invitation preview." },
  { icon: "message", title: "WhatsApp sharing", body: "Share your downloaded card or open WhatsApp with your published invitation link." },
  { icon: "globe", title: "Shareable digital webpages", body: "Include event schedules, Google Maps directions, photos, and countdowns." },
  { icon: "save", title: "Save drafts and continue later", body: "Save a draft on this device or sign in to keep it in your account." },
  { icon: "wand", title: "No design skills needed", body: "Smart typography and spacing keep long names balanced automatically." },
  { icon: "users", title: "RSVP functionality", body: "Collect guest attendance responses and manage them from My Invitations." },
];

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/templates", label: "Templates" },
  { href: "/templates?event=wedding", label: "Weddings" },
  { href: "/templates?event=birthday", label: "Birthday" },
  { href: "/create", label: "Other Events" },
  { href: "/pricing", label: "Pricing" },
];
