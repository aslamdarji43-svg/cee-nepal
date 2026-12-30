"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  FlaskConical,
  Image as ImageIcon,
  Layers,
  Network,
  RotateCw,
  Sigma,
  Sparkles,
} from "lucide-react";
import { MindMapViewer } from "@/components/visual/MindMapViewer";
import { ConceptPostcardGrid } from "@/components/visual/ConceptPostcardGrid";
import { FormulaSheetPanel } from "@/components/visual/FormulaSheetPanel";
import { InteractiveFlashcardDeck } from "@/components/visual/InteractiveFlashcardDeck";
import { ComparisonAndFlowPanel } from "@/components/visual/ComparisonAndFlowPanel";
import { useVisualInteractions } from "@/components/visual/useVisualInteractions";
import type { UnifiedChapterVisualToolkit } from "@/types/visual-learning";

interface LessonVisualToolkitTabsProps {
  chapterId: string;
  chapterSlug: string;
  chapterTitle: string;
  subjectId: string;
  pathwayId: string;
  toolkit: UnifiedChapterVisualToolkit;
  isAuthenticated: boolean;
  children: React.ReactNode;
}

type StandardLessonTab =
  | "learn"
  | "mind_map"
  | "concept_cards"
  | "formula_sheet"
  | "diagrams"
  | "revision";

export function LessonVisualToolkitTabs({
  chapterId,
  chapterSlug,
  chapterTitle,
  subjectId,
  pathwayId,
  toolkit,
  isAuthenticated,
  children,
}: LessonVisualToolkitTabsProps) {
  const [tab, setTab] = useState<StandardLessonTab>("learn");
  const { interactionsByKey, updateInteraction, saveFlashcardToDeck, toast } =
    useVisualInteractions({
      chapterId,
      chapterSlug,
      subjectId,
      pathwayId,
      initialByKey: toolkit.interactionsByKey,
    });

  const hasAnyToolkit =
    toolkit.mindMaps.length > 0 ||
    toolkit.conceptPostcards.length > 0 ||
    toolkit.hasFormulaSheet ||
    toolkit.hasDiagramsOrFlows ||
    toolkit.flashcards.length > 0;

  if (!hasAnyToolkit) {
    return <>{children}</>;
  }

  return (
    <div className="space-y-5">
      {/* Organized Lesson Visual Resource Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-[#E5E2DA] dark:border-slate-800 pb-3 print:hidden">
        <button
          type="button"
          onClick={() => setTab("learn")}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
            tab === "learn"
              ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
              : "border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] text-slate-700 dark:text-slate-300"
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          Learn
        </button>

        {toolkit.mindMaps.length > 0 && (
          <button
            type="button"
            onClick={() => setTab("mind_map")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              tab === "mind_map"
                ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                : "border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] text-slate-700 dark:text-slate-300"
            }`}
          >
            <Network className="h-3.5 w-3.5" />
            Mind Map
          </button>
        )}

        {toolkit.conceptPostcards.length > 0 && (
          <button
            type="button"
            onClick={() => setTab("concept_cards")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              tab === "concept_cards"
                ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                : "border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] text-slate-700 dark:text-slate-300"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Concept Cards ({toolkit.conceptPostcards.length})
          </button>
        )}

        {toolkit.hasFormulaSheet && (
          <button
            type="button"
            onClick={() => setTab("formula_sheet")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              tab === "formula_sheet"
                ? "bg-indigo-700 text-white"
                : "border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] text-slate-700 dark:text-slate-300"
            }`}
          >
            <Sigma className="h-3.5 w-3.5" />
            Formula Sheet ({toolkit.formulas.length})
          </button>
        )}

        {toolkit.hasDiagramsOrFlows && (
          <button
            type="button"
            onClick={() => setTab("diagrams")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              tab === "diagrams"
                ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                : "border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] text-slate-700 dark:text-slate-300"
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Diagrams &amp; Tables
          </button>
        )}

        {toolkit.flashcards.length > 0 && (
          <button
            type="button"
            onClick={() => setTab("revision")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              tab === "revision"
                ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                : "border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] text-slate-700 dark:text-slate-300"
            }`}
          >
            <RotateCw className="h-3.5 w-3.5" />
            Flashcards ({toolkit.flashcards.length})
          </button>
        )}

        <Link
          href={`/dashboard/practice?chapterId=${chapterId}`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#C7E2D6] dark:border-emerald-800 bg-[#EDF6F2] dark:bg-[#0E2B22] px-3 py-2 text-xs font-semibold text-[#155742] dark:text-emerald-300 ml-auto"
        >
          <FlaskConical className="h-3.5 w-3.5" />
          Practice Chapter MCQs
        </Link>
      </div>

      {toast && (
        <p className="rounded-lg border border-[#C7E2D6] bg-[#EDF6F2] px-3 py-2 text-xs font-semibold text-[#155742]">
          {toast}
        </p>
      )}

      {/* Keep lesson DOM mounted in learn tab? Better: toggle visibility cleanly so reading position/scroll stays effortless! */}
      <div className={tab === "learn" ? "block" : "hidden"}>{children}</div>

      {tab === "mind_map" && (
        <MindMapViewer
          items={toolkit.mindMaps}
          onNavigateNode={(node) => {
            if (node.targetTab === "formulas" && toolkit.hasFormulaSheet) {
              setTab("formula_sheet");
            } else if (node.targetTab === "visuals" && toolkit.hasDiagramsOrFlows) {
              setTab("diagrams");
            } else {
              setTab("learn");
            }
          }}
        />
      )}

      {tab === "concept_cards" && (
        <ConceptPostcardGrid
          chapterId={chapterId}
          items={toolkit.conceptPostcards}
          interactionsByKey={interactionsByKey}
          isAuthenticated={isAuthenticated}
          onToggleBookmark={(item) =>
            updateInteraction({
              resourceKey: item.resourceKey,
              resourceType: "concept_postcard",
              resourceTitle: item.title,
              isBookmarked: !interactionsByKey[item.resourceKey]?.is_bookmarked,
              tabSuffix: "concept_cards",
            })
          }
          onToggleComplete={(item) =>
            updateInteraction({
              resourceKey: item.resourceKey,
              resourceType: "concept_postcard",
              resourceTitle: item.title,
              isCompleted: !interactionsByKey[item.resourceKey]?.is_completed,
              tabSuffix: "concept_cards",
            })
          }
        />
      )}

      {tab === "formula_sheet" && (
        <FormulaSheetPanel
          chapterId={chapterId}
          chapterTitle={chapterTitle}
          formulas={toolkit.formulas}
          interactionsByKey={interactionsByKey}
          isAuthenticated={isAuthenticated}
          onToggleBookmark={(item) =>
            updateInteraction({
              resourceKey: item.resourceKey,
              resourceType: "formula_sheet",
              resourceTitle: item.title,
              isBookmarked: !interactionsByKey[item.resourceKey]?.is_bookmarked,
              tabSuffix: "formula_sheet",
            })
          }
          onToggleComplete={(item) =>
            updateInteraction({
              resourceKey: item.resourceKey,
              resourceType: "formula_sheet",
              resourceTitle: item.title,
              isCompleted: !interactionsByKey[item.resourceKey]?.is_completed,
              tabSuffix: "formula_sheet",
            })
          }
        />
      )}

      {tab === "diagrams" && (
        <ComparisonAndFlowPanel
          diagrams={toolkit.diagrams}
          flowcharts={toolkit.flowcharts}
          comparisons={toolkit.comparisons}
        />
      )}

      {tab === "revision" && (
        <div className="space-y-4">
          <InteractiveFlashcardDeck
            cards={toolkit.flashcards}
            interactionsByKey={interactionsByKey}
            isAuthenticated={isAuthenticated}
            onRateConfidence={(item) =>
              updateInteraction({
                resourceKey: item.resourceKey,
                resourceType: "flashcard",
                resourceTitle: item.title,
                confidenceRating: item.confidence,
                isCompleted: true,
                tabSuffix: "flashcards",
              })
            }
            onToggleBookmark={(item) =>
              updateInteraction({
                resourceKey: item.resourceKey,
                resourceType: "flashcard",
                resourceTitle: item.title,
                isBookmarked: !interactionsByKey[item.resourceKey]?.is_bookmarked,
                tabSuffix: "flashcards",
              })
            }
            onSaveToRevisionDeck={saveFlashcardToDeck}
          />
          <div className="flex justify-end">
            <Link
              href={`/dashboard/notes/${chapterSlug}?tab=revision`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#155742] dark:text-emerald-400 hover:underline"
            >
              <Layers className="h-3.5 w-3.5" />
              Open Full 1-Page Smart Revision Sheet →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
