import type { Metadata, Viewport } from "next";
import {
  Cormorant,
  Noto_Serif_Devanagari,
  PT_Sans,
  Spline_Sans_Mono,
} from "next/font/google";
import { Toaster } from "sonner";
import DraftHydration from "@/components/draft-hydration";
import "./globals.css";

const cormorant = Cormorant({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});

const ptSans = PT_Sans({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-pt-sans",
});

const splineMono = Spline_Sans_Mono({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-spline-mono",
});

const notoDevanagari = Noto_Serif_Devanagari({
  subsets: ["devanagari"],
  weight: ["500", "600", "700"],
  variable: "--font-noto-devanagari",
});

export const metadata: Metadata = {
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
      className={`${cormorant.variable} ${ptSans.variable} ${splineMono.variable} ${notoDevanagari.variable} bg-light-surface`}
    >
      <body className="font-body antialiased">
        <DraftHydration />
        {children}
        <Toaster position="bottom-center" />
      </body>
    </html>
  );
}
