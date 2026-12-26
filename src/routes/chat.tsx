import { createFileRoute } from "@tanstack/react-router";
import { Bot, FileText, Loader2, Send, Sparkles, User } from "lucide-react";
import { useState } from "react";
import ReactMarkdown from "react-markdown";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { makeGuestResumeContext } from "@/lib/guest-chat";
import { answerGuestChatClient } from "@/lib/guest-client";
import { useGuestWorkspace } from "@/lib/guest-context";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "Career Assistant — ResumeAI" },
      {
        name: "description",
        content: "Ask career questions with private, browser-saved resume context.",
      },
      { property: "og:title", content: "Career Assistant — ResumeAI" },
      {
        property: "og:description",
        content: "Get career guidance based on your saved resume analysis.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ChatPage,
});

const SUGGESTIONS = [
  "How can I improve my resume?",
  "Which skill gaps should I prioritize?",
  "Help me prepare for an interview",
];

function ChatPage() {
  const { workspace, ready, addMessage } = useGuestWorkspace();
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);

  const latestResume = workspace.resumes[0] ?? null;
  const latestAnalysis = latestResume
    ? workspace.analyses.find((analysis) => analysis.resumeId === latestResume.id) ?? null
    : workspace.analyses[0] ?? null;
  const resumeContext = makeGuestResumeContext(latestResume, latestAnalysis);

  async function ask(raw: string) {
    const message = raw.trim();
    if (!message || pending) return;
    setInput("");
    setPending(true);
    const priorHistory = workspace.messages
      .slice(-8)
      .map(({ role, content }) => ({ role, content }));
    addMessage({
      id: crypto.randomUUID(),
      role: "user",
      content: message,
      createdAt: new Date().toISOString(),
      aiAvailable: false,
    });

    try {
      const response = answerGuestChatClient({ message, resumeContext, history: priorHistory });
      addMessage({
        id: crypto.randomUUID(),
        role: "assistant",
        content: response.reply,
        createdAt: new Date().toISOString(),
        aiAvailable: response.aiAvailable,
      });
    } finally {
      setPending(false);
    }
  }

  if (!ready) return null;

  return (
    <div className="mx-auto flex h-[calc(100vh-11.5rem)] min-h-[520px] max-w-4xl flex-col animate-fade-up">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Coaching
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Career assistant
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Practical guidance grounded in your extracted skills and latest analysis — without
            contact details.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-muted-foreground">
          <FileText className="size-3.5 text-primary" />
          {latestResume ? (
            <span className="max-w-[200px] truncate text-foreground/90">
              {latestResume.filename}
            </span>
          ) : (
            <span>No resume linked yet</span>
          )}
        </div>
      </div>

      {/* Chat Panel */}
      <div className="glass-card mt-5 flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl">
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
          {workspace.messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <div className="animate-soft-float inline-flex size-16 items-center justify-center rounded-2xl gradient-brand shadow-glow ring-1 ring-white/20">
                <Bot className="size-8 text-white" />
              </div>
              <div className="space-y-1">
                <h2 className="text-base font-bold text-foreground">
                  Ask anything about your resume
                </h2>
                <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
                  Get interview practice prompts, prioritized skill-gap plans, and bullet-writing
                  tips instantly in your browser.
                </p>
              </div>
              <div className="mt-1 flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => ask(suggestion)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-foreground/90 transition-all hover:border-primary/45 hover:bg-primary/12"
                  >
                    <Sparkles className="size-3 text-primary" />
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            workspace.messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${message.role === "user" ? "justify-end" : ""}`}
              >
                {message.role === "assistant" ? (
                  <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl gradient-brand text-white shadow-glow ring-1 ring-white/15">
                    <Bot className="size-4" />
                  </span>
                ) : null}
                <div
                  className={
                    message.role === "user"
                      ? "max-w-[82%] rounded-2xl rounded-tr-sm gradient-brand px-4 py-2.5 text-sm leading-relaxed text-white shadow-soft"
                      : "prose prose-sm prose-invert max-w-[82%] rounded-2xl rounded-tl-sm border border-white/[0.08] bg-white/[0.045] px-4 py-3 text-sm leading-relaxed"
                  }
                >
                  <ReactMarkdown>{message.content}</ReactMarkdown>
                </div>
                {message.role === "user" ? (
                  <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/[0.06] text-foreground/85">
                    <User className="size-4" />
                  </span>
                ) : null}
              </div>
            ))
          )}
          {pending ? (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="size-3.5 animate-spin text-primary" /> Preparing guidance…
            </div>
          ) : null}
        </div>

        {/* Persistent Prompt Chips + Input */}
        <div className="border-t border-white/[0.08] bg-white/[0.02] p-3 sm:p-4">
          {workspace.messages.length > 0 ? (
            <div className="mb-2.5 flex gap-1.5 overflow-x-auto pb-0.5">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => ask(suggestion)}
                  className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          ) : null}
          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              void ask(input);
            }}
          >
            <Input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about your resume, skill gaps, or interview prep…"
              aria-label="Message"
              className="h-11 rounded-xl border-white/12 bg-white/[0.04] placeholder:text-muted-foreground/60 focus-visible:border-primary/50"
            />
            <Button
              type="submit"
              disabled={pending || !input.trim()}
              className="h-11 w-11 shrink-0 rounded-xl gradient-brand border-0 text-white shadow-glow"
              aria-label="Send message"
            >
              <Send className="size-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
