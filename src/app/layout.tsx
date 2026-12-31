import type { Metadata, Viewport } from "next";
import type { ReactElement } from "react";
import { Fraunces, Hanken_Grotesk, IBM_Plex_Mono } from "next/font/google";
import { BootScript } from "@/components/boot-script";
import { Providers } from "@/components/providers";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["SOFT", "WONK", "opsz"],
});

const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"] });

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: {
    default: "Nick Munene — Engineer, builder, systems thinker",
    template: "%s — Nick Munene",
  },
  description: "Nick Munene — software engineering, applied AI and connected systems.",
};

export const viewport: Viewport = { themeColor: "#f3ebdd" };

export default function RootLayout({ children }: LayoutProps<"/">): ReactElement {
  return (
    <html
      lang="en"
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
