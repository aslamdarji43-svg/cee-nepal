import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { loadStudentAnalyticsReport } from "@/lib/analytics/student";
import {
  generateGeminiReply,
  getConfiguredGeminiModel,
  isGeminiConfigured,
} from "@/lib/ai/gemini";
import {
  getNptDateString,
  validateAiImageInput,
} from "@/lib/ecosystem/scoring";
import { checkRateLimit, isValidUuid } from "@/lib/security/rate-limit";
import type { AiChatMode, StudentProfile } from "@/types/database";

const VALID_MODES = new Set<AiChatMode>([
  "academic",
  "support_motivation",
  "tech_support",
  "study_mentor",
]);

const DAILY_AI_LIMIT = 60;

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database service not configured." }, { status: 503 });
    }
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Please sign in to use CEE Nepal AI." }, { status: 401 });
    }

    const { data: profileData } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    const profile = profileData as StudentProfile | null;
    if (!profile) {
      return NextResponse.json({ error: "Student profile not found." }, { status: 403 });
    }
    if (profile.is_suspended) {
      return NextResponse.json(
        { error: "This account is suspended. Please contact an administrator." },
        { status: 403 }
      );
    }

    const rate = checkRateLimit(`ai-chat:${user.id}`, 12, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many AI requests. Please wait ${rate.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
    }

    const body = (await request.json().catch(() => null)) as {
      conversationId?: string | null;
      mode?: AiChatMode;
      message?: string;
      contextRef?: string | null;
      regenerate?: boolean;
      imageBase64?: string | null;
      imageMimeType?: string | null;
    } | null;

    if (!body) {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }

    const mode: AiChatMode =
      body.mode && VALID_MODES.has(body.mode) ? body.mode : "academic";
    const rawMessage = (body.message ?? "").trim();

    if (!body.regenerate && (rawMessage.length < 1 || rawMessage.length > 4000)) {
      return NextResponse.json(
        { error: "Message must be between 1 and 4000 characters." },
        { status: 400 }
      );
    }

    // Daily quota check via ai_usage_logs
    const todayNpt = getNptDateString();
    const { count: todayUsageCount } = await supabase
      .from("ai_usage_logs")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("npt_date", todayNpt)
      .eq("status", "success");

    if ((todayUsageCount ?? 0) >= DAILY_AI_LIMIT) {
      await supabase.from("ai_usage_logs").insert({
        user_id: user.id,
        model: getConfiguredGeminiModel(),
        mode,
        status: "rate_limited",
      });
      return NextResponse.json(
        {
          error: `You reached today's ${DAILY_AI_LIMIT}-message study assistant quota (resets at 12:00 AM NPT).`,
        },
        { status: 429 }
      );
    }

    let parsedImage: { mimeType: string; base64Data: string } | null = null;
    if (body.imageBase64 && body.imageMimeType) {
      const approxBytes = Math.ceil((body.imageBase64.length * 3) / 4);
      const imageErr = validateAiImageInput(body.imageMimeType, approxBytes);
      if (imageErr) {
        return NextResponse.json({ error: imageErr }, { status: 400 });
      }
      parsedImage = {
        mimeType: body.imageMimeType,
        base64Data: body.imageBase64,
      };
    }

    if (!isGeminiConfigured()) {
      return NextResponse.json(
        {
          error:
            "Gemini API is not configured yet. Ask the administrator to set GEMINI_API_KEY in Vercel / .env.local environment variables.",
        },
        { status: 503 }
      );
    }

    // Resolve or create conversation
    let conversationId =
      body.conversationId && isValidUuid(body.conversationId)
        ? body.conversationId
        : null;

    if (conversationId) {
      const { data: existingConv } = await supabase
        .from("ai_conversations")
        .select("id")
        .eq("id", conversationId)
        .eq("user_id", user.id)
        .maybeSingle();
      if (!existingConv) conversationId = null;
    }

    if (!conversationId) {
      const titleSource = rawMessage || "Image Study Doubt";
      const { data: newConv, error: convErr } = await supabase
        .from("ai_conversations")
        .insert({
          user_id: user.id,
          title: titleSource.slice(0, 64),
          mode,
          pathway_slug: profile.learning_pathway,
          context_ref: body.contextRef ?? null,
        })
        .select("id")
        .single();

      if (convErr || !newConv) {
        return NextResponse.json(
          { error: convErr?.message ?? "Failed to create conversation." },
          { status: 500 }
        );
      }
      conversationId = newConv.id;
    } else {
      await supabase
        .from("ai_conversations")
        .update({ mode, updated_at: new Date().toISOString() })
        .eq("id", conversationId)
        .eq("user_id", user.id);
    }

    // Load history
    const { data: historyRows } = await supabase
      .from("ai_messages")
      .select("id, role, content, created_at")
      .eq("conversation_id", conversationId)
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })
      .limit(30);

    let history = (historyRows ?? []) as {
      id: string;
      role: "user" | "assistant";
      content: string;
    }[];

    let effectivePrompt = rawMessage;
    if (body.regenerate && history.length > 0) {
      const last = history[history.length - 1];
      if (last.role === "assistant") {
        await supabase
          .from("ai_messages")
          .delete()
          .eq("id", last.id)
          .eq("user_id", user.id);
        history = history.slice(0, -1);
      }
      const lastUser = [...history].reverse().find((h) => h.role === "user");
      if (!lastUser) {
        return NextResponse.json(
          { error: "Nothing to regenerate yet." },
          { status: 400 }
        );
      }
      effectivePrompt = lastUser.content;
      // Avoid duplicating user message in history sent to Gemini
      const lastIdx = history.map((h) => h.id).lastIndexOf(lastUser.id);
      if (lastIdx >= 0) history = history.slice(0, lastIdx);
    } else {
      // Save user message before generation
      await supabase.from("ai_messages").insert({
        conversation_id: conversationId,
        user_id: user.id,
        role: "user",
        content: rawMessage || "Please analyze this uploaded question image.",
        has_image: Boolean(parsedImage),
      });
    }

    // Build personal mentor summary ONLY when student explicitly consented
    let mentorStatsSummary: string | null = null;
    if (mode === "study_mentor" && profile.gemini_consent) {
      const [analytics, streakRes, sessionsRes] = await Promise.all([
        loadStudentAnalyticsReport(user.id, profile.learning_pathway),
        supabase.rpc("compute_user_npt_streaks", { p_user_id: user.id }),
        supabase
          .from("study_sessions")
          .select("duration_minutes, npt_date")
          .eq("user_id", user.id)
          .order("completed_at", { ascending: false })
          .limit(30),
      ]);

      const streakRow = Array.isArray(streakRes.data)
        ? streakRes.data[0]
        : streakRes.data;
      const totalMins = ((sessionsRes.data ?? []) as { duration_minutes: number }[]).reduce(
        (sum, s) => sum + Number(s.duration_minutes ?? 0),
        0
      );

      const subjectLines = analytics.subjectAnalytics
        .slice(0, 6)
        .map(
          (s) =>
            `${s.subjectTitle}: ${s.accuracyPercent}% accuracy (${s.questionsAttempted} MCQs)`
        )
        .join("; ");

      const weakLines = analytics.topicAnalytics
        .filter((t) => t.strength === "weak")
        .slice(0, 4)
        .map(
          (w) =>
            `${w.title} (${w.accuracyPercent}% across ${w.questionsAttempted} MCQs)`
        )
        .join(", ");

      mentorStatsSummary = [
        `- Completed tests: ${analytics.overview.totalTestsCompleted}, Total MCQs answered: ${analytics.overview.totalQuestionsAttempted}`,
        `- Overall accuracy: ${analytics.overview.overallAccuracyPercent}%, Average test score: ${analytics.overview.averageScorePercent}%, Best score: ${analytics.overview.bestScorePercent}%`,
        `- NPT study streak: ${streakRow?.current_streak ?? 0} days (best ${streakRow?.longest_streak ?? 0} days), Recent tracked study hours: ${(totalMins / 60).toFixed(1)}h`,
        subjectLines ? `- Subject accuracy: ${subjectLines}` : "- Subject accuracy: Not enough attempts yet",
        weakLines ? `- Flagged weak topics (>=3 attempts): ${weakLines}` : "- Weak topics: None flagged yet",
      ].join("\n");
    }

    const aiReply = await generateGeminiReply({
      mode,
      profile,
      history: history.map((h) => ({ role: h.role, content: h.content })),
      userMessage: effectivePrompt || "Analyze this question image step by step.",
      mentorStatsSummary,
      image: parsedImage,
    });

    await Promise.all([
      supabase.from("ai_messages").insert({
        conversation_id: conversationId,
        user_id: user.id,
        role: "assistant",
        content: aiReply.text,
        has_image: false,
        model_used: aiReply.modelUsed,
        tokens_used: aiReply.promptTokens + aiReply.completionTokens,
      }),
      supabase.from("ai_usage_logs").insert({
        user_id: user.id,
        model: aiReply.modelUsed,
        mode,
        prompt_tokens: aiReply.promptTokens,
        completion_tokens: aiReply.completionTokens,
        status: "success",
      }),
    ]);

    const { data: updatedMessages } = await supabase
      .from("ai_messages")
      .select("*")
      .eq("conversation_id", conversationId)
      .eq("user_id", user.id)
      .order("created_at", { ascending: true });

    return NextResponse.json({
      conversationId,
      modelUsed: aiReply.modelUsed,
      messages: updatedMessages ?? [],
    });
  } catch (err) {
    console.error("AI chat route error:", err);
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("API_KEY_INVALID") || msg.includes("401") || msg.includes("403")) {
      return NextResponse.json(
        {
          error:
            "The configured GEMINI_API_KEY was rejected by Google Gemini API. Please verify your API key in Vercel Environment Variables.",
        },
        { status: 503 }
      );
    }
    if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
      return NextResponse.json(
        {
          error:
            "Gemini API rate quota was reached temporarily. Please wait a minute and try again.",
        },
        { status: 429 }
      );
    }
    return NextResponse.json(
      {
        error:
          "CEE Nepal AI encountered a temporary service issue. Please try again in a moment.",
      },
      { status: 500 }
    );
  }
}
