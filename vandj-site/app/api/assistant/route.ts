// Website assistant. The browser sends the visible conversation; this route adds the system
// prompt, runs the tool loop against the configured OpenAI-compatible gateway (LiteLLM), checks
// every price in the reply against tool results, and returns the reply plus any action links.
import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { cleanAttribution } from "@/lib/validate";
import { chat, assistantConfig, assistantConfigured, type ChatMessage } from "@/lib/assistant/llm";
import { ground, groundedPrompt, type Grounding } from "@/lib/assistant/grounded";
import { runTool, toolDefs, type ToolResult } from "@/lib/assistant/tools";
import { fallbackReply, systemPrompt } from "@/lib/assistant/prompt";
import { unsupportedPrices } from "@/lib/assistant/guard";

export const dynamic = "force-dynamic";

export async function GET() {
  if (process.env.NODE_ENV === "production") return NextResponse.json({ error: "Not found." }, { status: 404 });
  const config = assistantConfig();
  const checks = [{ step: "Assistant settings", ok: Boolean(config.baseUrl), detail: config.baseUrl ? `${config.mode} mode, model ${config.model}` : "ASSISTANT_BASE_URL is empty." }];
  if (!config.baseUrl) return NextResponse.json({ ok: false, checks }, { status: 503 });
  try {
    const response = await chat([{ role: "user", content: "Reply with the single word connected." }], [], { maxTokens: 16 });
    const ok = Boolean(response.content);
    checks.push({ step: "Local model response", ok, detail: response.content || "The model returned no visible text." });
    return NextResponse.json({ ok, checks }, { status: ok ? 200 : 503 });
  } catch (error) {
    checks.push({ step: "Local model response", ok: false, detail: error instanceof Error ? error.message : "Connection failed." });
    return NextResponse.json({ ok: false, checks }, { status: 503 });
  }
}

const MAX_MESSAGES = 24;
const MAX_CHARS = 2000;
const MAX_ROUNDS = 5;
const MAX_TOOLS_PER_ROUND = 3;

type Action = { type: "lead_sent" } | { type: "link"; href: string; label: string };

async function safeGround(question: string): Promise<Grounding | null> {
  try { return await ground(question); } catch (error) { console.error("Assistant lookup error", error); return null; }
}

function unavailableResponse(grounding: Grounding | null, status: number) {
  return NextResponse.json({
    reply: grounding?.basic || fallbackReply,
    actions: grounding?.basic ? grounding.actions : [],
    unavailable: true,
    basic: Boolean(grounding?.basic),
  }, { status });
}

export async function POST(req: Request) {
  const ip = clientIp(req);
  if (!rateLimit(`assistant:${ip}`, 20, 60_000) || !rateLimit(`assistant-day:${ip}`, 150, 86_400_000)) {
    return NextResponse.json({ reply: "You've sent a lot of messages in a short time. Please wait a minute, or call us and we'll help directly.", actions: [] }, { status: 429 });
  }

  const body = (await req.json().catch(() => ({}))) as { messages?: unknown; attribution?: unknown; model?: unknown };
  // For the evaluation script only: lets it compare models. Never enable on the live site.
  const model = process.env.ASSISTANT_ALLOW_MODEL_OVERRIDE === "true" && typeof body.model === "string" ? body.model.slice(0, 120) : undefined;
  const incoming = Array.isArray(body.messages) ? body.messages : [];
  const history: ChatMessage[] = [];
  for (const m of incoming.slice(-MAX_MESSAGES)) {
    const role = (m as { role?: unknown })?.role;
    const content = (m as { content?: unknown })?.content;
    if ((role === "user" || role === "assistant") && typeof content === "string" && content.trim()) {
      // Visitors can't impersonate the website's automatic checks.
      const text = content.slice(0, MAX_CHARS).replace(/\[\s*automatic check[^\]]*\]/gi, "");
      if (text.trim()) history.push({ role, content: text });
    }
  }
  if (!history.length || history[history.length - 1].role !== "user") {
    return NextResponse.json({ error: "Send a message to start." }, { status: 400 });
  }

  const question = String(history[history.length - 1].content ?? "");
  if (!assistantConfigured()) return unavailableResponse(await safeGround(question), 503);
  if (assistantConfig().mode === "grounded") return groundedAnswer(history, question, model);

  const attribution = cleanAttribution(body.attribution) as Record<string, string>;
  const conversationText = history.map((m) => m.content).join("\n");
  const messages: ChatMessage[] = [{ role: "system", content: systemPrompt() }, ...history];
  const allowedPrices: number[] = [];
  const actions: Action[] = [];
  let toolText = "";
  let guardRetried = false;

  try {
    for (let round = 0; round < MAX_ROUNDS + 1; round++) {
      const res = await chat(messages, toolDefs, { model });

      if (res.toolCalls.length && round < MAX_ROUNDS) {
        messages.push({ role: "assistant", content: res.content, tool_calls: res.toolCalls.slice(0, MAX_TOOLS_PER_ROUND) });
        for (const call of res.toolCalls.slice(0, MAX_TOOLS_PER_ROUND)) {
          let result: ToolResult;
          try {
            result = await runTool(call.function?.name, call.function?.arguments ?? "", { attribution });
          } catch {
            result = { content: JSON.stringify({ error: "The tool failed. Offer to connect the visitor with the team." }), prices: [] };
          }
          allowedPrices.push(...result.prices);
          toolText += `\n${result.content}`;
          if (result.action && !actions.some((a) => JSON.stringify(a) === JSON.stringify(result.action))) actions.push(result.action);
          messages.push({ role: "tool", tool_call_id: call.id, content: result.content });
        }
        continue;
      }

      const reply = (res.content || "").trim();
      if (!reply) break;

      const bad = unsupportedPrices(reply, allowedPrices, `${conversationText}\n${toolText}`);
      if (bad.length) {
        if (!guardRetried) {
          guardRetried = true;
          messages.push({ role: "assistant", content: reply });
          messages.push({
            role: "user",
            content: `[Automatic check from the website, not from the visitor] Your last reply contained prices that no tool returned (${bad.map((n) => `$${n}`).join(", ")}). Rewrite it using only prices from tool results, or call the right tool first.`,
          });
          continue;
        }
        return NextResponse.json({
          reply: "I don't want to give you a wrong number. The price calculator gives an accurate estimate from our real rate card, or the team can price it for you directly.",
          actions: [{ type: "link", href: "/pricing-calculator", label: "Open the price calculator" }, ...actions.filter((a) => a.type === "lead_sent")],
        });
      }
      return NextResponse.json({ reply, actions });
    }
    return NextResponse.json({ reply: fallbackReply, actions });
  } catch (e) {
    console.error("Assistant error", e);
    return unavailableResponse(await safeGround(question), 502);
  }
}

async function groundedAnswer(history: ChatMessage[], question: string, model?: string) {
  const grounding = await safeGround(question);
  const conversation = history.map((message) => message.content ?? "").join("\n");
  const messages: ChatMessage[] = [{ role: "system", content: groundedPrompt(grounding?.context ?? "") }, ...history.slice(-6)];
  try {
    for (let attempt = 0; attempt < 2; attempt++) {
      const response = await chat(messages, [], { model, maxTokens: 120 });
      const reply = (response.content || "").trim();
      if (!reply) break;
      // Ultra-small models sometimes answer with only “yes” or “no”. The server-built answer
      // is more useful and remains fully grounded, so prefer it when model output is too thin.
      if (grounding?.basic && reply.split(/\s+/).length < 8) {
        return NextResponse.json({ reply: grounding.basic, actions: grounding.actions, basic: true });
      }
      const bad = unsupportedPrices(reply, grounding?.prices ?? [], `${conversation}\n${grounding?.context ?? ""}`);
      if (!bad.length) return NextResponse.json({ reply, actions: grounding?.actions ?? [] });
      messages.push({ role: "assistant", content: reply }, {
        role: "user",
        content: `[Automatic check from the website, not from the visitor] Your reply contained prices that are not in the FACTS (${bad.map((value) => `$${value}`).join(", ")}). Rewrite it using only prices from the FACTS, or none.`,
      });
    }
    return NextResponse.json({
      reply: grounding?.basic || "I'm not sure about that one. The team can help directly.",
      actions: grounding?.actions ?? [],
      basic: true,
    });
  } catch (error) {
    console.error("Local assistant error", error);
    return unavailableResponse(grounding, 502);
  }
}
