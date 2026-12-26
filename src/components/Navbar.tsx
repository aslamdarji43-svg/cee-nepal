"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  LayoutDashboard,
  Menu,
  Sparkles,
  Stethoscope,
  User,
  X,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { ThemeToggle } from "./ThemeToggle";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

const PRIMARY_LINKS = [
  { href: "/", label: "Home" },
  { href: "/pathways/cee-mecee-bl", label: "CEE Preparation", featured: true },
  { href: "/sample", label: "Free Sample" },
  { href: "/dashboard/notes", label: "Smart Notes" },
  { href: "/dashboard/leaderboard", label: "Leaderboard" },
  { href: "/dashboard/qotd", label: "Daily Challenge" },
  { href: "/dashboard/ai", label: "AI Assistant" },
];

const MORE_LEARNING_LINKS = [
  {
    href: "/dashboard/study-tracker",
    label: "Study Tracker",
    note: "Daily focus blocks & NPT streak protection",
  },
  {
    href: "/dashboard/community",
    label: "Doubt Community",
    note: "Peer medical entrance Q&A and virtual study rooms",
  },
  {
    href: "/pathways/neb-pcb?level=class-11",
    label: "NEB Class 11",
    note: "Grade 11 Physics, Chemistry & Biology",
  },
  {
    href: "/pathways/neb-pcb?level=class-12",
    label: "NEB Class 12",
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
  const reduced = useReducedMotion();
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
    <header className="sticky top-0 z-40 w-full bg-white/85 dark:bg-[#071426]/85 backdrop-blur-xl border-b border-slate-200/75 dark:border-slate-800/80 transition-colors">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <BrandLogo />

        {/* Desktop Primary Navigation */}
        <nav
          className="hidden xl:flex items-center gap-1"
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
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all border ${
                    active
                      ? "bg-[#1D4ED8] text-white border-[#1D4ED8] shadow-sm shadow-blue-500/25"
                      : "bg-blue-50/90 dark:bg-blue-950/70 text-[#1D4ED8] dark:text-cyan-300 border-blue-200 dark:border-blue-800 hover:bg-[#1D4ED8] hover:text-white dark:hover:text-white"
                  }`}
                >
                  <Stethoscope className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative rounded-xl px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? "text-[#0B1F3A] dark:text-white"
                    : "text-slate-600 dark:text-slate-300 hover:text-[#0B1F3A] dark:hover:text-white"
                }`}
              >
                {active && (
                  <m.span
                    layoutId="navbar-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-slate-100 dark:bg-white/10 -z-10"
                  />
                )}
                {item.href === "/dashboard/notes" ? (
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-cyan-600 dark:text-cyan-400" />
                    {item.label}
                  </span>
                ) : (
                  item.label
                )}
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
              className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                pathname.startsWith("/pathways/neb-pcb") ||
                pathname.startsWith("/pathways/prc") ||
                pathname.startsWith("/dashboard/community")
                  ? "text-[#1D4ED8] dark:text-cyan-300 bg-slate-100 dark:bg-white/10"
                  : "text-slate-600 dark:text-slate-300 hover:text-[#0B1F3A] dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-white/10"
              }`}
            >
              <span>More Learning</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  moreOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {moreOpen && (
                <m.div
                  role="menu"
                  initial={reduced ? false : { opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduced ? undefined : { opacity: 0, y: 4, scale: 0.97 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#0D192B] p-2 shadow-xl z-50"
                >
                  <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Community &amp; Secondary Portals
                  </p>
                  {MORE_LEARNING_LINKS.map((sub) => (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      role="menuitem"
                      onClick={() => setMoreOpen(false)}
                      className="block rounded-xl px-3 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
                    >
                      <p className="text-xs font-bold text-[#0B1F3A] dark:text-white">
                        {sub.label}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {sub.note}
                      </p>
                    </Link>
                  ))}
                </m.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* Right Actions */}
        <div className="hidden xl:flex items-center gap-2 shrink-0">
          <ThemeToggle variant="navbar" />
          {isLoggedIn ? (
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard/profile"
                aria-label="Student Profile"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-[#1D4ED8] transition-colors"
                title="Profile & Settings"
              >
                <User className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] dark:bg-[#1D4ED8] px-4 py-2 text-xs font-bold text-white hover:opacity-95 active:scale-[0.98] transition-all shadow-sm"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Dashboard
              </Link>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-xl px-3.5 py-2 text-xs font-bold text-[#0B1F3A] dark:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
              >
                Login
              </Link>
              <Link
                href="/register?pathway=cee-mecee-bl"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E40AF] active:scale-[0.98] transition-all shadow-sm shadow-blue-500/20"
              >
                Register
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </div>

        {/* Tablet/Mobile Toggle */}
        <div className="xl:hidden flex items-center gap-2">
          <ThemeToggle variant="compact" />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200/80 dark:border-slate-700 p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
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
      <AnimatePresence>
        {mobileOpen && (
          <m.div
            initial={reduced ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduced ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="xl:hidden overflow-hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#071426] shadow-xl"
          >
            <div className="px-4 py-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {PRIMARY_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                      item.featured
                        ? "bg-[#1D4ED8] text-white"
                        : "text-slate-700 dark:text-blue-100 hover:bg-slate-100 dark:hover:bg-white/10"
                    }`}
                  >
                    {item.featured && <Stethoscope className="h-4 w-4" />}
                    {item.href === "/dashboard/notes" && (
                      <Sparkles className="h-4 w-4 text-cyan-500" />
                    )}
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
                <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Community &amp; Secondary Portals
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {MORE_LEARNING_LINKS.map((sub) => (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-blue-100 hover:bg-slate-50 dark:hover:bg-white/10"
                    >
                      {sub.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-2">
                {isLoggedIn ? (
                  <>
                    <Link
                      href="/dashboard/profile"
                      onClick={() => setMobileOpen(false)}
                      className="sm:flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-sm font-bold text-[#0B1F3A] dark:text-white"
                    >
                      <User className="h-4 w-4" />
                      Profile
                    </Link>
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="sm:flex-[2] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] dark:bg-[#1D4ED8] px-4 py-2.5 text-sm font-bold text-white"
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
                      className="flex-1 text-center rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-sm font-bold text-[#0B1F3A] dark:text-white"
                    >
                      Login
                    </Link>
                    <Link
                      href="/register?pathway=cee-mecee-bl"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-sm font-bold text-white"
                    >
                      Register for CEE
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </>
                )}
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-40 w-full h-16 bg-white/85 dark:bg-[#071426]/85 border-b border-slate-200/75 dark:border-slate-800/80" />
      }
    >
      <NavbarInner />
    </Suspense>
  );
}
