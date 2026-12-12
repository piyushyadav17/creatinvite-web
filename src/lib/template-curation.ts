import type { Template } from "@/lib/data";

/**
 * Signature built-ins have dedicated artwork; custom templates still group by visual family.
 * This is presentation-only: the complete catalog, IDs and saved designs remain intact.
 */
export function templateVisualFamily(template: Template): string {
  return template.id.startsWith("custom-") ? [template.image, template.layout ?? "classic", template.theme].join("|") : `signature-v2:${template.id}`;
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
