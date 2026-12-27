import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Check, Copy, Download, Loader2, Send, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { makeGuestResumeContext } from "@/lib/guest-chat";
import { answerGuestChatClient } from "@/lib/guest-client";
import { useGuestWorkspace } from "@/lib/guest-context";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "Assistant — ResumeAI" },
      {
        name: "description",
        content: "Ask career questions with private, browser-saved resume context.",
      },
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
  const { workspace, ready, addMessage, clearMessages } = useGuestWorkspace();
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [selectedResumeId, setSelectedResumeId] = useState<string>("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const activeResume =
    (selectedResumeId
      ? workspace.resumes.find((item) => item.id === selectedResumeId)
      : undefined) ??
    workspace.resumes[0] ??
    null;

  const activeAnalysis = activeResume
    ? workspace.analyses.find((analysis) => analysis.resumeId === activeResume.id) ?? null
    : workspace.analyses[0] ?? null;

  const resumeContext = makeGuestResumeContext(activeResume, activeAnalysis);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [workspace.messages.length, pending]);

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

  async function copyMessage(id: string, content: string) {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      toast.success("Reply copied.");
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      toast.error("Could not copy reply.");
    }
  }

  function exportChat() {
    if (workspace.messages.length === 0) return;
    const header = activeAnalysis
      ? `# ResumeAI Chat — ${activeAnalysis.filename} (${activeAnalysis.scores.ats}/100)\n\n`
      : "# ResumeAI Chat Export\n\n";
    const body = workspace.messages
      .map((msg) => `### ${msg.role === "user" ? "You" : "ResumeAI"}\n\n${msg.content}`)
      .join("\n\n---\n\n");
    const blob = new Blob([header + body + "\n"], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "resumeai-chat.md";
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Chat exported as Markdown.");
  }

  function onClear() {
    if (clearMessages()) toast.success("Chat cleared.");
  }

  if (!ready) return null;

  return (
    <div className="flex h-[calc(100vh-9.5rem)] min-h-[520px] flex-col">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#e4e1d9] pb-5">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#62605a]">
            Coaching
          </p>
          <h1 className="font-display mt-1.5 text-[2.25rem] leading-none text-[#141413] sm:text-[2.6rem]">
            Assistant
          </h1>
          <p className="mt-2 text-[14px] text-[#5c5a54]">
            Guidance grounded in your selected resume&apos;s extracted skills and gaps — without contact details.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {workspace.resumes.length > 1 ? (
            <select
              aria-label="Select resume context"
              value={activeResume?.id ?? ""}
              onChange={(event) => setSelectedResumeId(event.target.value)}
              className="h-7 max-w-[200px] rounded border border-[#d8d4ca] bg-white px-2 font-mono text-[11px] text-[#373632] focus:border-[#0f6e56] focus:outline-none"
            >
              {workspace.resumes.map((resume) => {
                const match = workspace.analyses.find((a) => a.resumeId === resume.id);
                return (
                  <option key={resume.id} value={resume.id}>
                    {resume.filename}
                    {match ? ` (${match.scores.ats}/100)` : ""}
                  </option>
                );
              })}
            </select>
          ) : null}
          {activeAnalysis ? (
            <Link
              to="/analysis/$id"
              params={{ id: activeAnalysis.id }}
              className="inline-flex h-7 items-center gap-1.5 rounded border border-[#d8d4ca] bg-white px-2.5 font-mono text-[11px] text-[#373632] transition-colors hover:border-[#0f6e56] hover:text-[#141413]"
            >
              <span className="max-w-[160px] truncate">{activeAnalysis.filename}</span>
              <span className="font-semibold text-[#0f6e56]">{activeAnalysis.scores.ats}/100</span>
              <ArrowUpRight className="size-3" />
            </Link>
          ) : (
            <span className="rounded border border-[#e0ddd4] bg-white px-2.5 py-1 font-mono text-[11px] text-[#62605a]">
              No resume linked yet
            </span>
          )}
          {workspace.messages.length > 0 ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={exportChat}
                className="h-7 gap-1 rounded border-[#d8d4ca] bg-white px-2.5 text-[11px] text-[#5c5a54] hover:border-[#0f6e56] hover:text-[#141413]"
              >
                <Download className="size-3" />
                Export .md
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClear}
                className="h-7 gap-1 rounded border-[#d8d4ca] bg-white px-2.5 text-[11px] text-[#5c5a54] hover:border-[#b42318] hover:bg-[#fdf2f1] hover:text-[#b42318]"
              >
                <Trash2 className="size-3" />
                Clear chat
              </Button>
            </>
          ) : null}
        </div>
      </div>

      {/* Conversation Sheet */}
      <div className="paper-card mt-5 flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg">
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 sm:p-7">
          {workspace.messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-display text-[26px] text-[#141413]">
                Ask about your resume or next interview.
              </p>
              <p className="mt-1.5 max-w-md text-[13px] text-[#62605a]">
                Pick a prompt below or write your own question. Replies are generated locally.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => ask(suggestion)}
                    className="rounded-md border border-[#d8d4ca] bg-[#faf9f6] px-3.5 py-2 text-[12.5px] font-medium text-[#141413] transition-colors hover:border-[#0f6e56] hover:bg-[#eef7f4]"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            workspace.messages.map((message) => (
              <div
                key={message.id}
                className={`flex flex-col ${message.role === "user" ? "items-end" : "items-start"}`}
              >
                <div className="mb-1 flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#8c897f]">
                    {message.role === "user" ? "You" : "ResumeAI"}
                  </span>
                  {message.role === "assistant" ? (
                    <button
                      type="button"
                      onClick={() => void copyMessage(message.id, message.content)}
                      className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] text-[#62605a] transition-colors hover:bg-[#eceae3] hover:text-[#141413]"
                      aria-label="Copy assistant reply"
                    >
                      {copiedId === message.id ? (
                        <>
                          <Check className="size-3 text-[#0f6e56]" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="size-3" /> Copy
                        </>
                      )}
                    </button>
                  ) : null}
                </div>
                <div
                  className={
                    message.role === "user"
                      ? "max-w-[82%] rounded-lg bg-[#141413] px-4 py-2.5 text-[13.5px] leading-relaxed text-[#faf9f6]"
                      : "prose prose-sm max-w-[85%] rounded-lg border border-[#e4e1d9] bg-[#faf9f6] px-4 py-3 text-[13.5px] leading-relaxed text-[#2d2c28]"
                  }
                >
                  <ReactMarkdown>{message.content}</ReactMarkdown>
                </div>
              </div>
            ))
          )}
          {pending ? (
            <div className="flex items-center gap-2 font-mono text-[11px] text-[#62605a]">
              <Loader2 className="size-3.5 animate-spin text-[#0f6e56]" /> Thinking…
            </div>
          ) : null}
          <div ref={bottomRef} />
        </div>

        {/* Prompt chips + composer */}
        <div className="border-t border-[#e4e1d9] bg-[#fbfaf7] p-3 sm:p-4">
          {workspace.messages.length > 0 ? (
            <div className="mb-2.5 flex gap-1.5 overflow-x-auto pb-0.5">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => ask(suggestion)}
                  className="shrink-0 rounded border border-[#ddd9cf] bg-white px-2.5 py-1 text-[11px] font-medium text-[#4b4943] transition-colors hover:border-[#0f6e56] hover:text-[#141413]"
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
              placeholder="Ask about bullet phrasing, skill gaps, or interview prep…"
              aria-label="Message"
              className="h-10 rounded-md border-[#d8d4ca] bg-white text-[#141413] placeholder:text-[#8c897f] focus-visible:border-[#0f6e56]"
            />
            <Button
              type="submit"
              disabled={pending || !input.trim()}
              className="brand-button h-10 shrink-0 rounded-md border-0 px-4 text-[13px] font-medium"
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
