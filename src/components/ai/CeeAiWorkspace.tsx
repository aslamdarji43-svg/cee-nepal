"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  Bot,
  Check,
  Copy,
  Eraser,
  ImagePlus,
  LifeBuoy,
  Loader2,
  MessageSquarePlus,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { MarkdownMath } from "@/components/math/MarkdownMath";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { AI_MODES, validateAiImageInput } from "@/lib/ecosystem/scoring";
import type {
  AiChatMode,
  AiConversationRecord,
  AiMessageRecord,
} from "@/types/database";

interface CeeAiWorkspaceProps {
  userId: string;
  initialGeminiConsent: boolean;
  geminiConfigured: boolean;
  compact?: boolean;
  initialMode?: AiChatMode;
  initialPrompt?: string;
  initialContextRef?: string;
  initialConversations?: AiConversationRecord[];
  initialMessages?: AiMessageRecord[];
  initialConversationId?: string | null;
}

export function CeeAiWorkspace({
  userId,
  initialGeminiConsent,
  geminiConfigured,
  compact = false,
  initialMode = "academic",
  initialPrompt = "",
  initialContextRef,
  initialConversations = [],
  initialMessages = [],
  initialConversationId = null,
}: CeeAiWorkspaceProps) {
  const router = useRouter();
  const [conversations, setConversations] = useState<AiConversationRecord[]>(
    initialConversations
  );
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    initialConversationId
  );
  const [messages, setMessages] = useState<AiMessageRecord[]>(initialMessages);
  const [mode, setMode] = useState<AiChatMode>(initialMode);
  const [contextRef, setContextRef] = useState<string | null>(
    initialContextRef ?? null
  );
  const [input, setInput] = useState(initialPrompt);
  const [geminiConsent, setGeminiConsent] = useState(initialGeminiConsent);
  const [togglingConsent, setTogglingConsent] = useState(false);

  // Image upload state
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Support ticket modal
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [ticketCategory, setTicketCategory] = useState("technical");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketDesc, setTicketDesc] = useState("");
  const [ticketStatus, setTicketStatus] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, loading]);

  const loadConversations = useCallback(async (convId?: string | null) => {
    try {
      const url = convId
        ? `/api/ai/conversations?conversationId=${encodeURIComponent(convId)}`
        : "/api/ai/conversations";
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.conversations)) setConversations(data.conversations);
      if (convId && Array.isArray(data.messages)) setMessages(data.messages);
    } catch {
      // Ignore silent fetch failures
    }
  }, []);

  useEffect(() => {
    if (!compact || conversations.length > 0) return;
    let active = true;
    fetch("/api/ai/conversations", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && Array.isArray(data.conversations)) {
          setConversations(data.conversations);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [compact, conversations.length]);

  async function selectConversation(conv: AiConversationRecord) {
    setActiveConversationId(conv.id);
    setMode(conv.mode);
    setError(null);
    await loadConversations(conv.id);
  }

  function startNewConversation(keepPrompt = false) {
    setActiveConversationId(null);
    setMessages([]);
    setError(null);
    if (!keepPrompt) setInput("");
  }

  async function handleClearOrDelete(clearOnly: boolean) {
    if (!activeConversationId) {
      setMessages([]);
      return;
    }
    setError(null);
    const res = await fetch(
      `/api/ai/conversations?conversationId=${encodeURIComponent(
        activeConversationId
      )}&clearOnly=${clearOnly ? "true" : "false"}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      setError("Could not update conversation.");
      return;
    }
    if (clearOnly) {
      setMessages([]);
    } else {
      setActiveConversationId(null);
      setMessages([]);
    }
    await loadConversations();
  }

  function handleImageSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    const err = validateAiImageInput(file.type, file.size);
    if (err) {
      setError(err);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? "");
      const base64 = result.split(",")[1] ?? "";
      setImagePreview(result);
      setImageBase64(base64);
      setImageMimeType(file.type);
    };
    reader.onerror = () => setError("Failed to read uploaded image.");
    reader.readAsDataURL(file);
  }

  function clearImage() {
    setImagePreview(null);
    setImageBase64(null);
    setImageMimeType(null);
  }

  async function sendToAi(promptOverride?: string, regenerate = false) {
    const text = (promptOverride ?? input).trim();
    if (!regenerate && !text && !imageBase64) return;
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: activeConversationId,
          mode,
          message: text || "Analyze this uploaded question or diagram.",
          contextRef,
          regenerate,
          imageBase64,
          imageMimeType,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to get a response right now.");
        return;
      }

      if (data.conversationId) {
        setActiveConversationId(data.conversationId);
      }
      if (Array.isArray(data.messages)) {
        setMessages(data.messages);
      }
      if (!regenerate) {
        setInput("");
        clearImage();
      }
      await loadConversations();
    } catch {
      setError("Network error while reaching CEE Nepal AI. Please retry.");
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleConsent() {
    setTogglingConsent(true);
    setError(null);
    try {
      const next = !geminiConsent;
      const supabase = createBrowserSupabaseClient();
      const { error: upErr } = await supabase
        .from("profiles")
        .update({ gemini_consent: next })
        .eq("id", userId);
      if (upErr) {
        setError(upErr.message);
      } else {
        setGeminiConsent(next);
        router.refresh();
      }
    } finally {
      setTogglingConsent(false);
    }
  }

  async function handleTicketSubmit(e: FormEvent) {
    e.preventDefault();
    setTicketStatus(null);
    const res = await fetch("/api/support/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: ticketCategory,
        subject: ticketSubject,
        description: ticketDesc,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setTicketStatus(data.error ?? "Unable to file ticket.");
    } else {
      setTicketSubject("");
      setTicketDesc("");
      setTicketStatus("Support ticket submitted! An administrator will review it.");
    }
  }

  const activeModeMeta =
    AI_MODES.find((m) => m.id === mode) ?? AI_MODES[0];

  return (
    <div
      className={`flex ${
        compact ? "h-full flex-col" : "min-h-[680px] flex-col lg:flex-row gap-4"
      }`}
    >
      {/* History Sidebar (Full Mode) */}
      {!compact && (
        <aside className="lg:w-72 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col gap-3 shrink-0 shadow-sm">
          <button
            type="button"
            onClick={() => startNewConversation(false)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-3.5 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
          >
            <MessageSquarePlus className="h-4 w-4" />
            New Conversation
          </button>

          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 pt-1">
            Saved History ({conversations.length})
          </p>
          <div className="flex-1 space-y-1.5 overflow-y-auto max-h-[540px]">
            {conversations.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                Your chats are saved per student account here.
              </p>
            ) : (
              conversations.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => selectConversation(c)}
                  className={`w-full text-left rounded-xl px-3 py-2 text-xs transition-colors ${
                    c.id === activeConversationId
                      ? "bg-[#0B1F3A] text-white dark:bg-[#1D4ED8]"
                      : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <p className="font-semibold truncate">{c.title}</p>
                  <p className="text-[10px] opacity-75 capitalize mt-0.5">
                    {c.mode.replace("_", " ")} •{" "}
                    {new Date(c.updated_at).toLocaleDateString()}
                  </p>
                </button>
              ))
            )}
          </div>
        </aside>
      )}

      {/* Main Chat Panel */}
      <div className="flex-1 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col overflow-hidden shadow-sm">
        {/* Top Bar */}
        <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-[#0B1F3A] to-[#1D4ED8] text-white flex items-center justify-center">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#0B1F3A] dark:text-white leading-tight">
                  CEE Nepal AI – Your Personal Study Companion
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {activeModeMeta.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {compact && (
                <button
                  type="button"
                  onClick={() => startNewConversation(false)}
                  title="New chat"
                  className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => handleClearOrDelete(true)}
                title="Clear messages"
                className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Eraser className="h-3.5 w-3.5" />
              </button>
              {activeConversationId && (
                <button
                  type="button"
                  onClick={() => handleClearOrDelete(false)}
                  title="Delete conversation"
                  className="rounded-lg border border-red-200 dark:border-red-900/60 p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {AI_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  mode === m.id
                    ? "bg-[#0B1F3A] text-white dark:bg-[#1D4ED8]"
                    : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Mentor Consent Banner or Tech Ticket Trigger */}
          {mode === "study_mentor" && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 px-3 py-2 text-[11px]">
              <span className="text-blue-900 dark:text-blue-200 flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#1D4ED8] shrink-0" />
                {geminiConsent
                  ? "Study Mentor is reading ONLY your own verified scores & study streaks."
                  : "Enable permission so Personal Study Mentor can read your own performance stats."}
              </span>
              <button
                type="button"
                disabled={togglingConsent}
                onClick={handleToggleConsent}
                className="rounded-lg bg-[#1D4ED8] text-white px-2.5 py-1 font-bold hover:bg-blue-700"
              >
                {geminiConsent ? "Disable Access" : "Grant Access"}
              </button>
            </div>
          )}

          {mode === "tech_support" && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-[11px]">
              <span className="text-slate-700 dark:text-slate-300">
                Need an administrator to investigate an account or content issue?
              </span>
              <button
                type="button"
                onClick={() => setShowTicketModal(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#0B1F3A] dark:bg-[#1D4ED8] text-white px-2.5 py-1 font-semibold"
              >
                <LifeBuoy className="h-3 w-3" />
                Contact Admin / Support Ticket
              </button>
            </div>
          )}
        </div>

        {!geminiConfigured && (
          <div className="mx-4 mt-3 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200">
            <strong>Server configuration notice:</strong>{" "}
            <code>GEMINI_API_KEY</code> is not set yet in environment variables.
            Replies require configuring <code>GEMINI_API_KEY</code> on Vercel /{" "}
            <code>.env.local</code>.
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 p-4 space-y-4 overflow-y-auto min-h-[260px] max-h-[520px]">
          {messages.length === 0 ? (
            <div className="space-y-4 py-4">
              <div className="text-center space-y-1">
                <Sparkles className="h-7 w-7 text-[#1D4ED8] mx-auto" />
                <p className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                  Ask in English, नेपाली, or Hinglish — or upload a question photo
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {mode === "support_motivation"
                    ? "Note: CEE Nepal AI provides calm encouragement & study organization, not professional psychological therapy."
                    : "Supports Physics, Chemistry, Botany, Zoology, Mathematics, MAT, NEB & PRC."}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeModeMeta.prompts.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => sendToAi(p)}
                    disabled={loading}
                    className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 hover:border-[#1D4ED8] p-3 text-xs text-slate-700 dark:text-slate-200 transition-colors"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, idx) => {
              const isUser = m.role === "user";
              const isLastAssistant =
                !isUser && idx === messages.length - 1;
              return (
                <div
                  key={m.id}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs sm:text-sm space-y-2 ${
                      isUser
                        ? "bg-[#0B1F3A] text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-slate-700"
                    }`}
                  >
                    {m.has_image && (
                      <span className="inline-block rounded bg-white/15 px-2 py-0.5 text-[10px] font-semibold">
                        Uploaded Image Attached
                      </span>
                    )}
                    {isUser ? (
                      <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                    ) : (
                      <MarkdownMath content={m.content} />
                    )}

                    {!isUser && (
                      <div className="flex items-center justify-between gap-3 pt-1.5 border-t border-slate-200/70 dark:border-slate-700 text-[10px] text-slate-500 dark:text-slate-400">
                        <span>{m.model_used ?? "Gemini"}</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(m.content);
                              setCopiedId(m.id);
                              window.setTimeout(() => setCopiedId(null), 1500);
                            }}
                            className="inline-flex items-center gap-1 hover:text-[#1D4ED8]"
                          >
                            {copiedId === m.id ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-600" /> Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" /> Copy
                              </>
                            )}
                          </button>
                          {isLastAssistant && (
                            <button
                              type="button"
                              disabled={loading}
                              onClick={() => sendToAi(undefined, true)}
                              className="inline-flex items-center gap-1 hover:text-[#1D4ED8]"
                            >
                              <RefreshCw className="h-3 w-3" /> Regenerate
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-[#1D4ED8]" />
              CEE Nepal AI is thinking...
            </div>
          )}
          <div ref={endRef} />
        </div>

        {error && (
          <div className="mx-4 mb-2 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3.5 py-2 text-xs text-red-800 dark:text-red-200">
            {error}
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendToAi();
          }}
          className="p-3 border-t border-slate-100 dark:border-slate-800 space-y-2 bg-white dark:bg-slate-900"
        >
          {imagePreview && (
            <div className="relative inline-block">
              <img
                src={imagePreview}
                alt="Question upload preview"
                className="h-20 rounded-xl border border-slate-200 object-contain"
              />
              <button
                type="button"
                onClick={clearImage}
                className="absolute -top-2 -right-2 rounded-full bg-slate-900 text-white p-1"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          <div className="flex items-end gap-2">
            <label
              title="Upload textbook/handwritten question or diagram (PNG/JPEG/WebP, max 4 MB)"
              className="inline-flex items-center justify-center rounded-xl border border-slate-300 dark:border-slate-700 p-2.5 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer shrink-0"
            >
              <ImagePlus className="h-4 w-4" />
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageSelect}
                className="sr-only"
              />
            </label>

            <textarea
              rows={2}
              maxLength={4000}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void sendToAi();
                }
              }}
              placeholder="Ask any Physics, Chemistry, Biology, MAT doubt — or type 'give me a hint first'..."
              className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white resize-none"
            />

            <button
              type="submit"
              disabled={loading || (!input.trim() && !imageBase64)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50 shrink-0"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
        </form>
      </div>

      {/* Support Ticket Modal */}
      {showTicketModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={handleTicketSubmit}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white">
                Contact Admin / Support Ticket
              </h3>
              <button
                type="button"
                onClick={() => setShowTicketModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {ticketStatus && (
              <p className="rounded-lg bg-blue-50 dark:bg-blue-950/40 px-3 py-2 text-xs text-blue-900 dark:text-blue-200">
                {ticketStatus}
              </p>
            )}
            <select
              value={ticketCategory}
              onChange={(e) => setTicketCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
            >
              <option value="login">Login / Password</option>
              <option value="exam">MCQ / Exam Submission</option>
              <option value="study_tracker">Study Tracker / Leaderboard</option>
              <option value="community">Community / Rooms</option>
              <option value="content">Syllabus / Notes / PYQ Error</option>
              <option value="technical">Website / Loading Issue</option>
            </select>
            <input
              required
              minLength={4}
              maxLength={160}
              value={ticketSubject}
              onChange={(e) => setTicketSubject(e.target.value)}
              placeholder="Short summary"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
            />
            <textarea
              required
              minLength={10}
              maxLength={3000}
              rows={4}
              value={ticketDesc}
              onChange={(e) => setTicketDesc(e.target.value)}
              placeholder="Describe the issue in detail..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowTicketModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold"
              >
                Close
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-bold text-white"
              >
                Submit Ticket
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
