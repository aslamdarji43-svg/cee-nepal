"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  Award,
  BarChart3,
  Bookmark,
  BookOpen,
  Bot,
  BrainCircuit,
  CalendarClock,
  ClipboardCheck,
  FileText,
  Flame,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Shield,
  Sparkles,
  Timer,
  Trophy,
  User,
  Users,
  Video,
  X,
  Zap,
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

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/learning", label: "My Learning", icon: BookOpen },
  { href: "/dashboard/notes", label: "Smart Notes", icon: Sparkles },
  { href: "/dashboard/syllabus", label: "MEC Micro-Syllabus", icon: Layers },
  { href: "/dashboard/materials", label: "Study Materials", icon: FileText },
  { href: "/dashboard/bookmarks", label: "Bookmarks", icon: Bookmark },
  { href: "/dashboard/practice", label: "Practice", icon: ClipboardCheck },
  { href: "/dashboard/simulator", label: "CEE Simulator", icon: Timer },
  { href: "/dashboard/adaptive", label: "Adaptive Learning", icon: BrainCircuit },
  { href: "/dashboard/mistakes", label: "Mistake Notebook", icon: AlertTriangle },
  { href: "/dashboard/revision", label: "Smart Revision", icon: Layers },
  { href: "/dashboard/planner", label: "Smart Planner", icon: CalendarClock },
  { href: "/dashboard/results", label: "Test Results", icon: Award },
  { href: "/dashboard/analytics", label: "Performance", icon: BarChart3 },
  { href: "/dashboard/qotd", label: "Question of the Day", icon: Zap },
  { href: "/dashboard/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/dashboard/achievements", label: "Achievements", icon: Award },
  { href: "/dashboard/study-tracker", label: "Study Tracker", icon: Flame },
  { href: "/dashboard/rooms", label: "Study Rooms", icon: Video },
  { href: "/dashboard/community", label: "Doubt Community", icon: MessageSquare },
  { href: "/dashboard/ai", label: "CEE Nepal AI", icon: Bot },
  { href: "/dashboard/profile", label: "Profile", icon: User },
];

export function DashboardShell({ profile, children }: DashboardShellProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathway = getPathwayInfo(profile.learning_pathway);

  function renderNavLinks(onNavigate?: () => void) {
    return (
      <nav className="space-y-1" aria-label="Dashboard navigation">
        {NAV_ITEMS.map((item) => {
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
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                active
                  ? "bg-[#1D4ED8] text-white shadow-sm"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        {profile.role === "admin" && (
          <div className="pt-3 mt-3 border-t border-white/10 space-y-1">
            <Link
              href="/admin"
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                pathname === "/admin"
                  ? "bg-amber-500 text-slate-950"
                  : "text-amber-200 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Shield className="h-4 w-4 shrink-0" />
              <span>Admin Portal</span>
            </Link>
            <Link
              href="/admin/curriculum"
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                pathname.startsWith("/admin/curriculum")
                  ? "bg-amber-500 text-slate-950"
                  : "text-amber-200 hover:bg-white/10 hover:text-white"
              }`}
            >
              <BookOpen className="h-4 w-4 shrink-0" />
              <span>Curriculum Manager</span>
            </Link>
            <Link
              href="/admin/syllabus"
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                pathname.startsWith("/admin/syllabus")
                  ? "bg-amber-500 text-slate-950"
                  : "text-amber-200 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Layers className="h-4 w-4 shrink-0" />
              <span>MEC Syllabus Audit</span>
            </Link>
            <Link
              href="/admin/notes"
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                pathname.startsWith("/admin/notes")
                  ? "bg-amber-500 text-slate-950"
                  : "text-amber-200 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              <span>Smart Notes CMS</span>
            </Link>
            <Link
              href="/admin/materials"
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                pathname.startsWith("/admin/materials")
                  ? "bg-amber-500 text-slate-950"
                  : "text-amber-200 hover:bg-white/10 hover:text-white"
              }`}
            >
              <FileText className="h-4 w-4 shrink-0" />
              <span>Study Materials</span>
            </Link>
            <Link
              href="/admin/assessments"
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                pathname.startsWith("/admin/assessments")
                  ? "bg-amber-500 text-slate-950"
                  : "text-amber-200 hover:bg-white/10 hover:text-white"
              }`}
            >
              <ClipboardCheck className="h-4 w-4 shrink-0" />
              <span>Question Bank &amp; Exams</span>
            </Link>
            <Link
              href="/admin/qotd"
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                pathname.startsWith("/admin/qotd")
                  ? "bg-amber-500 text-slate-950"
                  : "text-amber-200 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Zap className="h-4 w-4 shrink-0" />
              <span>QOTD Scheduler</span>
            </Link>
            <Link
              href="/admin/students"
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                pathname.startsWith("/admin/students")
                  ? "bg-amber-500 text-slate-950"
                  : "text-amber-200 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Users className="h-4 w-4 shrink-0" />
              <span>Students</span>
            </Link>
            <Link
              href="/admin/analytics"
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                pathname.startsWith("/admin/analytics")
                  ? "bg-amber-500 text-slate-950"
                  : "text-amber-200 hover:bg-white/10 hover:text-white"
              }`}
            >
              <BarChart3 className="h-4 w-4 shrink-0" />
              <span>Platform Analytics</span>
            </Link>
          </div>
        )}
      </nav>
    );
  }

  const hideFloatingAi =
    pathname.startsWith("/dashboard/ai") ||
    pathname.startsWith("/dashboard/practice/attempt/");

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#060f1e] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 bg-[#0B1F3A] text-white border-r border-slate-800">
        <div className="p-6 border-b border-white/10">
          <BrandLogo href="/dashboard" variant="light" />
        </div>

        <div className="p-5 flex-1 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-6">
            <div className="rounded-xl bg-white/5 border border-white/10 p-3.5 flex items-center gap-3">
              <AvatarBadge
                fullName={profile.full_name}
                avatarUrl={profile.avatar_url}
                size="md"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">
                  {profile.username ? `@${profile.username}` : profile.full_name}
                </p>
                <p className="text-xs text-blue-200 truncate">
                  {pathway.shortTitle}
                </p>
              </div>
            </div>

            {renderNavLinks()}
          </div>

          <div className="pt-4 border-t border-white/10 space-y-2">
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

      {/* Mobile Top Header & Drawer */}
      <div className="flex-1 flex flex-col lg:pl-72 min-w-0">
        <header className="lg:hidden sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 h-16 flex items-center justify-between">
          <BrandLogo href="/dashboard" size="sm" />
          <div className="flex items-center gap-2.5">
            <ThemeToggle variant="compact" />
            <AvatarBadge
              fullName={profile.full_name}
              avatarUrl={profile.avatar_url}
              size="sm"
            />
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open dashboard menu"
              className="rounded-lg p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </header>

        {drawerOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-slate-950/60"
              onClick={() => setDrawerOpen(false)}
            />
            <div className="relative w-72 max-w-[85vw] bg-[#0B1F3A] text-white flex flex-col justify-between p-5 shadow-2xl overflow-y-auto">
              <div className="space-y-6">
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
                    <p className="text-xs text-blue-200 truncate">
                      {pathway.shortTitle}
                    </p>
                  </div>
                </div>

                {renderNavLinks(() => setDrawerOpen(false))}
              </div>

              <div className="pt-4 border-t border-white/10 space-y-2 mt-4">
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
          </div>
        )}

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8 max-w-6xl w-full mx-auto">
          {children}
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
