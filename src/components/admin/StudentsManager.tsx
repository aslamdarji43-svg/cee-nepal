"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Ban,
  CheckCircle2,
  Search,
  UserCheck,
  Users,
} from "lucide-react";
import { AvatarBadge } from "@/components/dashboard/AvatarBadge";
import { getPathwayInfo } from "@/data/pathways";
import {
  toggleStudentSuspensionAction,
  type StudentActionResult,
} from "@/app/admin/students/actions";
import type {
  ExamAttemptRecord,
  StudentLessonProgressRecord,
  StudentProfile,
} from "@/types/database";

interface StudentsManagerProps {
  students: StudentProfile[];
  lessonProgress: StudentLessonProgressRecord[];
  attempts: ExamAttemptRecord[];
  publishedLessonCountByPathway: Record<string, number>;
}

export function StudentsManager({
  students,
  lessonProgress,
  attempts,
  publishedLessonCountByPathway,
}: StudentsManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchTerm, setSearchTerm] = useState("");
  const [pathwayFilter, setPathwayFilter] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    students[0]?.id ?? ""
  );
  const [suspensionReason, setSuspensionReason] = useState("");
  const [feedback, setFeedback] = useState<StudentActionResult | null>(null);

  const filteredStudents = useMemo(() => {
    const needle = searchTerm.trim().toLowerCase();
    return students.filter((s) => {
      if (
        needle &&
        !s.full_name.toLowerCase().includes(needle) &&
        !s.email.toLowerCase().includes(needle)
      ) {
        return false;
      }
      if (pathwayFilter && s.learning_pathway !== pathwayFilter) return false;
      return true;
    });
  }, [students, searchTerm, pathwayFilter]);

  const activeStudent =
    filteredStudents.find((s) => s.id === selectedStudentId) ??
    filteredStudents[0] ??
    null;

  const activeStudentCompletedLessons = activeStudent
    ? lessonProgress.filter((p) => p.user_id === activeStudent.id).length
    : 0;
  const pathwayLessonTotal = activeStudent
    ? publishedLessonCountByPathway[activeStudent.learning_pathway] ?? 0
    : 0;
  const progressPercent =
    pathwayLessonTotal > 0
      ? Math.min(
          100,
          Math.round((activeStudentCompletedLessons / pathwayLessonTotal) * 100)
        )
      : 0;
  const activeStudentAttempts = activeStudent
    ? attempts.filter((a) => a.user_id === activeStudent.id)
    : [];

  function handleSuspensionToggle(student: StudentProfile) {
    const willSuspend = !student.is_suspended;
    if (
      willSuspend &&
      !window.confirm(`Suspend student account for "${student.full_name}"?`)
    ) {
      return;
    }

    setFeedback(null);
    startTransition(async () => {
      const res = await toggleStudentSuspensionAction(
        student.id,
        willSuspend,
        suspensionReason
      );
      setFeedback(res);
      if (res.success) {
        setSuspensionReason("");
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-6">
      {feedback?.error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {feedback.error}
        </div>
      )}

      {feedback?.success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
          <span>{feedback.success}</span>
        </div>
      )}

      {/* Search & Pathway Filter */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by student name or email..."
            className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={pathwayFilter}
          onChange={(e) => setPathwayFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All Pathways</option>
          <option value="cee-mecee-bl">CEE / MECEE-BL</option>
          <option value="neb-pcb">NEB Class 11 &amp; 12 PCB</option>
          <option value="prc">PRC (Pre-Requisite Course)</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Students List */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0B1F3A]">
              Registered Students ({filteredStudents.length})
            </h2>
          </div>

          {filteredStudents.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 space-y-2">
              <Users className="h-7 w-7 text-slate-400 mx-auto" />
              <p>No students match your search.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-[520px] overflow-y-auto">
              {filteredStudents.map((student) => {
                const selected = activeStudent?.id === student.id;
                const pathway = getPathwayInfo(student.learning_pathway);

                return (
                  <button
                    key={student.id}
                    type="button"
                    onClick={() => setSelectedStudentId(student.id)}
                    className={`w-full text-left p-4 flex items-center justify-between gap-3 transition-colors ${
                      selected ? "bg-blue-50/70" : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <AvatarBadge
                        fullName={student.full_name}
                        avatarUrl={student.avatar_url}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#0B1F3A] truncate">
                          {student.full_name}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {student.email}
                        </p>
                        <p className="text-[11px] font-semibold text-[#1D4ED8] mt-0.5">
                          {pathway.shortTitle}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${
                        student.is_suspended
                          ? "bg-red-100 text-red-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {student.is_suspended ? "Suspended" : "Active"}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Student Detail Panel */}
        <div className="lg:col-span-7">
          {!activeStudent ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
              Select a student to view their profile, progress, and examination
              history.
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
                <div className="flex items-center gap-4">
                  <AvatarBadge
                    fullName={activeStudent.full_name}
                    avatarUrl={activeStudent.avatar_url}
                    size="lg"
                  />
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0B1F3A]">
                      {activeStudent.full_name}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600">
                      {activeStudent.email}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Pathway:{" "}
                      <strong className="text-[#1D4ED8]">
                        {getPathwayInfo(activeStudent.learning_pathway).title}
                      </strong>{" "}
                      • Joined{" "}
                      {new Date(activeStudent.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    activeStudent.is_suspended
                      ? "bg-red-100 text-red-800"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  {activeStudent.is_suspended ? "Account Suspended" : "Active"}
                </span>
              </div>

              {/* Learning Progress */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#0B1F3A]">
                  <span>Pathway Learning Progress</span>
                  <span>
                    {activeStudentCompletedLessons} / {pathwayLessonTotal}{" "}
                    Lessons ({progressPercent}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#1D4ED8]"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Examination History */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-[#0B1F3A]">
                  Examination History ({activeStudentAttempts.length})
                </h3>
                {activeStudentAttempts.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    This student has not attempted any tests yet.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden text-xs">
                    {activeStudentAttempts.map((att) => (
                      <div
                        key={att.id}
                        className="p-3 flex items-center justify-between gap-3 bg-white"
                      >
                        <div>
                          <p className="font-bold text-[#0B1F3A]">
                            {att.title}
                          </p>
                          <p className="text-slate-500">
                            {new Date(att.created_at).toLocaleString()} •{" "}
                            {att.status}
                          </p>
                        </div>
                        <span className="font-bold text-[#1D4ED8] shrink-0">
                          {att.status === "in_progress"
                            ? "In Progress"
                            : `${att.marks_obtained}/${att.max_marks} (${att.accuracy_percent}%)`}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Suspend / Reactivate Control */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Account Status Control
                </h3>
                {activeStudent.is_suspended && activeStudent.suspension_reason && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    Reason: {activeStudent.suspension_reason}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-3">
                  {!activeStudent.is_suspended && (
                    <input
                      type="text"
                      value={suspensionReason}
                      onChange={(e) => setSuspensionReason(e.target.value)}
                      placeholder="Optional suspension reason..."
                      className="flex-1 min-w-[200px] rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  )}
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleSuspensionToggle(activeStudent)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white transition-colors disabled:opacity-60 ${
                      activeStudent.is_suspended
                        ? "bg-emerald-600 hover:bg-emerald-700"
                        : "bg-red-600 hover:bg-red-700"
                    }`}
                  >
                    {activeStudent.is_suspended ? (
                      <>
                        <UserCheck className="h-4 w-4" />
                        Reactivate Student
                      </>
                    ) : (
                      <>
                        <Ban className="h-4 w-4" />
                        Suspend Student
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
