import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Toaster } from "sonner";
import DraftHydration from "@/components/draft-hydration";
import "./globals.css";
import ConfirmationProvider from "@/components/confirmation-provider";
import SiteAnalytics from "@/components/site-analytics";
import GoogleAnalytics from "@/components/google-analytics";
import WhatsAppSupport from "@/components/whatsapp-support";
import { SITE, HOME_TITLE, HOME_DESCRIPTION, BRAND, IS_PREVIEW } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  ...(IS_PREVIEW ? {robots:{index:false,follow:false}} : {}),
  openGraph: { type: "website", siteName: BRAND, locale: "en_IN", title: HOME_TITLE, description: HOME_DESCRIPTION, images: [{url:"/og",width:1200,height:630,alt:"CreateInvite digital invitation maker"}] },
  twitter: { card: "summary_large_image", title: HOME_TITLE, description: HOME_DESCRIPTION, images: ["/og"] },
  title: {
    default: HOME_TITLE,
    template: "%s | CreateInvite.in",
  },
  description: HOME_DESCRIPTION,
  verification: {
    google: "UxP09mm_sT4YD4y4VNdZ_nESbwimPxWAgnRgcXvnvp4",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", type: "image/x-icon", sizes: "16x16 32x32 48x48" },
      { url: "/favicon.png", type: "image/png", sizes: "96x96" },
    ],
    shortcut: "/favicon.ico",
    apple: { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
  },
};

export const viewport: Viewport = {
  themeColor: "#FAF8F5",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en-IN"
      className="bg-light-surface"
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* App Router root layout applies this stylesheet to every route. Browser loading keeps builds independent of Google Fonts. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant:ital,wght@0,500;0,600;0,700;1,500;1,600;1,700&family=Noto+Serif+Devanagari:wght@500;600;700&family=PT+Sans:wght@400;700&family=Spline+Sans+Mono:wght@500&display=swap" />
      </head>
      <body className="font-body antialiased">
        <DraftHydration />
        <ConfirmationProvider>{children}</ConfirmationProvider>
        <Toaster position="bottom-center" />
        <SiteAnalytics />
        <WhatsAppSupport />
        <Suspense fallback={null}><GoogleAnalytics /></Suspense>
      </body>
    </html>
  );
}
