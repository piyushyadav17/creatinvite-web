import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Toaster } from "sonner";
import DraftHydration from "@/components/draft-hydration";
import "./globals.css";
import ConfirmationProvider from "@/components/confirmation-provider";
import SiteAnalytics from "@/components/site-analytics";
import GoogleAnalytics from "@/components/google-analytics";
import WhatsAppSupport from "@/components/whatsapp-support";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.createinvite.in"),
  openGraph: { type: "website", siteName: "CreateInvite", title: "Create beautiful digital invitations", description: "Personalize invitations in English or Hindi and share on WhatsApp.", images: ["/images/createinvite-icon.png"] },
  title: {
    default: "CreateInvite | Beautiful digital invitations for every celebration",
    template: "%s | CreateInvite",
  },
  description:
    "Create stunning wedding, birthday and festival invitations in English and Hindi. Personalize, download and share on WhatsApp in minutes.",
  verification: {
    google: "UxP09mm_sT4YD4y4VNdZ_nESbwimPxWAgnRgcXvnvp4",
  },
  icons: {
    icon: "/images/createinvite-icon.png",
    shortcut: "/images/createinvite-icon.png",
    apple: "/images/createinvite-icon.png",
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
      lang="en"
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
