"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  LayoutDashboard,
  Menu,
  User,
  X,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { ThemeToggle } from "./ThemeToggle";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

const PRIMARY_LINKS = [
  { href: "/", label: "Home" },
  { href: "/pathways/cee-mecee-bl", label: "Learn", featured: true },
  { href: "/dashboard/notes", label: "Smart Notes" },
  { href: "/dashboard/practice", label: "Practice" },
  { href: "/dashboard/simulator", label: "Mock Tests" },
  { href: "/dashboard/community", label: "Community" },
];

const MORE_LEARNING_LINKS = [
  {
    href: "/sample",
    label: "Free Sample Lesson",
    note: "Preview Botany Smart Notes, diagrams & MCQs freely",
  },
  {
    href: "/dashboard/qotd",
    label: "Daily Challenge",
    note: "Daily curated CEE question of the day",
  },
  {
    href: "/dashboard/leaderboard",
    label: "Leaderboard",
    note: "Pathway-specific student rankings & streaks",
  },
  {
    href: "/dashboard/ai",
    label: "Doubt Solver Assistant",
    note: "Step-by-step explanations in English, नेपाली & Hinglish",
  },
  {
    href: "/dashboard/study-tracker",
    label: "Study Tracker",
    note: "Daily focus blocks & NPT streak tracking",
  },
  {
    href: "/pathways/neb-pcb?level=class-11",
    label: "NEB Class 11 Science",
    note: "Grade 11 Physics, Chemistry & Biology",
  },
  {
    href: "/pathways/neb-pcb?level=class-12",
    label: "NEB Class 12 Science",
    note: "Grade 12 Boards & Science Track",
  },
  {
    href: "/pathways/prc",
    label: "PRC Preparation",
    note: "Pre-Requisite Course for Diploma Students",
  },
];

function NavbarInner() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const hasSessionCookie =
      typeof document !== "undefined" && document.cookie.includes("sb-");
    if (!hasSessionCookie) return;

    let active = true;
    const supabase = createBrowserSupabaseClient();
    supabase.auth.getUser().then(({ data }) => {
      if (active && data.user) {
        setIsLoggedIn(true);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) {
        setIsLoggedIn(Boolean(session?.user));
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setMoreOpen(false);
      }
    }
    function handleEsc(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMoreOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FAF9F6] dark:bg-[#0B121D] border-b border-[#E5E2DA] dark:border-slate-800 transition-colors">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <BrandLogo />

        {/* Desktop Primary Navigation */}
        <nav
          className="hidden lg:flex items-center gap-1"
          aria-label="Primary navigation"
        >
          {PRIMARY_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            if (item.featured) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors border ${
                    active
                      ? "bg-[#0F294A] text-white border-[#0F294A]"
                      : "bg-[#EDF6F2] dark:bg-[#0E2B22] text-[#155742] dark:text-emerald-300 border-[#C7E2D6] dark:border-emerald-800/70 hover:bg-[#0F294A] hover:text-white hover:border-[#0F294A]"
                  }`}
                >
                  <span>{item.label}</span>
                </Link>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? "bg-[#EEECE6] dark:bg-slate-800 text-[#0F294A] dark:text-white"
                    : "text-slate-600 dark:text-slate-300 hover:text-[#0F294A] dark:hover:text-white hover:bg-[#F3F1EC] dark:hover:bg-slate-800/60"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          {/* More Learning Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setMoreOpen((prev) => !prev)}
              aria-expanded={moreOpen}
              aria-haspopup="menu"
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                pathname.startsWith("/pathways/neb-pcb") ||
                pathname.startsWith("/pathways/prc") ||
                pathname.startsWith("/dashboard/community") ||
                pathname.startsWith("/dashboard/ai")
                  ? "text-[#0F294A] dark:text-white bg-[#EEECE6] dark:bg-slate-800"
                  : "text-slate-600 dark:text-slate-300 hover:text-[#0F294A] dark:hover:text-white hover:bg-[#F3F1EC] dark:hover:bg-slate-800/60"
              }`}
            >
              <span>More Learning</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  moreOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {moreOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-72 rounded-xl border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] p-1.5 shadow-md z-50"
              >
                <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Tools &amp; Other Pathways
                </p>
                {MORE_LEARNING_LINKS.map((sub) => (
                  <Link
                    key={sub.href}
                    href={sub.href}
                    role="menuitem"
                    onClick={() => setMoreOpen(false)}
                    className="block rounded-lg px-3 py-2 hover:bg-[#FAF9F6] dark:hover:bg-slate-800/70 transition-colors"
                  >
                    <p className="text-xs font-semibold text-[#0F294A] dark:text-white">
                      {sub.label}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {sub.note}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Right Actions */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <ThemeToggle variant="navbar" />
          {isLoggedIn ? (
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard/profile"
                aria-label="Student Profile"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] text-slate-700 dark:text-slate-200 hover:border-[#0F294A] transition-colors"
                title="Profile & Settings"
              >
                <User className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95 transition-opacity"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Dashboard
              </Link>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-200 hover:bg-[#EEECE6] dark:hover:bg-slate-800 transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register?pathway=cee-mecee-bl"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95 transition-opacity"
              >
                Get Started
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </div>

        {/* Tablet/Mobile Toggle */}
        <div className="lg:hidden flex items-center gap-2">
          <ThemeToggle variant="compact" />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex items-center justify-center rounded-lg border border-[#E5E2DA] dark:border-slate-700 p-2 text-slate-700 dark:text-slate-200 hover:bg-[#EEECE6] dark:hover:bg-slate-800 transition-colors"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Mobile / Tablet Navigation */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E5E2DA] dark:border-slate-800 bg-[#FAF9F6] dark:bg-[#0B121D] shadow-md">
          <div className="px-4 py-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {PRIMARY_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                    item.featured
                      ? "bg-[#0F294A] text-white"
                      : "text-slate-700 dark:text-slate-200 hover:bg-[#EEECE6] dark:hover:bg-slate-800"
                  }`}
                >
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>

            <div className="pt-2 border-t border-[#E5E2DA] dark:border-slate-800 space-y-1.5">
              <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Tools &amp; Other Pathways
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {MORE_LEARNING_LINKS.map((sub) => (
                  <Link
                    key={sub.href}
                    href={sub.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0F294A]"
                  >
                    {sub.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[#E5E2DA] dark:border-slate-800 flex flex-col sm:flex-row gap-2">
              {isLoggedIn ? (
                <>
                  <Link
                    href="/dashboard/profile"
                    onClick={() => setMobileOpen(false)}
                    className="sm:flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] px-4 py-2.5 text-sm font-semibold text-[#0F294A] dark:text-white"
                  >
                    <User className="h-4 w-4" />
                    Profile
                  </Link>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="sm:flex-[2] inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Go to Dashboard
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] px-4 py-2.5 text-sm font-semibold text-[#0F294A] dark:text-white"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register?pathway=cee-mecee-bl"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    Get Started
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-40 w-full h-16 bg-[#FAF9F6] dark:bg-[#0B121D] border-b border-[#E5E2DA] dark:border-slate-800" />
      }
    >
      <NavbarInner />
    </Suspense>
  );
}
