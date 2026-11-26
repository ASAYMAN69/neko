import type { Metadata } from "next";
import localFont from "next/font/local";
import { MobileBlocker } from "@/components/mobile-blocker";
import "./globals.css";

const fredoka = localFont({
  src: [
    { path: "./fonts/fredoka-latin-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/fredoka-latin-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/fredoka-latin-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-fredoka",
  display: "swap",
});

const mPlusRounded = localFont({
  src: [
    { path: "./fonts/mplus-rounded-1c-latin-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/mplus-rounded-1c-latin-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/mplus-rounded-1c-latin-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-mplus",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Café Neko — Cozy Cat Café Simulator",
  description: "Brew warm drinks, decorate your isometric café, and care for adorable cats.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fredoka.variable} ${mPlusRounded.variable}`}>
      <body className="antialiased min-h-screen bg-cream text-ink">
        <MobileBlocker>{children}</MobileBlocker>
      </body>
    </html>
  );
}
