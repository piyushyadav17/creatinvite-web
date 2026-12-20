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
    other: {
      "google-adsense-account": "ca-pub-7322920995824184",
    },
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
        <link rel="preload" href="/fonts/pt-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/cormorant-latin-wght-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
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
