import type { Template } from "@/lib/data";
import { luxeSpec } from "@/lib/luxe-artwork";

const occasionTerms: Record<string, string> = {
  wedding: "marriage shadi shaadi vivah शादी विवाह",
  engagement: "roka ring ceremony sagai सगाई रोका",
  mehendi: "mehndi mehandi henna मेहंदी",
  haldi: "turmeric हल्दी",
  sangeet: "music night संगीत",
  reception: "wedding dinner",
  housewarming: "griha pravesh grah pravesh new home गृह प्रवेश",
  "baby-shower": "godh bharai गोद भराई",
  anniversary: "wedding anniversary silver golden jubilee सालगिरह",
  party: "dinner private house kitty party",
  festival: "puja pooja diwali holi satsang दीपावली पूजा",
  other: "naming ceremony namkaran naamkaran mundan नामकरण",
  birthday: "janamdin janmadin जन्मदिन",
};

const normalize = (v: string) => v.normalize("NFC").toLowerCase().replace(/['’]/g, "")
  .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();

// Match the public catalogue only. A milestone or adult birthday is not a first birthday.
export function matchesTemplate(t: Template, query: string) {
  const q = normalize(query);
  if (!q) return true;
  const artwork = t.id.startsWith("custom-") ? undefined : luxeSpec(t.id);
  const kids = t.event === "birthday" && (t.id.startsWith("birthday-kids-") || t.layout === "kids");
  const terms = normalize([
    t.name, t.eventLabel, t.heading, t.names, ...t.styles, artwork?.description, artwork?.palette, occasionTerms[t.event],
    kids ? "first 1st one kids children toddler pehla पहला जन्मदिन" : "",
  ].join(" "));
  if (!kids && /(?:^| )(?:first|1st|pehla|पहला|kids)(?: |$)/u.test(q) && t.event==="birthday") return false;
  const words = q.split(" ").filter(word => !["card", "invitation", "invite", "template", "for"].includes(word));
  return words.length ? words.every(word => terms.includes(word)) : true;
}
