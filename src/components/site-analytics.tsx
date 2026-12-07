"use client";

import { Analytics } from "@vercel/analytics/next";
import { isMarketingPath } from "@/lib/public-seo-paths";

const publicPaths = new Set([
  "/", "/templates", "/pricing", "/support", "/privacy", "/terms",
  "/create", "/create/details", "/editor", "/preview", "/resume", "/login",
]);

export default function SiteAnalytics() {
  return (
    <Analytics
      beforeSend={(event) => {
        try {
          const url = new URL(event.url, window.location.origin);
          // Exclude preview traffic and private invitation/account/admin routes.
          if (!["createinvite.in", "www.createinvite.in"].includes(url.hostname)) return null;
          const path = url.pathname.replace(/\/$/, "") || "/";
          if (!publicPaths.has(path) && !isMarketingPath(path)) return null;

          // Never send invitation IDs, report codes, tokens or query parameters.
          url.search = "";
          url.hash = "";
          return { ...event, url: url.toString() };
        } catch {
          return null;
        }
      }}
    />
  );
}
