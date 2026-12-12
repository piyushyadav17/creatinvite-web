import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { Template } from "@/lib/data";
import { luxeArtworkPath } from "@/lib/luxe-artwork";

// Only read the bundled public artwork. Never fetch arbitrary admin or customer URLs.
async function artwork(id: string) {
  if (!/^[a-z0-9-]+$/.test(id) || id.startsWith("custom-")) return null;
  try {
    const svg = await readFile(join(process.cwd(), "public", luxeArtworkPath(id)));
    return "data:image/svg+xml;base64," + svg.toString("base64");
  } catch {
    return null;
  }
}

export async function designPreview(template: Template, collection = false) {
  const image = await artwork(template.id);
  const heading = collection ? template.eventLabel + " Invitations" : template.name;
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: "#344232", padding: 40, color: "#fffaee" }}>
      <div style={{ display: "flex", width: "100%", alignItems: "center", justifyContent: "center", border: "2px solid #cbae72", padding: 22 }}>
        {image && (
          // next/og embeds these local bytes directly in the rendered PNG.
          // eslint-disable-next-line @next/next/no-img-element
          <img width={332} height={498} src={image} alt="" />
        )}
        <div style={{ display: "flex", flexDirection: "column", padding: "0 48px", width: image ? 730 : 1000, gap: 32 }}>
          <div style={{ display: "flex", fontSize: 25, letterSpacing: 5, color: "#eacb89" }}>CREATEINVITE.IN</div>
          <div style={{ display: "flex", fontSize: heading.length > 42 ? 46 : 60, fontWeight: 700, lineHeight: 1.1 }}>{heading.slice(0, 86)}</div>
          <div style={{ display: "flex", fontSize: 30 }}>{collection ? "Choose a free design" : template.eventLabel + " invitation"}</div>
          <div style={{ display: "flex", fontSize: 26, color: "#eacb89" }}>Personalize in English or Hindi</div>
        </div>
      </div>
    </div>,
    { width: 1200, height: 630, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } },
  );
}
