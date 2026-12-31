import type { Metadata } from "next";
import { JetBrains_Mono, Outfit } from "next/font/google";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ScrollProgress } from "@/components/motion/scroll-progress";
import { themeScript } from "@/lib/theme";
import "@/styles/globals.css";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: {
    default: "Alfred Roshan · AI-Native Full-Stack Engineer",
    template: "%s · Alfred Roshan",
  },
  description:
    "Alfred Roshan, AI-native full-stack engineer building web and AI products with React, Node.js, LLMs and agentic workflows, from development to deployment.",
  manifest: "/manifest.json",
  icons: { icon: "/favicon.ico", apple: "/logo192.png" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // themeScript sets data-theme before React starts, so it differs from the
    // server's HTML. data-scroll-behavior keeps page changes from scrolling
    // smoothly; links within a page still do.
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${outfit.variable} ${jetBrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ScrollProgress />
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
