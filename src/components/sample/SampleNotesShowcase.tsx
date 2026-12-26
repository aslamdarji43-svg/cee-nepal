"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Lock,
  Sparkles,
} from "lucide-react";
import { NoteBlockRenderer } from "@/components/notes/NoteBlockRenderer";
import type {
  ChapterSmartNoteRecord,
  SmartNoteSectionRecord,
} from "@/types/smart-notes";

interface SampleNotesShowcaseProps {
  chapterTitle: string;
  chapterNote: ChapterSmartNoteRecord | null;
  previewSections: SmartNoteSectionRecord[];
  totalChapterSections: number;
  sampleLessonId: string | null;
}

export function SampleNotesShowcase({
  chapterTitle,
  chapterNote,
  previewSections,
  totalChapterSections,
  sampleLessonId,
}: SampleNotesShowcaseProps) {
  const [tab, setTab] = useState<"notes" | "diagrams">("notes");
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    // Start with sections 2..4 collapsed cleanly so the page stays quick to scan
    previewSections.slice(1).forEach((s) => initial.add(s.id));
    return initial;
  });

  const diagramBlocks = previewSections.flatMap((sec) =>
    sec.content_blocks
      .filter((b) => b.type === "diagram")
      .map((block, idx) => ({
        key: `${sec.id}-diag-${idx}`,
        sectionTitle: sec.title,
        block,
      }))
  );

  function toggleSection(id: string) {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <section className="space-y-6">
      {/* Banner & Objectives */}
      <div className="rounded-3xl bg-gradient-to-br from-[#0B1F3A] via-[#0E284D] to-[#1D4ED8] text-white p-6 sm:p-8 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-cyan-200">
            <Sparkles className="h-3.5 w-3.5" />
            Free Sample Botany Unit · Open Preview
          </span>
          {sampleLessonId && (
            <Link
              href={`/pathways/cee-mecee-bl/lessons/${sampleLessonId}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white text-[#0B1F3A] px-3.5 py-2 text-xs font-bold hover:bg-blue-50 transition-colors"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#1D4ED8]" />
              Open Curriculum Lesson View
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        <h1 className="font-display text-2xl sm:text-4xl font-extrabold">
          {chapterNote?.title || chapterTitle}
        </h1>
        <p className="text-sm text-blue-100 max-w-3xl leading-relaxed">
          {chapterNote?.summary_intro ||
            "Explore our complete visual Botany lesson with Cell Theory, Prokaryote vs Eukaryote, Plant vs Animal Diagrams, and all 13 Eukaryotic Organelles — no account needed."}
        </p>

        {chapterNote && chapterNote.learning_objectives.length > 0 && (
          <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
            <p className="text-xs font-extrabold uppercase tracking-wider text-cyan-200 mb-2">
              What You Will Learn
            </p>
            <ul className="grid sm:grid-cols-2 gap-1.5 text-xs text-slate-100">
              {chapterNote.learning_objectives.slice(0, 6).map((obj, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-cyan-300 font-bold">•</span>
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-1">
          <button
            type="button"
            onClick={() => setTab("notes")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-colors ${
              tab === "notes"
                ? "bg-[#0B1F3A] dark:bg-blue-600 text-white"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            <BookOpen className="h-4 w-4" />
            Smart Notes Sections ({previewSections.length} Preview)
          </button>
          <button
            type="button"
            onClick={() => setTab("diagrams")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-colors ${
              tab === "diagrams"
                ? "bg-[#0B1F3A] dark:bg-blue-600 text-white"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            <ImageIcon className="h-4 w-4" />
            Interactive SVG Diagrams ({diagramBlocks.length})
          </button>
        </div>

        <a
          href="#sample-mcqs"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] hover:bg-blue-700 px-4 py-2.5 text-xs font-bold text-white transition-colors"
        >
          Jump to 8 Free Sample MCQs
          <ArrowRight className="h-3.5 w-3.5" />
        </a>
      </div>

      {tab === "diagrams" ? (
        <div className="space-y-5">
          {diagramBlocks.map((item) => (
            <div
              key={item.key}
              className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-5 sm:p-6 shadow-sm space-y-2"
            >
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                From: {item.sectionTitle}
              </p>
              <NoteBlockRenderer block={item.block} blockKey={item.key} />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {previewSections.map((sec) => {
            const isCollapsed = collapsedIds.has(sec.id);
            return (
              <article
                key={sec.id}
                className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-5 sm:p-7 shadow-sm space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-cyan-300">
                      {sec.section_type} · ~{sec.estimated_minutes} min
                    </span>
                    <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1F3A] dark:text-white mt-0.5">
                      {sec.title}
                    </h2>
                    {sec.subtitle && (
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                        {sec.subtitle}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSection(sec.id)}
                    aria-expanded={!isCollapsed}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-bold text-[#0B1F3A] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0 self-start sm:self-auto"
                  >
                    {isCollapsed ? (
                      <>
                        <ChevronDown className="h-4 w-4" />
                        Expand Section
                      </>
                    ) : (
                      <>
                        <ChevronUp className="h-4 w-4" />
                        Collapse Section
                      </>
                    )}
                  </button>
                </div>

                {!isCollapsed && (
                  <div className="space-y-5 pt-2 border-t border-slate-100 dark:border-slate-800">
                    {sec.content_blocks.map((block, bIdx) => (
                      <NoteBlockRenderer
                        key={`${sec.id}-${bIdx}`}
                        block={block}
                        blockKey={`${sec.id}:${bIdx}`}
                      />
                    ))}
                  </div>
                )}
              </article>
            );
          })}

          {totalChapterSections > previewSections.length && (
            <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/25 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5" />
                  Remaining {totalChapterSections - previewSections.length}{" "}
                  Sections &amp; 31 Full MEC Chapters Inside
                </p>
                <p className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                  Sign in free to unlock 6 Comparison Tables, 20-Term Glossary, 30 Exam Facts, 15 Traps, 10 Memory Tricks, Flashcards &amp; Timed Chapter Mini Test.
                </p>
              </div>
              <Link
                href="/register?pathway=cee-mecee-bl"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B1F3A] dark:bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:opacity-95 shrink-0"
              >
                Unlock All Chapters Free
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
