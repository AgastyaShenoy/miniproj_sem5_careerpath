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

function CornerCrosshair({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute select-none font-mono text-xs leading-none text-black/35 dark:text-white/35 ${className}`}
    >
      +
    </span>
  );
}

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
            <div className="relative mx-auto max-w-[1360px] border-x border-black/15 px-5 py-8 dark:border-white/10 sm:px-8 lg:px-12">
              <CornerCrosshair className="-left-[4.5px] -top-[6px]" />
              <CornerCrosshair className="-right-[4.5px] -top-[6px]" />
              <CornerCrosshair className="-bottom-[6px] -left-[4.5px]" />
              <CornerCrosshair className="-bottom-[6px] -right-[4.5px]" />

              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-28 hidden -rotate-90 origin-top-left select-none font-mono text-[10px] tracking-[0.2em] text-black/35 dark:text-white/30 xl:block"
              >
                {"// CAREERPATH · SCCT + XAI"}
              </span>

              <main>{children}</main>

              <footer className="mt-16 flex flex-wrap items-center justify-between gap-2 border-t border-black/15 pt-5 font-mono text-[11px] text-slate-600 dark:border-white/10 dark:text-zinc-500">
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
