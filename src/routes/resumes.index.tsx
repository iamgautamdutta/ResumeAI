import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, FileText, ScanSearch, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { scoreBand } from "@/lib/analysis-types";
import { useGuestWorkspace } from "@/lib/guest-context";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/resumes/")({
  head: () => ({
    meta: [
      { title: "Resumes — ResumeAI" },
      { name: "description", content: "Review resume text that you chose to save in this browser." },
      { property: "og:title", content: "Resumes — ResumeAI" },
      { property: "og:description", content: "Your locally saved resume records." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResumesPage,
});

function pillTone(score: number) {
  const { tone } = scoreBand(score);
  if (tone === "excellent")
    return "bg-emerald-500/15 text-emerald-300 border-emerald-400/25";
  if (tone === "good") return "bg-primary/15 text-indigo-200 border-primary/30";
  if (tone === "warn") return "bg-amber-500/15 text-amber-300 border-amber-400/25";
  return "bg-rose-500/15 text-rose-300 border-rose-400/25";
}

function ResumesPage() {
  const { workspace, ready } = useGuestWorkspace();
  if (!ready) return null;

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Library
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Saved resumes
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Extracted resume details kept privately on this device.
          </p>
        </div>
        <Button asChild className="gap-2 rounded-xl gradient-brand border-0 text-white shadow-glow">
          <Link to="/resumes/upload">
            <ScanSearch className="size-4" /> Analyze resume
          </Link>
        </Button>
      </div>

      {workspace.resumes.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/15 text-primary ring-1 ring-primary/25">
            <FileText className="size-6" />
          </div>
          <p className="mt-4 text-sm font-semibold text-foreground">No resumes saved yet</p>
          <p className="mx-auto mt-1 max-w-sm text-xs text-muted-foreground">
            Upload a PDF or DOCX resume to extract skills and save its profile locally.
          </p>
          <Button
            asChild
            className="mt-6 gap-2 rounded-xl gradient-brand border-0 text-white shadow-glow"
          >
            <Link to="/resumes/upload">
              <Sparkles className="size-4" /> Choose a resume
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-3">
          {workspace.resumes.map((resume) => {
            const latest = workspace.analyses.find((analysis) => analysis.resumeId === resume.id);
            const skillsCount = resume.parsed.skills.length;
            return (
              <div
                key={resume.id}
                className="glass-card glass-card-hover flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4 sm:p-5"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/25">
                    <FileText className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="break-all text-sm font-semibold text-foreground">
                      {resume.filename}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {new Date(resume.createdAt).toLocaleString()} · {skillsCount}{" "}
                      {skillsCount === 1 ? "skill" : "skills"} detected
                    </p>
                  </div>
                </div>
                {latest ? (
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-xs font-bold tabular-nums",
                        pillTone(latest.scores.ats),
                      )}
                    >
                      ATS {latest.scores.ats}
                    </span>
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="gap-1.5 rounded-xl border-white/15 bg-white/[0.04]"
                    >
                      <Link to="/analysis/$id" params={{ id: latest.id }}>
                        View report <ArrowRight className="size-3.5" />
                      </Link>
                    </Button>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
