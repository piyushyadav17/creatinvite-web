"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const CONTAINER_ID = "GTM-N5V5GR3Z";
const PUBLIC_PAGES = new Set(["/", "/templates", "/pricing", "/privacy", "/terms"]);
const OCCASION_PAGE = /^\/occasions\/(wedding|birthday|engagement|haldi|mehendi|housewarming|baby-shower|anniversary|festival)$/;
type TagWindow = Window & { dataLayer?: unknown[] };

export default function GoogleTagManager() {
  const pathname = usePathname();
  const search = useSearchParams();
  const query = search.toString();
  const lastPage = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || !["createinvite.in", "www.createinvite.in"].includes(window.location.hostname)) return;
    const path = pathname.replace(/\/$/, "") || "/";
    const allowed = (PUBLIC_PAGES.has(path) || OCCASION_PAGE.test(path)) && !query && !window.location.hash;
    const tagWindow = window as TagWindow;

    if (!allowed) {
      lastPage.current = null;
      tagWindow.dataLayer?.push({ createinvite_tracking_allowed: false });
      return;
    }

    const dataLayer = (tagWindow.dataLayer ??= []);
    if (!document.getElementById("createinvite-gtm")) {
      dataLayer.push({ createinvite_tracking_allowed: true });
      dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      const script = document.createElement("script");
      script.id = "createinvite-gtm";
      script.async = true;
      script.src = "https://www.googletagmanager.com/gtm.js?id=" + CONTAINER_ID;
      document.head.appendChild(script);
    }
    if (lastPage.current === path) return;
    lastPage.current = path;
    // Configure the container to use this event, not automatic history triggers.
    dataLayer.push({
      event: "createinvite_public_page_view",
      createinvite_tracking_allowed: true,
      page_location: window.location.origin + path,
      page_referrer: "",
    });
  }, [pathname, query]);

  return null;
}
