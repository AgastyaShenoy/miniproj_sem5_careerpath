"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, Sun, X } from "lucide-react";
import { motion } from "motion/react";
import { useTheme } from "./ThemeProvider";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Advisor" },
  { href: "/assess", label: "Assessment" },
  { href: "/explore", label: "Explore" },
  { href: "/compare", label: "Compare" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/profile", label: "Profile" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 border-b border-black/15 bg-surface-canvas/90 backdrop-blur-md dark:border-white/10 dark:bg-surface-darkCanvas/90">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between border-x border-black/15 px-5 py-3.5 dark:border-white/10 sm:px-8 lg:px-12">
        <Link
          href="/"
          className="text-base font-bold tracking-tight text-[#16181d] dark:text-white"
        >
          CareerPath
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative rounded-md px-3 py-1.5 font-mono text-xs transition-colors ${
                  active
                    ? "text-[#16181d] dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-md bg-white ring-1 ring-black/15 dark:bg-white/10 dark:ring-white/15"
                  />
                )}
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-black/20 bg-white text-slate-800 transition-colors hover:bg-surface-muted dark:border-white/20 dark:bg-transparent dark:text-zinc-300 dark:hover:bg-white/10"
          >
            {theme === "dark" ? (
              <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
            ) : (
              <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
          </button>

          <Link
            href="/assess"
            className="hidden rounded-md border border-black/25 bg-white px-3.5 py-1.5 font-mono text-xs font-medium text-[#16181d] transition-colors hover:bg-[#16181d] hover:text-white dark:border-white/25 dark:bg-transparent dark:text-white dark:hover:bg-white/10 sm:inline-flex"
          >
            Take Assessment
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-black/20 bg-white text-slate-800 dark:border-white/20 dark:bg-transparent dark:text-zinc-200 md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className="border-t border-black/15 bg-white px-5 py-3 dark:border-white/10 dark:bg-surface-darkCard md:hidden"
        >
          <div className="grid gap-1">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-md px-3 py-2 font-mono text-xs ${
                    active
                      ? "bg-surface-muted font-semibold text-[#16181d] dark:bg-white/10 dark:text-white"
                      : "text-slate-700 hover:bg-surface-muted dark:text-zinc-300 dark:hover:bg-white/5"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
