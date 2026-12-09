import type { MetadataRoute } from "next";
import { absolute } from "@/lib/seo";
export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV === "preview") return { rules: { userAgent: "*", disallow: "/" } };
  // Private HTML routes remain crawlable so noindex can be discovered. Auth is the security boundary.
  const disallow = ["/api/", "/auth/"];
  const allow = ["/", "/api/template-artwork/"];
  return { rules: [
    { userAgent: "*", allow, disallow },
    { userAgent: "OAI-SearchBot", allow, disallow },
    { userAgent: "PerplexityBot", allow, disallow },
    { userAgent: "Claude-SearchBot", allow, disallow },
    // Conservative default: search discovery is separate from model-training permission.
    { userAgent: ["GPTBot", "ClaudeBot", "Google-Extended"], disallow: "/" },
  ], sitemap: absolute("/sitemap.xml") };
}
