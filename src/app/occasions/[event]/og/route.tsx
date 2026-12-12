import { getActiveCatalog } from "@/lib/catalog-server";
import { designPreview } from "@/lib/design-og";
import { isOccasionSlug } from "@/lib/occasion-content";
import { indexableTemplates } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ event: string }> }) {
  const { event } = await params;
  if (!isOccasionSlug(event)) return new Response("Unknown occasion", { status: 404 });
  const designs = indexableTemplates(await getActiveCatalog()).filter(t => t.event === event);
  const template = designs.find(t => !t.id.startsWith("custom-")) ?? designs[0];
  if (!template) return new Response("No designs available", { status: 404 });
  return designPreview(template, true);
}
