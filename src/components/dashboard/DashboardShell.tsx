"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  Award,
  BarChart3,
  Bookmark,
  BookOpen,
  Bot,
  BrainCircuit,
  Calculator,
  CalendarClock,
  CheckSquare,
  ClipboardCheck,
  Compass,
  FileText,
  Flame,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Microscope,
  Shield,
  Sparkles,
  Timer,
  Trophy,
  User,
  Users,
  Video,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { FloatingAiWidget } from "@/components/ai/FloatingAiWidget";
import { PageTransition } from "@/components/ui/MotionPrimitives";
import { AvatarBadge } from "./AvatarBadge";
import { getPathwayInfo } from "@/data/pathways";
import type { StudentProfile } from "@/types/database";

interface DashboardShellProps {
  profile: StudentProfile;
  children: React.ReactNode;
}

const NAV_GROUPS: {
  heading: string;
  items: { href: string; label: string; icon: LucideIcon }[];
}[] = [
  {
    heading: "Learn",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/dashboard/learning", label: "My Learning", icon: BookOpen },
      { href: "/dashboard/notes", label: "Smart Notes", icon: Sparkles },
      { href: "/dashboard/diagrams", label: "Interactive Diagrams", icon: Microscope },
      { href: "/dashboard/numerical-lab", label: "Numerical Lab", icon: Calculator },
      { href: "/dashboard/syllabus", label: "MEC Micro-Syllabus", icon: Layers },
      { href: "/dashboard/materials", label: "Study Materials", icon: FileText },
    ],
  },
  {
    heading: "Practice",
    items: [
      { href: "/dashboard/practice", label: "Practice MCQs", icon: ClipboardCheck },
      { href: "/dashboard/omr", label: "OMR Practice Mode", icon: CheckSquare },
      { href: "/dashboard/simulator", label: "CEE Simulator", icon: Timer },
      { href: "/dashboard/adaptive", label: "Adaptive Drill", icon: BrainCircuit },
      { href: "/dashboard/qotd", label: "Question of the Day", icon: Zap },
    ],
  },
  {
    heading: "Revise",
    items: [
      { href: "/dashboard/mistakes", label: "Mistake Notebook", icon: AlertTriangle },
      { href: "/dashboard/revision", label: "Smart Revision (D1–D30)", icon: Layers },
      { href: "/dashboard/bookmarks", label: "Saved Bookmarks", icon: Bookmark },
    ],
  },
  {
    heading: "Analyze",
    items: [
      { href: "/dashboard/analytics", label: "Mastery & Analytics", icon: BarChart3 },
      { href: "/dashboard/roadmap", label: "Rank Roadmap", icon: Compass },
      { href: "/dashboard/results", label: "Test Results", icon: Award },
      { href: "/dashboard/planner", label: "Smart Planner", icon: CalendarClock },
      { href: "/dashboard/study-tracker", label: "Study Tracker", icon: Flame },
    ],
  },
  {
    heading: "Community",
    items: [
      { href: "/dashboard/community", label: "Doubt Community", icon: MessageSquare },
      { href: "/dashboard/rooms", label: "Study Rooms", icon: Video },
      { href: "/dashboard/leaderboard", label: "Leaderboard", icon: Trophy },
      { href: "/dashboard/achievements", label: "Achievements", icon: Award },
      { href: "/dashboard/ai", label: "CEE Nepal AI", icon: Bot },
      { href: "/dashboard/profile", label: "Profile & Settings", icon: User },
    ],
  },
];

const ADMIN_LINKS: { href: string; label: string; icon: LucideIcon; exact?: boolean }[] = [
  { href: "/admin", label: "Admin Portal", icon: Shield, exact: true },
  { href: "/admin/curriculum", label: "Curriculum Manager", icon: BookOpen },
  { href: "/admin/syllabus", label: "MEC Syllabus Audit", icon: Layers },
  { href: "/admin/notes", label: "Smart Notes CMS", icon: Sparkles },
  { href: "/admin/materials", label: "Study Materials", icon: FileText },
  { href: "/admin/assessments", label: "Question Bank & Exams", icon: ClipboardCheck },
  { href: "/admin/qotd", label: "QOTD Scheduler", icon: Zap },
  { href: "/admin/support", label: "Support & Bug Queue", icon: MessageSquare },
  { href: "/admin/students", label: "Students", icon: Users },
  { href: "/admin/analytics", label: "Platform Analytics", icon: BarChart3 },
];

export function DashboardShell({ profile, children }: DashboardShellProps) {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathway = getPathwayInfo(profile.learning_pathway);

  function renderNavLinks(onNavigate?: () => void) {
    return (
      <nav className="space-y-5" aria-label="Dashboard navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.heading} className="space-y-1">
            <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400/80">
              {group.heading}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2 text-[13px] font-semibold transition-all ${
                    active
                      ? "bg-gradient-to-r from-[#1D4ED8] to-[#2563EB] text-white shadow-sm shadow-blue-600/20"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? "text-cyan-200" : ""
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}

        {profile.role === "admin" && (
          <div className="pt-4 border-t border-white/10 space-y-1">
            <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-amber-300/80">
              Administration
            </p>
            {ADMIN_LINKS.map((item) => {
              const Icon = item.icon;
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2 text-[13px] font-semibold transition-colors ${
                    active
                      ? "bg-amber-400 text-slate-950 font-bold"
                      : "text-amber-200/90 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </nav>
    );
  }

  const hideFloatingAi =
    pathname.startsWith("/dashboard/ai") ||
    pathname.startsWith("/dashboard/practice/attempt/");

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#060F1E] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 bg-[#071426] text-white border-r border-slate-800/80">
        <div className="px-5 py-5 border-b border-white/10">
          <BrandLogo href="/dashboard" variant="light" />
        </div>

        <div className="p-4 flex-1 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-5">
            <Link
              href="/dashboard/profile"
              className="rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 p-3 flex items-center gap-3 transition-colors"
            >
              <AvatarBadge
                fullName={profile.full_name}
                avatarUrl={profile.avatar_url}
                size="md"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">
                  {profile.username ? `@${profile.username}` : profile.full_name}
                </p>
                <p className="text-[11px] font-semibold text-cyan-300/90 truncate">
                  {pathway.shortTitle}
                </p>
              </div>
            </Link>

            {renderNavLinks()}
          </div>

          <div className="pt-4 border-t border-white/10 space-y-2 mt-6">
            <ThemeToggle variant="sidebar" />
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-300 hover:bg-red-500/15 hover:text-red-200 transition-colors"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                <span>Logout</span>
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-72 min-w-0">
        <header className="lg:hidden sticky top-0 z-30 bg-white/90 dark:bg-[#071426]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 h-16 flex items-center justify-between">
          <BrandLogo href="/dashboard" size="sm" />
          <div className="flex items-center gap-2">
            <ThemeToggle variant="compact" />
            <Link href="/dashboard/profile" aria-label="Open profile">
              <AvatarBadge
                fullName={profile.full_name}
                avatarUrl={profile.avatar_url}
                size="sm"
              />
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open dashboard menu"
              className="rounded-xl border border-slate-200 dark:border-slate-700 p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </header>

        <AnimatePresence>
          {drawerOpen && (
            <div className="lg:hidden fixed inset-0 z-50 flex">
              <m.div
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reduced ? undefined : { opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
                onClick={() => setDrawerOpen(false)}
              />
              <m.div
                initial={reduced ? false : { x: "-100%" }}
                animate={{ x: 0 }}
                exit={reduced ? undefined : { x: "-100%" }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 w-72 max-w-[85vw] bg-[#071426] text-white flex flex-col justify-between p-5 shadow-2xl overflow-y-auto"
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between pb-4 border-b border-white/10">
                    <BrandLogo href="/dashboard" variant="light" size="sm" />
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(false)}
                      aria-label="Close dashboard menu"
                      className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="rounded-xl bg-white/5 border border-white/10 p-3 flex items-center gap-3">
                    <AvatarBadge
                      fullName={profile.full_name}
                      avatarUrl={profile.avatar_url}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate">
                        {profile.full_name}
                      </p>
                      <p className="text-xs text-cyan-300 truncate">
                        {pathway.shortTitle}
                      </p>
                    </div>
                  </div>

                  {renderNavLinks(() => setDrawerOpen(false))}
                </div>

                <div className="pt-4 border-t border-white/10 space-y-2 mt-6">
                  <ThemeToggle variant="sidebar" />
                  <form action="/auth/signout" method="post">
                    <button
                      type="submit"
                      className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-300 hover:bg-red-500/15 hover:text-red-200 transition-colors"
                    >
                      <LogOut className="h-4 w-4 shrink-0" />
                      <span>Logout</span>
                    </button>
                  </form>
                </div>
              </m.div>
            </div>
          )}
        </AnimatePresence>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 max-w-6xl w-full mx-auto min-w-0 focus:outline-none"
        >
          <PageTransition key={pathname}>{children}</PageTransition>
        </main>
      </div>

      {!hideFloatingAi && (
        <FloatingAiWidget
          userId={profile.id}
          initialGeminiConsent={Boolean(profile.gemini_consent)}
        />
      )}
    </div>
  );
}
