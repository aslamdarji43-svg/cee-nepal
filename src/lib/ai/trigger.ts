import type { AiChatMode } from "@/types/database";

export interface AiTriggerDetail {
  mode?: AiChatMode;
  prompt?: string;
  contextRef?: string;
  autoSend?: boolean;
}

export function triggerCeeAiAssistant(detail: AiTriggerDetail) {
  if (typeof window === "undefined") return;
  const event = new CustomEvent<AiTriggerDetail>("cee-ai:open", {
    cancelable: true,
    detail,
  });
  const notHandled = window.dispatchEvent(event);
  if (notHandled) {
    const params = new URLSearchParams();
    if (detail.mode) params.set("mode", detail.mode);
    if (detail.prompt) params.set("prompt", detail.prompt.slice(0, 1400));
    window.location.assign(`/dashboard/ai?${params.toString()}`);
  }
}
