"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ChevronDown, ChevronUp, PlayCircle } from "lucide-react";
import type { ChapterRecord, LessonRecord, TopicRecord } from "@/types/database";

interface LessonSidebarProps {
  pathwaySlug: string;
  chapter: ChapterRecord;
  topics: TopicRecord[];
  lessons: LessonRecord[];
  activeLessonId: string;
  completedLessonIds: string[];
}

export function LessonSidebar({
  pathwaySlug,
  chapter,
  topics,
  lessons,
  activeLessonId,
  completedLessonIds,
}: LessonSidebarProps) {
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const completedSet = new Set(completedLessonIds);

  const sidebarContent = (
    <div className="space-y-4">
      <div className="pb-3 border-b border-slate-100">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">
          Chapter Outline
        </p>
        <Link
          href={`/pathways/${pathwaySlug}/chapters/${chapter.id}`}
          className="text-sm font-bold text-[#0B1F3A] hover:text-[#1D4ED8] mt-1 block"
        >
          {chapter.title}
        </Link>
      </div>

      <div className="space-y-4">
        {topics.map((topic, tIndex) => {
          const topicLessons = lessons.filter((l) => l.topic_id === topic.id);

          return (
            <div key={topic.id} className="space-y-1.5">
              <Link
                href={`/pathways/${pathwaySlug}/topics/${topic.id}`}
                className="block text-xs font-bold text-slate-700 hover:text-[#1D4ED8]"
              >
                {tIndex + 1}. {topic.title}
              </Link>

              {topicLessons.length === 0 ? (
                <p className="pl-3 text-[11px] text-slate-400">
                  No lessons published yet
                </p>
              ) : (
                <ul className="space-y-1">
                  {topicLessons.map((lesson) => {
                    const isActive = lesson.id === activeLessonId;
                    const isDone = completedSet.has(lesson.id);

                    return (
                      <li key={lesson.id}>
                        <Link
                          href={`/pathways/${pathwaySlug}/lessons/${lesson.id}`}
                          className={`flex items-start gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                            isActive
                              ? "bg-[#0B1F3A] text-white font-semibold shadow-sm"
                              : "text-slate-600 hover:bg-slate-100 hover:text-[#0B1F3A]"
                          }`}
                        >
                          {isDone ? (
                            <CheckCircle2
                              className={`h-4 w-4 shrink-0 mt-0.5 ${
                                isActive ? "text-emerald-300" : "text-emerald-600"
                              }`}
                            />
                          ) : (
                            <PlayCircle
                              className={`h-4 w-4 shrink-0 mt-0.5 ${
                                isActive ? "text-blue-300" : "text-slate-400"
                              }`}
                            />
                          )}
                          <span className="leading-snug">{lesson.title}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Collapsible Chapter & Topic Sidebar */}
      <div className="lg:hidden rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
        <button
          type="button"
          onClick={() => setMobileExpanded((prev) => !prev)}
          className="w-full flex items-center justify-between text-sm font-bold text-[#0B1F3A]"
        >
          <span>Chapter &amp; Lesson Navigation</span>
          {mobileExpanded ? (
            <ChevronUp className="h-4 w-4 text-slate-500" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-500" />
          )}
        </button>
        {mobileExpanded && <div className="mt-4 pt-3 border-t border-slate-100">{sidebarContent}</div>}
      </div>

      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block lg:sticky lg:top-24 rounded-2xl bg-white border border-slate-200 p-5 shadow-sm max-h-[calc(100vh-7rem)] overflow-y-auto">
        {sidebarContent}
      </aside>
    </>
  );
}
