import type { Template } from "@/lib/data";
import { absolute } from "@/lib/seo";
import { signatureArtworkPath, signatureArtworkDescription } from "@/lib/signature-artwork";

// Describe the actual shared artwork, not an invented full-card photograph.
const artworkDescriptions: Record<string, string> = {
  "/images/invite/gold-lotus.png": "Gold lotus motif",
  "/images/invite/sage-wreath.png": "Sage green botanical wreath",
  "/images/invite/blush-roses.png": "Blush pink rose artwork",
  "/images/invite/collection/royal.svg": "Gold ornamental arch and floral border",
  "/images/invite/collection/floral.svg": "Pink flowers and green leaves",
  "/images/invite/collection/traditional.svg": "Orange and yellow marigold garland",
  "/images/invite/collection/minimal.svg": "Minimal geometric diamond ornament",
  "/images/invite/collection/kids.svg": "Pastel rainbow, balloons and clouds",
  "/images/invite/collection/dark.svg": "Gold curved lines and star ornament",
};

export function templateArtworkAlt(template: Template): string {
  const description = template.id.startsWith("custom-") ? artworkDescriptions[template.image] : signatureArtworkDescription(template.event);
  const name = template.name.trim();
  return description
    ? `${description} for the ${name} invitation template`
    : `${name} – ${template.eventLabel} invitation artwork`;
}

export function templateArtworkUrl(template: Template): string {
  return absolute(template.id.startsWith("custom-") ? template.image : signatureArtworkPath(template.id));
}
