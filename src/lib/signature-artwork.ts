import type { EventId } from "@/lib/data";

const descriptions: Partial<Record<EventId, string>> = {
 wedding: "Ornamental palace arch and botanical wedding motifs",
 engagement: "Interlocking rings and botanical ornaments",
 haldi: "Marigold garlands and ceremonial turmeric bowl",
 mehendi: "Henna-inspired paisley and floral vines",
 sangeet: "Musical instruments and festive star motifs",
 reception: "Elegant fan and botanical celebration ornaments",
 birthday: "Celebration cake, balloons and confetti",
 anniversary: "Intertwined hearts and botanical wreath",
 "baby-shower": "Moon, clouds and stars",
 housewarming: "Traditional doorway and ceremonial kalash",
 festival: "Festive diya lamps and ornamental flowers",
 party: "Festive streamers and starbursts",
 other: "Decorative floral and geometric celebration motifs",
};

export const signatureArtworkPath = (id: string) => "/images/invite/signature-v2/" + id + ".svg";
export const signatureArtworkDescription = (event: EventId) => descriptions[event] ?? descriptions.other!;
