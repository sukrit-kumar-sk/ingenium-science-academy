import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { Toaster } from "@/components/ui";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";

export const viewport: Viewport = {
  themeColor: "#060B1F",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Ingenium Science Academy",
    template: "%s | Ingenium Science Academy",
  },
  description:
    "Ingenium Science Academy — a modern virtual science summer camp platform inspiring curious young scientists across grades K–8.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    type: "website",
    siteName: "Ingenium Science Academy",
    title: "Ingenium Science Academy",
    description:
      "Virtual Science Summer Camp — Explore, Discover, and Apply real-world science for grades K–8.",
    images: [
      {
        url: "/images/og-image.png",
        width: 1200,
        height: 630,
        alt: "Ingenium Science Academy — Mission Crest emblem and virtual science summer camp banner",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ingenium Science Academy",
    description:
      "Virtual Science Summer Camp — Explore, Discover, and Apply real-world science for grades K–8.",
    images: ["/images/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${spaceGrotesk.variable} ${inter.variable} dark h-full`}
    >
      <body className="flex min-h-full flex-col bg-space-950 font-sans text-ink-50 antialiased selection:bg-cyan-400/25 selection:text-ink-50">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
