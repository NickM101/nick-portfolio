import type { Metadata, Viewport } from "next";
import type { ReactElement } from "react";
import localFont from "next/font/local";
import { BootScript } from "@/components/boot-script";
import { Providers } from "@/components/providers";
import { getSiteUrl, isIndexable } from "@/lib/site";
import "./globals.css";

// Self-hosted latin subsets, so builds and dev do not depend on Google Fonts.
const fraunces = localFont({
  src: [
    {
      path: "./fonts/Fraunces-Variable.woff2",
      weight: "100 900",
      style: "normal",
    },
    {
      path: "./fonts/Fraunces-Italic.woff2",
      weight: "100 900",
      style: "italic",
    },
  ],
  variable: "--font-fraunces",
  display: "swap",
});

const hanken = localFont({
  src: "./fonts/HankenGrotesk-Variable.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-hanken",
  display: "swap",
});

const plexMono = localFont({
  src: [
    {
      path: "./fonts/IBMPlexMono-400.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/IBMPlexMono-500.woff2",
      weight: "500",
      style: "normal",
    },
  ],
  variable: "--font-plex-mono",
  display: "swap",
});

const siteTitle = "Nick Munene — Applied AI & Connected Systems Engineer";
const siteDescription = "Nick Munene — software engineer building dependable systems across applied AI, applications and connected hardware.";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: siteTitle,
    template: "%s — Nick Munene",
  },
  description: siteDescription,
  robots: isIndexable() ? undefined : { index: false, follow: false },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
  openGraph: {
    type: "website",
    siteName: "Nick Munene",
    locale: "en_KE",
    url: "/",
    title: siteTitle,
    description: siteDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
  },
};

export const viewport: Viewport = { themeColor: "#f3ebdd" };

export default function RootLayout({ children }: LayoutProps<"/">): ReactElement {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${fraunces.variable} ${hanken.variable} ${plexMono.variable} antialiased`}
    >
      <body>
        <BootScript />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
