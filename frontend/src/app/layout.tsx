import type { Metadata } from "next";
import type { ReactNode } from "react";
import { JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/ui/Navbar";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { ThemeProvider } from "@/components/ui/ThemeProvider";

const sans = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CareerPath — Explainable Career & Education Advisor",
  description:
    "Stage-aware career guidance built on SCCT, CASVE, and Explainable AI.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark ${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-surface-canvas font-sans text-[#16181d] antialiased dark:bg-surface-darkCanvas dark:text-[#f4f4f5]">
        <ThemeProvider>
          <MotionProvider>
            <Navbar />
            <div className="mx-auto max-w-[1360px] border-x border-black/10 px-5 py-8 dark:border-white/10 sm:px-8 lg:px-12">
              <main>{children}</main>
              <footer className="mt-16 flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-5 font-mono text-[11px] text-slate-500 dark:border-white/10 dark:text-zinc-500">
                <span>CAREERPATH · GROUP G29 · RVITM ISE</span>
                <span>{"// SCCT · CASVE · EXPLAINABLE AI"}</span>
              </footer>
            </div>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
