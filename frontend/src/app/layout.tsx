import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/ui/Navbar";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { ThemeProvider } from "@/components/ui/ThemeProvider";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CareerPath — Explainable Career & Education Advisor",
  description:
    "Stage-aware career guidance built on SCCT, CASVE, and Explainable AI.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-surface-canvas font-sans text-[#16181d] antialiased dark:bg-surface-darkCanvas dark:text-[#f5f4ec]">
        <ThemeProvider>
          <MotionProvider>
            <Navbar />
            <main className="mx-auto max-w-[1360px] px-5 py-10 sm:px-8 lg:px-12">
              {children}
            </main>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
