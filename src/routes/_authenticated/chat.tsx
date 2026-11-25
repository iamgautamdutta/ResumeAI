import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Bot, Loader2, Send, User } from "lucide-react";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { chatFn } from "@/lib/resumeai.functions";

export const Route = createFileRoute("/_authenticated/chat")({
  head: () => ({
    meta: [
      { title: "AI Career Assistant — ResumeAI" },
      { name: "description", content: "Chat with an AI career assistant grounded in your own resume and analyses." },
      { property: "og:title", content: "AI Career Assistant — ResumeAI" },
      { property: "og:description", content: "Interview prep, skill gaps and resume rewrites, personalised to you." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ChatPage,
});

const SUGGESTIONS = [
  "How can I improve my resume?",
  "What skills am I missing for a data analyst role?",
  "Give me interview questions based on my projects",
  "Rewrite my summary to be more impactful",
];

interface Msg {
  role: "user" | "assistant";
  content: string;
}

function ChatPage() {
  const send = useServerFn(chatFn);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [pending, setPending] = useState(false);

  async function ask(text: string) {
    const message = text.trim();
    if (!message || pending) return;
    setMessages((m) => [...m, { role: "user", content: message }]);
    setInput("");
    setPending(true);
    try {
      const res = (await send({ data: { message, sessionId } })) as {
        reply?: string;
        content?: string;
        sessionId?: string;
      };
      if (res.sessionId) setSessionId(res.sessionId);
      setMessages((m) => [
        ...m,
        { role: "assistant", content: res.reply ?? res.content ?? "No response." },
      ]);
    } catch (err) {
      console.error(err);
      toast.error("The assistant is unavailable right now.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-8rem)] max-w-3xl flex-col">
      <h1 className="text-2xl font-bold sm:text-3xl">AI Career Assistant</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Grounded in your resume — it won't invent experience you don't have.
      </p>

      <Card className="mt-4 flex min-h-0 flex-1 flex-col">
        <CardContent className="flex min-h-0 flex-1 flex-col gap-4 p-4">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                <span className="inline-flex size-12 items-center justify-center rounded-full gradient-brand">
                  <Bot className="size-6 text-primary-foreground" />
                </span>
                <p className="text-sm text-muted-foreground">Ask me anything about your career.</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {SUGGESTIONS.map((s) => (
                    <Button key={s} variant="outline" size="sm" onClick={() => ask(s)}>
                      {s}
                    </Button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m, i) => (
                <div key={i} className={`flex gap-3 ${m.role === "user" ? "justify-end" : ""}`}>
                  {m.role === "assistant" ? (
                    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                      <Bot className="size-4" />
                    </span>
                  ) : null}
                  <div
                    className={`prose prose-sm prose-invert max-w-[80%] rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
                      m.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary"
                    }`}
                  >
                    <ReactMarkdown>{m.content}</ReactMarkdown>
                  </div>
                  {m.role === "user" ? (
                    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary">
                      <User className="size-4" />
                    </span>
                  ) : null}
                </div>
              ))
            )}
            {pending ? (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="size-3 animate-spin" /> Thinking…
              </div>
            ) : null}
          </div>

          <form
            className="flex gap-2 border-t border-border pt-3"
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your resume, skills or interviews…"
              aria-label="Message"
            />
            <Button type="submit" disabled={pending || !input.trim()} className="gradient-brand border-0">
              <Send className="size-4" />
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
