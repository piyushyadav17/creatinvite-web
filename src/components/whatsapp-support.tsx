"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const SUPPORT_NUMBER = "919910222330";
const SUPPORT_MESSAGE = "Hi CreateInvite! I would like some help with creating a digital invitation.";
const SUPPORT_URL = `https://wa.me/${SUPPORT_NUMBER}?text=${encodeURIComponent(SUPPORT_MESSAGE)}`;
const PUBLIC_PAGES = new Set(["/", "/templates", "/pricing", "/support", "/privacy", "/terms", "/about", "/contact", "/faq", "/how-it-works", "/blog"]);

export default function WhatsAppSupport({ placement = "floating" }: { placement?: "floating" | "footer" }) {
  const pathname = usePathname();
  const path = pathname?.replace(/\/$/, "") || "/";
  const enabled = PUBLIC_PAGES.has(path) || /^\/(occasions|blog|templates)\/[a-z0-9-]+$/.test(path);
  const [visibleFooterPath, setVisibleFooterPath] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled || placement !== "floating") return;
    const footer = document.querySelector("[data-site-footer]");
    if (!footer) return;
    const observer = new IntersectionObserver(([entry]) => {
      setVisibleFooterPath(entry.isIntersecting ? path : null);
    });
    observer.observe(footer);
    return () => observer.disconnect();
  }, [enabled, path, placement]);

  if (!enabled) return null;
  const floating = placement === "floating";
  if (floating && (visibleFooterPath === path || path.startsWith("/templates/"))) return null;

  return (
    <a
      href={SUPPORT_URL}
      data-support-action=""
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp (opens in a new tab)"
      title="Chat with us on WhatsApp"
      data-whatsapp-placement={placement}
      className={cn(
        "createinvite-whatsapp inline-flex min-w-14 shrink-0 items-center justify-center gap-2 rounded-full border border-white/20 bg-[#137C46] px-4 py-3 font-label text-label-md font-semibold text-white transition-colors hover:bg-[#10683B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#137C46]",
        floating
          ? "fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-30 min-h-14 shadow-lg sm:bottom-6 sm:right-6 sm:px-5"
          : "min-h-11 w-fit",
      )}
    >
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-6 shrink-0" aria-hidden="true">
        <path d="M12.04 2a9.85 9.85 0 0 0-8.53 14.77L2 22l5.36-1.4A9.91 9.91 0 1 0 12.04 2Zm0 18.16a8.21 8.21 0 0 1-4.18-1.14l-.3-.18-3.18.83.85-3.1-.2-.32a8.23 8.23 0 1 1 7.01 3.91Zm4.52-6.16c-.25-.12-1.46-.72-1.69-.8-.22-.09-.39-.13-.55.12-.17.25-.64.8-.78.97-.15.16-.29.18-.54.06-.25-.13-1.05-.39-2-1.24-.74-.66-1.24-1.47-1.39-1.72-.14-.25-.01-.39.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.16.04-.31-.02-.43-.06-.13-.56-1.35-.76-1.84-.2-.49-.41-.42-.56-.43h-.47c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07s.89 2.4 1.01 2.56c.12.17 1.74 2.66 4.22 3.73.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.47-.07 1.46-.6 1.66-1.18.21-.58.21-1.08.15-1.18-.06-.1-.23-.16-.48-.29Z"/>
      </svg>
      <span className={floating ? "hidden sm:inline" : undefined}>Chat with us</span>
    </a>
  );
}
