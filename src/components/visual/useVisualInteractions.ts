"use client";

import { useState, useTransition } from "react";
import { saveFlashcardToRevisionDeckAction } from "@/app/dashboard/notes/actions";
import { upsertStudentVisualInteractionAction } from "@/app/dashboard/notes/visual-actions";
import type {
  StudentVisualInteractionRecord,
  VisualResourceType,
} from "@/types/visual-learning";

export function useVisualInteractions({
  chapterId,
  chapterSlug,
  subjectId,
  pathwayId,
  initialByKey,
}: {
  chapterId: string;
  chapterSlug: string;
  subjectId: string;
  pathwayId: string;
  initialByKey: Record<string, StudentVisualInteractionRecord>;
}) {
  const [interactionsByKey, setInteractionsByKey] = useState<
    Record<string, StudentVisualInteractionRecord>
  >(() => initialByKey);
  const [toast, setToast] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function updateInteraction(input: {
    resourceKey: string;
    resourceType: VisualResourceType;
    resourceTitle: string;
    isBookmarked?: boolean;
    isCompleted?: boolean;
    confidenceRating?: "easy" | "medium" | "hard";
    tabSuffix?: string;
  }) {
    const prev = interactionsByKey[input.resourceKey];
    const nextBookmarked =
      typeof input.isBookmarked === "boolean"
        ? input.isBookmarked
        : Boolean(prev?.is_bookmarked);
    const nextCompleted =
      typeof input.isCompleted === "boolean"
        ? input.isCompleted
        : Boolean(prev?.is_completed);
    const nextConfidence =
      input.confidenceRating !== undefined
        ? input.confidenceRating
        : (prev?.confidence_rating ?? null);
    const href = `/dashboard/notes/${chapterSlug}${input.tabSuffix ? `?tab=${input.tabSuffix}` : ""}`;

    setInteractionsByKey((curr) => ({
      ...curr,
      [input.resourceKey]: {
        id: prev?.id ?? input.resourceKey,
        user_id: prev?.user_id ?? "",
        chapter_id: chapterId,
        subject_id: subjectId,
        resource_key: input.resourceKey,
        resource_type: input.resourceType,
        resource_title: input.resourceTitle,
        resource_href: href,
        is_bookmarked: nextBookmarked,
        is_completed: nextCompleted,
        confidence_rating: nextConfidence,
        last_viewed_at: new Date().toISOString(),
        created_at: prev?.created_at ?? new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    }));

    startTransition(async () => {
      await upsertStudentVisualInteractionAction({
        chapterId,
        subjectId,
        resourceKey: input.resourceKey,
        resourceType: input.resourceType,
        resourceTitle: input.resourceTitle,
        resourceHref: href,
        isBookmarked: nextBookmarked,
        isCompleted: nextCompleted,
        confidenceRating: nextConfidence,
      });
    });
  }

  async function saveFlashcardToDeck(card: {
    front: string;
    back: string;
    hint?: string;
  }) {
    const res = await saveFlashcardToRevisionDeckAction({
      pathwayId,
      subjectId,
      chapterId,
      frontPrompt: card.front,
      backAnswer: card.back,
      formulaHint: card.hint ?? null,
    });
    if (res.ok) {
      setToast(
        res.alreadyExists
          ? "Flashcard is already in your D1–D30 deck."
          : "Added flashcard to your D1–D30 Smart Revision deck!"
      );
    }
  }

  return {
    interactionsByKey,
    updateInteraction,
    saveFlashcardToDeck,
    toast,
    setToast,
    isPending,
  };
}
