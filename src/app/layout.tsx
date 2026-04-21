import type { Metadata } from "next";
import "./globals.css";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  metadataBase: new URL("https://screenshotcomposer.com"),
  title: {
    default: "ScreenShotComposer — App Store screenshots, scripted",
    template: "%s · ScreenShotComposer",
  },
  description:
    "A native macOS app + headless CLI for composing App Store screenshots. Designed for humans and built to be driven by AI agents.",
  openGraph: {
    title: "ScreenShotComposer",
    description:
      "Compose App Store screenshots with a native Mac app or a scriptable CLI. Skills, templates, and a JSON-first format that AI agents love.",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="bg-plate text-ink antialiased">
      <body className="min-h-screen flex flex-col font-sans">
        <SiteNav />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
