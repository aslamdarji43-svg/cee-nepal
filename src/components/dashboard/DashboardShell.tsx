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
  BookOpenCheck,
  Bot,
  BrainCircuit,
  Calculator,
  CalendarClock,
  CheckSquare,
  ChevronDown,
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
import { AvatarBadge } from "./AvatarBadge";
import { getPathwayInfo } from "@/data/pathways";
import type { StudentProfile } from "@/types/database";

interface DashboardShellProps {
  profile: StudentProfile;
  children: React.ReactNode;
}

const NAV_GROUPS: {
  id: string;
  heading: string;
  items: { href: string; label: string; icon: LucideIcon; exact?: boolean }[];
}[] = [
  {
    id: "learn",
    heading: "LEARN",
    items: [
      { href: "/dashboard/learning", label: "My Learning", icon: BookOpenCheck },
      { href: "/dashboard/syllabus", label: "MEC Syllabus", icon: Layers },
      { href: "/dashboard/notes", label: "Smart Notes", icon: FileText },
      { href: "/dashboard/diagrams", label: "Diagrams", icon: Microscope },
      { href: "/dashboard/numerical-lab", label: "Numerical Lab", icon: Calculator },
      { href: "/dashboard/materials", label: "Study Materials", icon: FileText },
    ],
  },
  {
    id: "practice",
    heading: "PRACTICE",
    items: [
      { href: "/dashboard/practice", label: "MCQs", icon: ClipboardCheck },
      { href: "/dashboard/adaptive", label: "Adaptive Drill", icon: BrainCircuit },
      { href: "/dashboard/qotd", label: "Question of the Day", icon: Zap },
      { href: "/dashboard/omr", label: "OMR Practice", icon: CheckSquare },
      { href: "/dashboard/simulator", label: "Mock Simulator", icon: Timer },
    ],
  },
  {
    id: "revise",
    heading: "REVISE",
    items: [
      { href: "/dashboard/mistakes", label: "Mistake Notebook", icon: AlertTriangle },
      { href: "/dashboard/revision", label: "Smart Revision", icon: Layers },
      { href: "/dashboard/bookmarks", label: "Bookmarks", icon: Bookmark },
    ],
  },
  {
    id: "progress",
    heading: "PROGRESS",
    items: [
      { href: "/dashboard/analytics", label: "Mastery & Analytics", icon: BarChart3 },
      { href: "/dashboard/results", label: "Results", icon: Award },
      { href: "/dashboard/weekly-report", label: "Weekly Report", icon: CalendarClock },
      { href: "/dashboard/roadmap", label: "Rank Roadmap", icon: Compass },
    ],
  },
  {
    id: "more",
    heading: "MORE",
    items: [
      { href: "/dashboard/community", label: "Community", icon: MessageSquare },
      { href: "/dashboard/rooms", label: "Study Rooms", icon: Video },
      { href: "/dashboard/leaderboard", label: "Leaderboard", icon: Trophy },
      { href: "/dashboard/planner", label: "Smart Planner", icon: CalendarClock },
      { href: "/dashboard/study-tracker", label: "Study Tracker", icon: Flame },
      { href: "/dashboard/ai", label: "AI Companion", icon: Bot },
      { href: "/dashboard/achievements", label: "Achievements", icon: Award },
      { href: "/dashboard/profile", label: "Profile & Settings", icon: User },
    ],
  },
];

const ADMIN_LINKS: { href: string; label: string; icon: LucideIcon; exact?: boolean }[] = [
  { href: "/admin", label: "Admin Portal", icon: Shield, exact: true },
  { href: "/admin/curriculum", label: "Curriculum Manager", icon: BookOpenCheck },
  { href: "/admin/syllabus", label: "MEC Syllabus Audit", icon: Layers },
  { href: "/admin/notes", label: "Smart Notes CMS", icon: FileText },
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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const pathway = getPathwayInfo(profile.learning_pathway);

  function toggleGroup(groupId: string, currentlyCollapsed: boolean) {
    setCollapsedGroups((prev) => ({
      ...prev,
      [groupId]: !currentlyCollapsed,
    }));
  }

  function renderNavLinks(onNavigate?: () => void) {
    const dashboardActive = pathname === "/dashboard";

    return (
      <nav className="space-y-3" aria-label="Dashboard navigation">
        {/* Primary Pillar 1: Dashboard */}
        <Link
          href="/dashboard"
          onClick={onNavigate}
          aria-current={dashboardActive ? "page" : undefined}
          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-semibold transition-colors ${
            dashboardActive
              ? "bg-[#1B6B52] text-white"
              : "text-slate-200 hover:bg-white/10 hover:text-white"
          }`}
        >
          <LayoutDashboard
            className={`h-4 w-4 shrink-0 ${
              dashboardActive ? "text-emerald-100" : "text-slate-400"
            }`}
          />
          <span className="truncate">Dashboard</span>
        </Link>

        {NAV_GROUPS.map((group) => {
          const containsActive = group.items.some((item) =>
            item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`)
          );
          const defaultExpanded = group.id === "learn" || containsActive;
          const isCollapsed = collapsedGroups[group.id] ?? !defaultExpanded;

          return (
            <div key={group.id} className="space-y-1">
              <button
                type="button"
                onClick={() => toggleGroup(group.id, isCollapsed)}
                aria-expanded={!isCollapsed}
                className="w-full flex items-center justify-between px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400/90 hover:text-white transition-colors"
              >
                <span>{group.heading}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    isCollapsed ? "-rotate-90" : ""
                  }`}
                />
              </button>

              {!isCollapsed && (
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = item.exact
                      ? pathname === item.href
                      : pathname === item.href || pathname.startsWith(`${item.href}/`);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
                          active
                            ? "bg-[#1B6B52] text-white font-semibold"
                            : "text-slate-300 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? "text-emerald-100" : "text-slate-400"
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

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
    <div className="min-h-screen flex bg-[#FAF9F6] dark:bg-[#0B121D] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Desktop Sidebar (Collapsible on Laptop/Desktop) */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 bg-[#0B1D35] text-white border-r border-slate-800 transition-all duration-200 ${
          sidebarCollapsed ? "lg:w-20" : "lg:w-72"
        }`}
      >
        <div className="px-4 py-4 border-b border-white/10 flex items-center justify-between gap-2">
          {!sidebarCollapsed && <BrandLogo href="/dashboard" variant="light" />}
          <button
            type="button"
            onClick={() => setSidebarCollapsed((v) => !v)}
            aria-label={sidebarCollapsed ? "Expand navigation sidebar" : "Collapse navigation sidebar"}
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="rounded-lg border border-white/15 bg-white/5 hover:bg-white/15 p-1.5 text-slate-200 transition-colors mx-auto lg:mx-0"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>

        {sidebarCollapsed ? (
          <div className="py-4 px-2 flex-1 flex flex-col items-center justify-between overflow-y-auto">
            <nav className="space-y-2 w-full flex flex-col items-center" aria-label="Compact dashboard navigation">
              {[
                { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
                { href: "/dashboard/learning", label: "Learn", icon: BookOpenCheck, exact: false },
                { href: "/dashboard/practice", label: "Practice", icon: ClipboardCheck, exact: false },
                { href: "/dashboard/revision", label: "Revise", icon: Layers, exact: false },
                { href: "/dashboard/analytics", label: "Progress", icon: BarChart3, exact: false },
                { href: "/dashboard/community", label: "Community", icon: MessageSquare, exact: false },
              ].map((item) => {
                const Icon = item.icon;
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={item.label}
                    aria-label={item.label}
                    aria-current={isActive ? "page" : undefined}
                    className={`h-10 w-10 rounded-lg flex items-center justify-center transition-colors ${
                      isActive
                        ? "bg-[#1B6B52] text-white"
                        : "text-slate-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </Link>
                );
              })}
            </nav>
            <div className="space-y-2 flex flex-col items-center pt-4 border-t border-white/10 w-full">
              <ThemeToggle variant="compact" />
              <Link
                href="/dashboard/profile"
                title="Profile & Settings"
                aria-label="Profile & Settings"
                className="p-1"
              >
                <AvatarBadge
                  fullName={profile.full_name}
                  avatarUrl={profile.avatar_url}
                  size="sm"
                />
              </Link>
            </div>
          </div>
        ) : (
          <div className="p-4 flex-1 flex flex-col justify-between overflow-y-auto cee-scroll-thin">
            <div className="space-y-5">
              <Link
                href="/dashboard/profile"
                className="rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 p-3 flex items-center gap-3 transition-colors"
              >
                <AvatarBadge
                  fullName={profile.full_name}
                  avatarUrl={profile.avatar_url}
                  size="md"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">
                    {profile.username ? `@${profile.username}` : profile.full_name}
                  </p>
                  <p className="text-[11px] font-medium text-emerald-300/90 truncate">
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
                  className="w-full flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-300 hover:bg-red-500/15 hover:text-red-200 transition-colors"
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                  <span>Logout</span>
                </button>
              </form>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
          sidebarCollapsed ? "lg:pl-20" : "lg:pl-72"
        }`}
      >
        <header className="lg:hidden sticky top-0 z-30 bg-[#FAF9F6] dark:bg-[#0B121D] border-b border-[#E5E2DA] dark:border-slate-800 px-4 h-16 flex items-center justify-between">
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
              className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 p-2 text-slate-700 dark:text-slate-200 hover:bg-[#EEECE6] dark:hover:bg-slate-800 transition-colors"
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
                transition={{ duration: 0.15 }}
                className="fixed inset-0 bg-slate-950/60"
                onClick={() => setDrawerOpen(false)}
              />
              <m.div
                initial={reduced ? false : { x: "-100%" }}
                animate={{ x: 0 }}
                exit={reduced ? undefined : { x: "-100%" }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 w-72 max-w-[85vw] bg-[#0B1D35] text-white flex flex-col justify-between p-5 shadow-xl overflow-y-auto"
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
          className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-16 max-w-7xl w-full mx-auto min-w-0 focus:outline-none"
        >
          {children}
        </main>

        {/* Compact Mobile Bottom Navigation Bar */}
        <nav
          aria-label="Quick mobile dashboard navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#E5E2DA] dark:border-slate-800 bg-white/95 dark:bg-[#0B1D35]/95 backdrop-blur-md px-1 py-1.5 print:hidden"
        >
          <div className="grid grid-cols-5 gap-0.5 max-w-md mx-auto">
            {[
              { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
              { href: "/dashboard/learning", label: "Learn", icon: BookOpenCheck, exact: false },
              { href: "/dashboard/practice", label: "Practice", icon: ClipboardCheck, exact: false },
              { href: "/dashboard/revision", label: "Revise", icon: Layers, exact: false },
              { href: "/dashboard/analytics", label: "Progress", icon: BarChart3, exact: false },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex flex-col items-center justify-center rounded-lg py-1 text-[10px] font-semibold transition-colors ${
                    isActive
                      ? "text-[#1B6B52] dark:text-emerald-300 bg-[#EDF6F2] dark:bg-emerald-950/50"
                      : "text-slate-600 dark:text-slate-300 hover:text-[#0F294A] dark:hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 mb-0.5" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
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
