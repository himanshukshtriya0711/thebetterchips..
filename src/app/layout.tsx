import type { Metadata, Viewport } from "next";
import { Bowlby_One, Lilita_One, Mukta } from "next/font/google";
import "./globals.css";

const logo = Bowlby_One({ weight: "400", subsets: ["latin"], variable: "--font-logo" });
const display = Lilita_One({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const body = Mukta({ weight: ["400", "600"], subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "The Better Chips: palm-oil-free chips",
  description: "Long-cut banana chips fried in 100% rice bran oil, in three Indian flavours. No palm oil. No compromises.",
};
export const viewport: Viewport = { themeColor: "#141212" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${logo.variable} ${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
