// Minimal client for any OpenAI-compatible chat endpoint (LiteLLM gateway, OpenRouter,
// Ollama, LM Studio, vLLM). Configured entirely by environment variables.
import type { ToolDef } from "./tools";

export type ChatMessage =
  | { role: "system" | "user"; content: string }
  | { role: "assistant"; content: string | null; tool_calls?: ToolCall[] }
  | { role: "tool"; tool_call_id: string; content: string };
export type ToolCall = { id: string; type: "function"; function: { name: string; arguments: string } };

export type AssistantMode = "tools" | "grounded";

export const assistantConfig = () => ({
  mode: (process.env.ASSISTANT_MODE === "grounded" ? "grounded" : "tools") as AssistantMode,
  baseUrl: (process.env.ASSISTANT_BASE_URL || "").replace(/\/$/, ""),
  apiKey: process.env.ASSISTANT_API_KEY || "",
  model: process.env.ASSISTANT_MODEL || "vj-assistant",
  timeoutMs: Number(process.env.ASSISTANT_TIMEOUT_MS || 30000),
});

export const assistantConfigured = () => Boolean(assistantConfig().baseUrl);

export async function chat(messages: ChatMessage[], tools: ToolDef[], opts: { model?: string; maxTokens?: number } = {}) {
  const cfg = assistantConfig();
  const res = await fetch(`${cfg.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(cfg.apiKey ? { Authorization: `Bearer ${cfg.apiKey}` } : {}),
      // Used by OpenRouter for attribution; ignored by other gateways.
      "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "https://vandjwebdesign.com",
      "X-Title": "V and J website assistant",
    },
    body: JSON.stringify({ model: opts.model || cfg.model, messages, ...(tools.length ? { tools, tool_choice: "auto" } : {}), temperature: 0.3, max_tokens: opts.maxTokens ?? 600 }),
    signal: AbortSignal.timeout(cfg.timeoutMs),
  });
  if (!res.ok) throw new Error(`Assistant gateway responded ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  const msg = data?.choices?.[0]?.message;
  if (!msg) throw new Error("Assistant gateway returned no message.");
  return {
    content: typeof msg.content === "string" ? stripThinking(msg.content) : null,
    toolCalls: Array.isArray(msg.tool_calls) ? (msg.tool_calls as ToolCall[]) : [],
    model: String(data?.model || opts.model || cfg.model),
  };
}

export function stripThinking(text: string): string {
  return text.replace(/<think>[\s\S]*?<\/think>/gi, "").replace(/^[\s\S]*?<\/think>/i, "").trim();
}
