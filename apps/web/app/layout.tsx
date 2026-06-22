import type { Metadata, Viewport } from "next";
import { Inter, Sora, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/constants";
import Capabilities from "@/components/providers/Capabilities";
import SmoothScroll from "@/components/providers/SmoothScroll";
import SnapScroll from "@/components/providers/SnapScroll";
import Background from "@/components/webgl/Background";
import Cursor from "@/components/ui/Cursor";
import Navbar from "@/components/ui/Navbar";
import Menu from "@/components/ui/Menu";
import Footer from "@/components/ui/Footer";
import Preloader from "@/components/ui/Preloader";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jbmono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#05060a",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://nyra.ai"),
  title: {
    default: "NYRA — Your voice. Her intelligence.",
    template: "%s · NYRA",
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    "voice AI",
    "AI agent",
    "local-first",
    "open source assistant",
    "voice assistant",
    "on-device AI",
    "MCP",
    "Ollama",
  ],
  authors: [{ name: SITE.name }],
  openGraph: {
    type: "website",
    title: "NYRA — Your voice. Her intelligence.",
    description: SITE.description,
    siteName: SITE.name,
    url: "https://nyra.ai",
  },
  twitter: {
    card: "summary_large_image",
    title: "NYRA — Your voice. Her intelligence.",
    description: SITE.description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${sora.variable} ${mono.variable}`}
    >
      <body className="min-h-dvh bg-night text-ink antialiased">
        <a
          href="#top"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-night"
        >
          Skip to content
        </a>

        <Capabilities />
        <SnapScroll />
        <Preloader />
        <Background />
        <div className="grain-overlay" aria-hidden />
        <Cursor />
        <Navbar />
        <Menu />

        <SmoothScroll>
          <main id="top" className="relative z-10">
            {children}
          </main>
          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}
