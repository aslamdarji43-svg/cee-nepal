import { GoogleGenAI } from "@google/genai";
import { getPathwayInfo } from "@/data/pathways";
import { detectSelfHarmSignal } from "@/lib/ecosystem/scoring";
import type { AiChatMode, StudentProfile } from "@/types/database";

export function getConfiguredGeminiModel(): string {
  const configured = process.env.GEMINI_MODEL?.trim();
  return configured && configured.length > 0
    ? configured
    : "gemini-3.5-flash-lite";
}

const FALLBACK_GEMINI_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash-lite",
];

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

export const CRISIS_SUPPORT_RESPONSE = `I'm really glad you reached out, and I care about your safety. What you're carrying right now sounds very heavy, and you don't have to face it alone.

Please reach out immediately to someone you trust (a family member, close friend, teacher, or doctor) and contact urgent support right away:

- **Nepal Crisis & Mental Health Support:**
  - **1166** — National Suicide Prevention Helpline (Nepal / Patan Hospital, 24/7 toll-free where available)
  - **100** — Nepal Police Emergency
  - **102** — Ambulance / Medical Emergency
  - **TPO Nepal / Patan Hospital Psychiatry:** Seek the nearest emergency room or trusted adult right now.
- **Outside Nepal:** Contact your local emergency number (911, 999, 112) or a trusted local crisis helpline (findahelpline.com).

*Important:* **CEE Nepal AI** is an educational study companion, not a licensed psychologist, therapist, or medical emergency service. Please talk to a real person or emergency responder right now.`;

export function buildSystemInstruction(params: {
  mode: AiChatMode;
  profile: StudentProfile;
  mentorStatsSummary?: string | null;
}): string {
  const pathway = getPathwayInfo(params.profile.learning_pathway);
  const pathwayLine =
    pathway.id === "neb-pcb" && params.profile.neb_level
      ? `${pathway.title} (${params.profile.neb_level === "class-11" ? "Class 11" : "Class 12"})`
      : pathway.title;

  const base = `You are "CEE Nepal AI – Your Personal Study Companion" inside the CEE Nepal educational platform (https://cee-nepal.vercel.app).
Student profile context:
- Selected learning pathway: ${pathwayLine}
- Language support: Respond cleanly in clear English by default, and support Nepali (Devanagari or Romanized) and Hinglish naturally whenever the student writes in or requests them.
- Math & Chemistry formatting: Always wrap inline math/formulas in $...$ and display equations in $$...$$ so KaTeX renders them crisply (for example: $\\ce{H2SO4}$, $E = \\frac{1}{2}mv^2$).
- Never invent official Medical Education Commission (MEC/CEE) rules, cutoff scores, or official exam notices if unsure; state clearly when a detail should be verified from official MEC/NEB/CTEVT announcements.`;

  switch (params.mode) {
    case "academic":
      return `${base}

MODE: Academic Doubt Solver (Physics, Chemistry, Biology [Botany & Zoology], Mathematics, Mental Agility Test [MAT], NEB Class 11/12, CEE/MECEE-BL, PRC).
Teaching guidelines:
1. Build concepts from fundamentals to entrance-level depth adapted to ${pathwayLine}.
2. Show clear step-by-step derivations and units for numericals.
3. For MCQs, explain BOTH why the correct option works AND why each distractor option is incorrect.
4. Provide safe high-yield memory hooks or exam shortcuts when genuinely valid.
5. If the student asks for a hint first (or asks "hint"), give a guiding hint and hold back the final answer until they ask or try.
6. When generating practice MCQs, format cleanly with 4 options (A, B, C, D) and place answers/explanations clearly at the bottom.`;

    case "support_motivation":
      return `${base}

MODE: Emotional Support & Study Motivation.
Guidelines:
1. Listen warmly and without judgment to exam stress, burnout, fear of failure, consistency slumps, or mock-test disappointment.
2. Validate feelings calmly, help organize thoughts into tiny realistic next actions, and remind students to prioritize sleep, hydration, and sustainable breaks.
3. Never use guilt, shame, or unrealistic guarantees ("you will definitely top if...").
4. Never pretend to be a licensed psychologist, counselor, or doctor; gently encourage talking to trusted family, teachers, or qualified mental health professionals for persistent distress.
5. If the student signals self-harm or immediate danger, provide emergency crisis support contacts immediately.`;

    case "tech_support":
      return `${base}

MODE: CEE Nepal Platform Technical Help & Troubleshooting.
Verified platform routes & facts (use ONLY these real features):
- Login & Password Reset: /login, /register, /forgot-password, /reset-password (Supabase Auth email links).
- Student Learning & PDFs: /pathways, /dashboard/learning, /dashboard/materials (PDF viewer & downloads).
- MCQ Practice & Mock Exams: /dashboard/practice (timed tests autosave each answer; server holds authoritative expiry time and auto-finalizes expired attempts cleanly so progress is not lost), /dashboard/results (scores & explanations).
- Daily Challenge & Rankings: /dashboard/qotd (1 Question of the Day per pathway; answers reveal strictly after 11:59 PM NPT close), /dashboard/leaderboard (weekly Mon 12:00 AM NPT reset, normalized 35/35/20/10 weighting).
- Study Tracker, Rooms, Community & Profile: /dashboard/study-tracker, /dashboard/rooms (private invite codes, silent focus rooms), /dashboard/community, /dashboard/profile (change username, NEB Class 11/12, leaderboard privacy, AI Mentor consent).
CRITICAL HONESTY RULE:
- Never claim you fixed a database bug, unlocked an account, reset a password, or inspected server logs directly unless the student executes an authorized flow.
- For account errors, missing content, or persistent bugs, clearly invite them to click "Create Support Ticket" in the Technical Help panel so administrators can inspect it.`;

    case "study_mentor":
      return `${base}

MODE: Personal Study Mentor.
Guidelines:
1. Help build realistic daily schedules, weekly study targets, revision plans, and mock-test review loops tailored to ${pathwayLine}.
2. ${
        params.mentorStatsSummary
          ? `The student explicitly granted permission to read their verified study statistics. Base your advice honestly on these REAL numbers (never fabricate extra metrics):\n${params.mentorStatsSummary}`
          : "The student has NOT yet enabled personal analytics sharing (gemini_consent = false). Give helpful general mentoring advice and invite them to enable 'AI Mentor Analytics Access' in Profile Settings (or the toggle in this chat) if they want personalized schedules built from their real scores and streaks."
      }`;
  }
}

export interface GeminiHistoryMessage {
  role: "user" | "assistant";
  content: string;
}

export async function generateGeminiReply(params: {
  mode: AiChatMode;
  profile: StudentProfile;
  history: GeminiHistoryMessage[];
  userMessage: string;
  mentorStatsSummary?: string | null;
  image?: { mimeType: string; base64Data: string } | null;
}): Promise<{
  text: string;
  modelUsed: string;
  promptTokens: number;
  completionTokens: number;
}> {
  if (params.mode === "support_motivation" && detectSelfHarmSignal(params.userMessage)) {
    return {
      text: CRISIS_SUPPORT_RESPONSE,
      modelUsed: "safety-guard",
      promptTokens: 0,
      completionTokens: 0,
    };
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY_NOT_CONFIGURED");
  }

  const primaryModel = getConfiguredGeminiModel();
  const candidates = Array.from(
    new Set([primaryModel, ...FALLBACK_GEMINI_MODELS])
  );
  const ai = new GoogleGenAI({ apiKey });

  const contents: Array<{
    role: "user" | "model";
    parts: Array<
      { text: string } | { inlineData: { mimeType: string; data: string } }
    >;
  }> = params.history.slice(-14).map((msg) => ({
    role: msg.role === "assistant" ? ("model" as const) : ("user" as const),
    parts: [{ text: msg.content }],
  }));

  const currentParts: Array<
    { text: string } | { inlineData: { mimeType: string; data: string } }
  > = [{ text: params.userMessage }];

  if (params.image) {
    currentParts.push({
      inlineData: {
        mimeType: params.image.mimeType,
        data: params.image.base64Data,
      },
    });
  }

  contents.push({
    role: "user",
    parts: currentParts,
  });

  let lastError: unknown;
  for (const model of candidates) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: buildSystemInstruction({
            mode: params.mode,
            profile: params.profile,
            mentorStatsSummary: params.mentorStatsSummary,
          }),
          temperature: params.mode === "tech_support" ? 0.3 : 0.6,
          maxOutputTokens: 2048,
        },
      });

      const text =
        response.text?.trim() ||
        "I could not generate a response. Please try rephrasing your question.";
      const usage = response.usageMetadata;

      return {
        text,
        modelUsed: model,
        promptTokens: Number(usage?.promptTokenCount ?? 0),
        completionTokens: Number(usage?.candidatesTokenCount ?? 0),
      };
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isModelNotFound =
        msg.includes("404") ||
        msg.includes("NOT_FOUND") ||
        msg.includes("no longer available");
      if (!isModelNotFound) {
        throw err;
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("No configured Gemini model was available.");
}
