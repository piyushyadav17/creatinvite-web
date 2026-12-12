import { getActiveCatalog } from "@/lib/catalog-server";
import { designPreview } from "@/lib/design-og";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const template = (await getActiveCatalog()).find(t => t.id === id);
  if (!template) return new Response("Template unavailable", { status: 404 });
  return designPreview(template);
}
