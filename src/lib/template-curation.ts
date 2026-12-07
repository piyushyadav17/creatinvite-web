import type { Template } from "@/lib/data";

/**
 * Built-in variants reuse the same decorative artwork and overall design.
 * Keep one representative per artwork/layout/palette family in browsing views.
 * This is presentation-only: the complete catalog, IDs and saved designs remain intact.
 */
export function templateVisualFamily(template: Template): string {
  return [template.image, template.layout ?? "classic", template.theme].join("|");
}

export function curateTemplates(templates: readonly Template[], preferredId?: string): Template[] {
  const families = new Map<string, Template>();
  for (const template of templates) {
    const key = templateVisualFamily(template);
    const previous = families.get(key);
    if (!previous || template.id === preferredId ||
        (previous.id !== preferredId && previous.tier === "Premium" && template.tier === "Free")) {
      families.set(key, template);
    }
  }
  return templates.filter(template => families.get(templateVisualFamily(template))?.id === template.id);
}
