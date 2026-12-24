import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { loadAdaptiveWorkspaceData } from "@/lib/learning/adaptive";
import { generateGeminiReply, isGeminiConfigured } from "@/lib/ai/gemini";
import { getNptDateString } from "@/lib/ecosystem/scoring";
import { checkRateLimit } from "@/lib/security/rate-limit";
import type { StudentProfile } from "@/types/database";

export async function POST() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const rate = checkRateLimit(`adaptive-plan:${user.id}`, 6, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Please wait ${rate.retryAfterSeconds}s before generating another adaptive improvement plan.`,
      },
      { status: 429 }
    );
  }

  if (!isGeminiConfigured()) {
    return NextResponse.json(
      { error: "Gemini AI service is not configured yet." },
      { status: 503 }
    );
  }

  const { data: profileData } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profileData) {
    return NextResponse.json({ error: "Profile not found." }, { status: 404 });
  }

  const profile = profileData as StudentProfile;
  const workspace = await loadAdaptiveWorkspaceData(
    user.id,
    profile.learning_pathway
  );

  const weakSubjectsSummary =
    workspace.weakSubjects.length > 0
      ? workspace.weakSubjects
          .map(
            (s) =>
              `- ${s.subjectTitle}: ${s.accuracyPercent}% accuracy (${s.questionsAttempted} Qs)`
          )
          .join("\n")
      : "- Baseline stage: student has fewer than 3 questions per subject so far.";

  const weakChaptersSummary =
    workspace.weakChapters.length > 0
      ? workspace.weakChapters
          .map(
            (c) =>
              `- ${c.title} (${c.subjectTitle}): ${c.accuracyPercent}% accuracy`
          )
          .join("\n")
      : "- No chapter below threshold yet.";

  const prompt = `Build a personalized, realistic 7-Day Improvement Plan for this ${workspace.pathwayTitle} student based ONLY on their verified statistics below:
- Overall MCQ Accuracy: ${workspace.overallAccuracy}% across ${workspace.totalQuestionsAttempted} attempted questions
- Recent Mock Test Average: ${workspace.recentMockAveragePercent !== null ? `${workspace.recentMockAveragePercent}%` : "No timed mock tests yet"}
- Unresolved Mistakes in Notebook: ${workspace.unresolvedMistakesCount}
- Forgotten Concepts Flagged in Revision Deck: ${workspace.forgottenCardsCount}
- Recommended Practice Difficulty: ${workspace.calibration.recommendedDifficulty.toUpperCase()} (${workspace.calibration.reason})

Subject Performance:
${weakSubjectsSummary}

Priority Chapters to Fix:
${weakChaptersSummary}

Provide:
1. Immediate 48-Hour Diagnostic Focus (top 2 priorities)
2. Subject-by-Subject Fix Strategy (specific drills, Mistake Notebook target, and D1-D30 flashcard cadence)
3. Practical 7-Day Action Checklist tailored to CEE Nepal.`;

  try {
    const reply = await generateGeminiReply({
      mode: "study_mentor",
      profile,
      history: [],
      userMessage: prompt,
      mentorStatsSummary: `Accuracy ${workspace.overallAccuracy}%, Unresolved mistakes ${workspace.unresolvedMistakesCount}, Forgotten cards ${workspace.forgottenCardsCount}`,
    });

    const todayNpt = getNptDateString();
    const { data: inserted, error: saveError } = await supabase
      .from("adaptive_learning_plans")
      .insert({
        user_id: user.id,
        pathway_id: workspace.pathwayId,
        recommended_difficulty: workspace.calibration.recommendedDifficulty,
        weak_subject_names: workspace.weakSubjects
          .filter((s) => s.accuracyPercent < 65)
          .map((s) => s.subjectTitle),
        weak_chapter_ids: workspace.weakChapters.map((c) => c.chapterId),
        plan_markdown: reply.text,
        model_used: reply.modelUsed,
        npt_date: todayNpt,
      })
      .select("*")
      .single();

    if (saveError) {
      return NextResponse.json({ error: saveError.message }, { status: 500 });
    }

    return NextResponse.json({ plan: inserted });
  } catch (err) {
    const msg =
      err instanceof Error
        ? err.message
        : "Failed to generate adaptive learning plan.";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
