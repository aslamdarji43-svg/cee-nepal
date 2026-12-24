import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isGeminiConfigured } from "@/lib/ai/gemini";
import { CeeAiWorkspace } from "@/components/ai/CeeAiWorkspace";
import type {
  AiChatMode,
  AiConversationRecord,
  AiMessageRecord,
} from "@/types/database";

const VALID_MODES = new Set<AiChatMode>([
  "academic",
  "support_motivation",
  "tech_support",
  "study_mentor",
]);

export default async function CeeAiPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; prompt?: string }>;
}) {
  const { userId, profile } = await requireAuthenticatedProfile("/dashboard/ai");
  const resolved = await searchParams;
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return null;
  }

  const { data: convRows } = await supabase
    .from("ai_conversations")
    .select("*")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false })
    .limit(30);

  const conversations = (convRows ?? []) as AiConversationRecord[];
  const initialConvId =
    !resolved.prompt && conversations.length > 0 ? conversations[0].id : null;

  const { data: msgRows } = initialConvId
    ? await supabase
        .from("ai_messages")
        .select("*")
        .eq("conversation_id", initialConvId)
        .eq("user_id", userId)
        .order("created_at", { ascending: true })
        .limit(100)
    : { data: [] };

  const initialMode: AiChatMode =
    resolved.mode && VALID_MODES.has(resolved.mode as AiChatMode)
      ? (resolved.mode as AiChatMode)
      : "academic";

  return (
    <div className="space-y-4">
      <CeeAiWorkspace
        userId={userId}
        initialGeminiConsent={Boolean(profile.gemini_consent)}
        geminiConfigured={isGeminiConfigured()}
        initialMode={initialMode}
        initialPrompt={resolved.prompt ?? ""}
        initialConversations={conversations}
        initialMessages={(msgRows ?? []) as AiMessageRecord[]}
        initialConversationId={initialConvId}
      />
    </div>
  );
}
