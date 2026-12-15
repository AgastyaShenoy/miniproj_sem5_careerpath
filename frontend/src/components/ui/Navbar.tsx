"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Menu, Moon, Sun, X } from "lucide-react";
import { motion } from "motion/react";
import { useTheme } from "./ThemeProvider";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Advisor" },
  { href: "/assess", label: "Assessment" },
  { href: "/explore", label: "Explore Paths" },
  { href: "/compare", label: "Compare" },
  { href: "/roadmap", label: "Skill Roadmap" },
  { href: "/profile", label: "Profile" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 border-b border-surface-border bg-surface-canvas/90 backdrop-blur-md dark:border-surface-darkBorder dark:bg-surface-darkCanvas/90">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between px-5 py-3.5 sm:px-8 lg:px-12">
        <Link
          href="/"
          className="group flex items-center gap-2.5 font-semibold text-[#16181d] dark:text-[#f5f4ec]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
            <Compass className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <span className="font-display text-lg tracking-tight">CareerPath</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative rounded-xl px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "text-brand-700 dark:text-orange-200"
                    : "text-slate-600 hover:text-slate-900 dark:text-stone-400 dark:hover:text-[#f5f4ec]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-xl bg-brand-50 ring-1 ring-brand-100 dark:bg-brand-900/40 dark:ring-brand-700/40"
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
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-surface-border bg-white text-slate-700 shadow-sm transition-colors hover:bg-surface-muted dark:border-surface-darkBorder dark:bg-surface-darkCard dark:text-stone-200 dark:hover:bg-surface-darkMuted"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>

          <Link
            href="/assess"
            className="hidden rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-medium text-white shadow-sm transition-all duration-150 hover:bg-brand-700 active:scale-[0.98] sm:inline-flex"
          >
            Take Assessment
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-surface-border bg-white text-slate-700 dark:border-surface-darkBorder dark:bg-surface-darkCard dark:text-stone-200 md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className="border-t border-surface-border bg-white px-5 py-3 dark:border-surface-darkBorder dark:bg-surface-darkCard md:hidden"
        >
          <div className="grid gap-1">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3 py-2 text-sm font-medium ${
                    active
                      ? "bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-orange-200"
                      : "text-slate-700 hover:bg-surface-muted dark:text-stone-300 dark:hover:bg-surface-darkMuted"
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
