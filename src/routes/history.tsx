import { Link, createFileRoute } from "@tanstack/react-router";
import { ChevronRight, Clock, History, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { scoreBand } from "@/lib/analysis-types";
import { useGuestWorkspace } from "@/lib/guest-context";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Analysis History — ResumeAI" },
      {
        name: "description",
        content: "Review your resume analyses and ATS scores saved in this browser.",
      },
      { property: "og:title", content: "Analysis History — ResumeAI" },
      { property: "og:description", content: "Your saved resume reports and score history." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HistoryPage,
});

function scoreBadgeStyle(score: number) {
  const { tone } = scoreBand(score);
  if (tone === "excellent")
    return "bg-emerald-500/15 text-emerald-300 border-emerald-400/25";
  if (tone === "good") return "bg-primary/15 text-indigo-200 border-primary/30";
  if (tone === "warn") return "bg-amber-500/15 text-amber-300 border-amber-400/25";
  return "bg-rose-500/15 text-rose-300 border-rose-400/25";
}

function HistoryPage() {
  const { workspace, ready } = useGuestWorkspace();
  if (!ready) return null;

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Reports
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Analysis history
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            All resume reports saved locally in this browser.
          </p>
        </div>
        <Button asChild className="gap-2 rounded-xl gradient-brand border-0 text-white shadow-glow">
          <Link to="/resumes/upload">
            <Sparkles className="size-4" /> New analysis
          </Link>
        </Button>
      </div>

      {workspace.analyses.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/15 text-primary ring-1 ring-primary/25">
            <History className="size-6" />
          </div>
          <p className="mt-4 text-sm font-semibold text-foreground">No analyses saved yet</p>
          <p className="mx-auto mt-1 max-w-sm text-xs text-muted-foreground">
            Run your first resume analysis to start tracking scores and skill gaps here.
          </p>
          <Button
            asChild
            className="mt-6 gap-2 rounded-xl gradient-brand border-0 text-white shadow-glow"
          >
            <Link to="/resumes/upload">
              <Sparkles className="size-4" /> Analyze a resume
            </Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {workspace.analyses.map((analysis) => {
            const band = scoreBand(analysis.scores.ats);
            return (
              <Link
                key={analysis.id}
                to="/analysis/$id"
                params={{ id: analysis.id }}
                className="group block"
              >
                <div className="glass-card glass-card-hover flex items-center justify-between gap-4 rounded-2xl p-4 sm:p-5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {analysis.jobTitle || analysis.filename}
                      </p>
                      {analysis.company ? (
                        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                          {analysis.company}
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3" />
                        {new Date(analysis.createdAt).toLocaleString()}
                      </span>
                      <span className="hidden sm:inline">·</span>
                      <span className="truncate">{analysis.filename}</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <div className="text-right">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full border px-3 py-1 text-sm font-extrabold tabular-nums",
                          scoreBadgeStyle(analysis.scores.ats),
                        )}
                      >
                        {analysis.scores.ats}
                      </span>
                      <p className="mt-0.5 text-[10px] font-medium text-muted-foreground">
                        {band.label}
                      </p>
                    </div>
                    <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
