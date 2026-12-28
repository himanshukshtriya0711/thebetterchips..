import type { Metadata, Viewport } from "next";
import { Bowlby_One, Lilita_One, Mukta } from "next/font/google";
import { SiteProvider } from "@/components/SiteContext";
import { addressOf, getSite } from "@/server/site";
import "./globals.css";

const logo = Bowlby_One({ weight: "400", subsets: ["latin"], variable: "--font-logo" });
const display = Lilita_One({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const body = Mukta({ weight: ["400", "600"], subsets: ["latin"], variable: "--font-body" });

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return {
    metadataBase: new URL(addressOf(site)),
    title: "The Better Chips",
    robots: site.seo.hidden ? { index: false } : undefined,
    verification: site.seo.google ? { google: site.seo.google } : undefined,
  };
}
export const viewport: Viewport = { themeColor: "#141212" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${logo.variable} ${display.variable} ${body.variable}`}>
      <body><SiteProvider site={await getSite()}>{children}</SiteProvider></body>
    </html>
  );
}
