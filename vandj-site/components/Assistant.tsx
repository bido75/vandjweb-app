"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { site } from "@/lib/site";
import { getAttribution, track } from "@/lib/analytics";
import { Icon } from "./Icon";

type Action = { type: "lead_sent" } | { type: "link"; href: string; label: string };
type Msg = { role: "user" | "assistant"; content: string; actions?: Action[] };

const STORE = "vj_assistant_chat";
const SUGGESTIONS = ["How much does a small business website cost?", "Which hosting plan should I choose?", "Can you build a mobile app for my business?"];
const GREETING = `Hi, I'm the V and J assistant, an AI that knows our services, hosting plans and pricing. What are you working on?`;

// Only our own pages, the hosting store, phone and email become clickable links.
const safeHref = (href: string) =>
  href.startsWith("/") || href.startsWith("tel:") || href.startsWith("mailto:") || /^https:\/\/(www\.)?vandjwebdesign\.(com|net)(\/|$)/.test(href) ? href : null;

function Inline({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)|(\/(?:[a-z0-9-]+\/?)+(?:\?[^\s)]*)?)|\*\*([^*]+)\*\*/gi;
  let last = 0; let m: RegExpExecArray | null; let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    if (m[1] && m[2]) {
      const href = safeHref(m[2]);
      parts.push(href ? <a key={k++} href={href} className="font-semibold text-spec underline underline-offset-2">{m[1]}</a> : m[1]);
    } else if (m[3]) {
      parts.push(<a key={k++} href={m[3]} className="font-semibold text-spec underline underline-offset-2">{m[3]}</a>);
    } else if (m[4]) {
      parts.push(<strong key={k++}>{m[4]}</strong>);
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

function Rich({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  return (
    <div className="space-y-2">
      {blocks.map((b, i) => {
        const lines = b.split("\n").filter(Boolean);
        if (lines.length && lines.every((l) => /^\s*([-*•]|\d+\.)\s+/.test(l))) {
          return <ul key={i} className="list-disc space-y-1 pl-5">{lines.map((l, j) => <li key={j}><Inline text={l.replace(/^\s*([-*•]|\d+\.)\s+/, "")} /></li>)}</ul>;
        }
        return <p key={i}>{lines.map((l, j) => <span key={j}>{j > 0 && <br />}<Inline text={l} /></span>)}</p>;
      })}
    </div>
  );
}

// The widget is a floating enhancement, so defer it until after hydration. This keeps browser
// extensions that mutate the root document from shifting the assistant's hydration boundary.
export function Assistant({ enabled = false }: { enabled?: boolean }) {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMounted(true);
    try { const s = sessionStorage.getItem(STORE); if (s) setMsgs(JSON.parse(s)); } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    try { sessionStorage.setItem(STORE, JSON.stringify(msgs.slice(-30))); } catch { /* ignore */ }
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, busy]);
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!enabled || !mounted) return null;

  function close() {
    setOpen(false);
    // The launcher is conditionally rendered, so restore focus after React remounts it.
    window.setTimeout(() => launcherRef.current?.focus(), 0);
  }

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content }];
    setMsgs(next); setInput(""); setBusy(true);
    track("assistant_message", { turn: next.filter((m) => m.role === "user").length });
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.map(({ role, content }) => ({ role, content })), attribution: getAttribution() }),
      });
      const data = await res.json().catch(() => ({}));
      const actions: Action[] = Array.isArray(data.actions) ? data.actions : [];
      if (actions.some((a) => a.type === "lead_sent")) track("assistant_lead_sent");
      setMsgs([...next, { role: "assistant", content: data.reply || data.error || `Sorry, something went wrong. Call ${site.phoneDisplay} and we'll help.`, actions }]);
    } catch {
      setMsgs([...next, { role: "assistant", content: `Sorry, I couldn't connect. Call ${site.phoneDisplay} or email ${site.email}.` }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {!open && (
        <button ref={launcherRef} type="button" onClick={() => { setOpen(true); track("assistant_open"); }}
          className="no-print fixed bottom-[88px] right-4 z-40 flex min-h-[52px] items-center gap-2 rounded-full border border-line bg-white px-5 text-[15px] font-semibold text-ink shadow-sheet hover:border-spec hover:text-spec focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spec md:bottom-6 md:right-6">
          <Icon name="message" className="h-5 w-5 text-spec" /> Ask us
        </button>
      )}
      {open && (
        <div role="dialog" aria-modal="false" aria-label="V and J assistant"
          className="no-print fixed inset-x-2 bottom-2 top-16 z-50 flex flex-col overflow-hidden rounded-[20px] border border-line bg-white shadow-sheet md:inset-x-auto md:bottom-6 md:right-6 md:top-auto md:h-[min(640px,calc(100vh-120px))] md:w-[400px]">
          <div className="flex items-center justify-between gap-3 bg-navy px-5 py-4 text-white">
            <div>
              <p className="font-display text-[17px] font-bold">V and J assistant</p>
              <p className="text-[12.5px] text-white/70">AI assistant · answers from our real prices and plans</p>
            </div>
            <button type="button" onClick={close} aria-label="Close assistant" className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/10">
              <Icon name="x" className="h-5 w-5" />
            </button>
          </div>

          <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-5" aria-live="polite">
            <div className="max-w-[88%] rounded-2xl rounded-tl-md bg-paper px-4 py-3 text-[14.5px] leading-relaxed text-ink">{GREETING}</div>
            {msgs.length === 0 && (
              <div className="flex flex-col items-start gap-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => send(s)} className="rounded-full border border-line px-3.5 py-2 text-left text-[14px] text-ink hover:border-spec hover:text-spec">{s}</button>
                ))}
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
                <div className={`max-w-[88%] rounded-2xl px-4 py-3 text-[14.5px] leading-relaxed ${m.role === "user" ? "rounded-tr-md bg-spec text-white" : "rounded-tl-md bg-paper text-ink"}`}>
                  {m.role === "user" ? m.content : <Rich text={m.content} />}
                </div>
                {m.actions?.map((a, j) =>
                  a.type === "link" ? (
                    <Link key={j} href={a.href} className="mt-2 inline-flex min-h-[40px] items-center rounded-full border border-spec px-4 text-[14px] font-semibold text-spec hover:bg-spec-soft">{a.label}</Link>
                  ) : (
                    <p key={j} className="mt-2 flex items-center gap-2 text-[13.5px] font-semibold text-ok"><Icon name="check" className="h-4 w-4" /> Sent to the team</p>
                  ),
                )}
              </div>
            ))}
            {busy && (
              <div className="flex w-16 items-center justify-center gap-1 rounded-2xl rounded-tl-md bg-paper px-4 py-3" aria-label="Assistant is typing">
                <span className="h-2 w-2 animate-pulse rounded-full bg-slate" /><span className="h-2 w-2 animate-pulse rounded-full bg-slate [animation-delay:150ms]" /><span className="h-2 w-2 animate-pulse rounded-full bg-slate [animation-delay:300ms]" />
              </div>
            )}
          </div>

          <form className="border-t border-line p-3" onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <div className="flex items-end gap-2">
              <label htmlFor="assistant-input" className="sr-only">Message</label>
              <textarea id="assistant-input" ref={inputRef} rows={1} value={input} maxLength={2000}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
                placeholder="Ask about a project, price or plan"
                className="max-h-32 min-h-[48px] flex-1 resize-none rounded-xl border border-line px-3.5 py-3 text-[15px] focus:border-spec focus:outline-none focus:ring-2 focus:ring-spec/25" />
              <button type="submit" disabled={busy || !input.trim()} aria-label="Send message"
                className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-spec text-white hover:bg-spec-dark disabled:opacity-50">
                <Icon name="send" className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 px-1 text-[12px] leading-snug text-slate">
              AI can make mistakes. Estimates aren&apos;t quotes. Prefer a person? Call <a href={site.phoneHref} className="font-semibold text-spec">{site.phoneDisplay}</a>. <Link href="/privacy" className="underline">Privacy</Link>
            </p>
          </form>
        </div>
      )}
    </>
  );
}
