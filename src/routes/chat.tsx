import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Bot, Loader2, Send, User } from "lucide-react";
import { useState } from "react";
import ReactMarkdown from "react-markdown";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useGuestWorkspace } from "@/lib/guest-context";
import { fallbackCareerReply, makeGuestResumeContext } from "@/lib/guest-chat";
import { guestChatFn } from "@/lib/guest.functions";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "Career Assistant — ResumeAI" },
      { name: "description", content: "Ask career questions with private, browser-saved resume context." },
      { property: "og:title", content: "Career Assistant — ResumeAI" },
      { property: "og:description", content: "Get career guidance based on your saved resume analysis." },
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
  const request = useServerFn(guestChatFn);
  const { workspace, ready, addMessage } = useGuestWorkspace();
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [aiAvailable, setAiAvailable] = useState<boolean | null>(null);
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
    const priorHistory = workspace.messages.slice(-8).map(({ role, content }) => ({ role, content }));
    addMessage({ id: crypto.randomUUID(), role: "user", content: message, createdAt: new Date().toISOString(), aiAvailable: false });

    try {
      const response = await request({ data: { message, resumeContext, history: priorHistory } });
      setAiAvailable(response.aiAvailable);
      addMessage({
        id: crypto.randomUUID(),
        role: "assistant",
        content: response.reply,
        createdAt: new Date().toISOString(),
        aiAvailable: response.aiAvailable,
      });
    } catch {
      setAiAvailable(false);
      addMessage({
        id: crypto.randomUUID(),
        role: "assistant",
        content: fallbackCareerReply(message, resumeContext),
        createdAt: new Date().toISOString(),
        aiAvailable: false,
      });
    } finally {
      setPending(false);
    }
  }

  if (!ready) return null;

  return (
    <div className="mx-auto flex h-[calc(100vh-13rem)] min-h-[480px] max-w-3xl flex-col">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Career assistant</h1>
        <p className="mt-1 text-sm text-muted-foreground">Guidance grounded in extracted skills and experience, without contact details.</p>
      </div>
      {aiAvailable === false ? <p className="mt-2 text-xs text-muted-foreground">Enhanced AI is unavailable right now; practical guidance is still available.</p> : null}
      <Card className="mt-4 flex min-h-0 flex-1 flex-col">
        <CardContent className="flex min-h-0 flex-1 flex-col gap-4 p-4">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
            {workspace.messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                <span className="inline-flex size-12 items-center justify-center rounded-full gradient-brand"><Bot className="size-6 text-primary-foreground" /></span>
                <p className="text-sm text-muted-foreground">Ask about resume improvements, skills, or interviews.</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {SUGGESTIONS.map((suggestion) => <Button key={suggestion} variant="outline" size="sm" onClick={() => ask(suggestion)}>{suggestion}</Button>)}
                </div>
              </div>
            ) : (
              workspace.messages.map((message) => (
                <div key={message.id} className={`flex gap-3 ${message.role === "user" ? "justify-end" : ""}`}>
                  {message.role === "assistant" ? <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary"><Bot className="size-4" /></span> : null}
                  <div className={`prose prose-sm prose-invert max-w-[80%] rounded-md px-4 py-2.5 text-sm leading-relaxed ${message.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
                    <ReactMarkdown>{message.content}</ReactMarkdown>
                  </div>
                  {message.role === "user" ? <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary"><User className="size-4" /></span> : null}
                </div>
              ))
            )}
            {pending ? <div className="flex items-center gap-2 text-xs text-muted-foreground"><Loader2 className="size-3 animate-spin" /> Thinking…</div> : null}
          </div>
          <form className="flex gap-2 border-t border-border pt-3" onSubmit={(event) => { event.preventDefault(); void ask(input); }}>
            <Input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask about your resume, skills, or interviews…" aria-label="Message" />
            <Button type="submit" disabled={pending || !input.trim()} className="gradient-brand border-0" aria-label="Send message"><Send className="size-4" /></Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}