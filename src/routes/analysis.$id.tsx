import { Link, createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  Briefcase,
  CheckCircle2,
  Lightbulb,
  Sparkles,
  Tag,
  Target,
} from "lucide-react";

import { ScoreRing } from "@/components/score-ring";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AnalysisResult } from "@/lib/analysis-types";
import { useGuestWorkspace } from "@/lib/guest-context";
import { findGuestAnalysis } from "@/lib/guest-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/analysis/$id")({
  head: () => ({
    meta: [
      { title: "Analysis Report — ResumeAI" },
      {
        name: "description",
        content:
          "Review an ATS score, occupation-aware skill gaps, and actionable resume improvements.",
      },
      { property: "og:title", content: "Analysis Report — ResumeAI" },
      {
        property: "og:description",
        content: "See your score breakdown and next steps for improving your resume.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AnalysisPage,
});

function barGradient(value: number) {
  if (value >= 80) return "from-emerald-400 to-cyan-400";
  if (value >= 60) return "from-indigo-400 to-violet-500";
  if (value >= 40) return "from-amber-400 to-orange-400";
  return "from-rose-400 to-red-500";
}

function AnalysisPage() {
  const { id } = Route.useParams();
  const { workspace, ready } = useGuestWorkspace();
  const analysis = findGuestAnalysis(workspace, id);
  if (!ready) return null;

  if (!analysis) {
    return (
      <div className="glass-card mx-auto max-w-md rounded-2xl p-10 text-center">
        <p className="text-sm font-medium text-foreground">Report not found</p>
        <p className="mt-1.5 text-xs text-muted-foreground">
          This report is not saved in this browser.
        </p>
        <Button asChild className="mt-5 rounded-xl gradient-brand border-0 text-white shadow-glow">
          <Link to="/resumes/upload">Analyze a resume</Link>
        </Button>
      </div>
    );
  }

  const result: AnalysisResult = analysis.result;
  const bars = [
    { label: "Keywords", value: analysis.scores.keyword },
    { label: "Skills", value: analysis.scores.skills },
    { label: "Experience", value: analysis.scores.experience },
    { label: "Projects", value: analysis.scores.project },
    { label: "Education", value: analysis.scores.education },
    { label: "Achievements", value: analysis.scores.achievement },
    { label: "Structure", value: analysis.scores.structure },
  ];

  const skillRatio = result.occupationMatch
    ? result.occupationMatch.essentialSkillsTotal > 0
      ? Math.round(
          (result.occupationMatch.essentialSkillsMatched /
            result.occupationMatch.essentialSkillsTotal) *
            100,
        )
      : 0
    : 0;

  return (
    <div className="mx-auto max-w-5xl space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            to="/history"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" /> Back to history
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {analysis.jobTitle || "Resume Analysis Report"}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {analysis.company ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-medium text-foreground/85">
                <Briefcase className="size-3 text-primary" />
                {analysis.company}
              </span>
            ) : null}
            <span className="break-all">{analysis.filename}</span>
            <span>·</span>
            <span>{new Date(analysis.createdAt).toLocaleString()}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            asChild
            variant="outline"
            className="gap-2 rounded-xl border-white/15 bg-white/[0.04] hover:bg-white/[0.08]"
          >
            <Link to="/chat">
              <Bot className="size-4 text-primary" /> Ask about this report
            </Link>
          </Button>
          <Button asChild className="gap-2 rounded-xl gradient-brand border-0 text-white shadow-glow">
            <Link to="/resumes/upload">
              <Sparkles className="size-4" /> New analysis
            </Link>
          </Button>
        </div>
      </div>

      {/* Main Score Overview */}
      <section className="glass-card relative overflow-hidden rounded-2xl p-6 sm:p-8">
        <div
          className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full bg-primary/15 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col items-center gap-8 md:flex-row md:items-center">
          <div className="flex flex-col items-center">
            <ScoreRing score={analysis.scores.ats} size={188} />
            <p className="mt-3 text-center text-[11px] font-medium text-muted-foreground">
              Overall ATS compatibility
            </p>
          </div>
          <div className="w-full flex-1 space-y-3.5">
            {bars.map((bar) => {
              const rounded = Math.round(bar.value);
              return (
                <div key={bar.label}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground/85">{bar.label}</span>
                    <span className="font-bold tabular-nums text-foreground">{rounded}%</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className={cn(
                        "h-full rounded-full bg-gradient-to-r transition-all duration-700",
                        barGradient(rounded),
                      )}
                      style={{ width: `${Math.max(0, Math.min(100, rounded))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Occupation Match */}
      {result.occupationMatch ? (
        <section className="glass-card rounded-2xl p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/25">
                <Target className="size-5" />
              </span>
              <div>
                <h2 className="text-sm font-semibold">Role profile match</h2>
                <p className="mt-1 text-sm text-foreground/90">
                  <span className="font-semibold">{result.occupationMatch.name}</span> ·{" "}
                  <span className="tabular-nums text-primary font-semibold">
                    {result.occupationMatch.titleSimilarity}%
                  </span>{" "}
                  title similarity
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Powered by the bundled ESCO {result.occupationMatch.taxonomyVersion} occupation &amp; skills taxonomy.
                </p>
              </div>
            </div>
            <div className="min-w-[180px] rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Essential skills</span>
                <span className="font-bold tabular-nums text-foreground">
                  {result.occupationMatch.essentialSkillsMatched}/
                  {result.occupationMatch.essentialSkillsTotal}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className={cn(
                    "h-full rounded-full bg-gradient-to-r",
                    barGradient(skillRatio),
                  )}
                  style={{ width: `${skillRatio}%` }}
                />
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Strengths & Focus Areas */}
      <div className="grid gap-4 md:grid-cols-2">
        <ListCard
          title="Strengths"
          items={result.strengths}
          icon={CheckCircle2}
          tone="emerald"
        />
        <ListCard
          title="Focus areas"
          items={result.weaknesses}
          icon={AlertTriangle}
          tone="amber"
        />
      </div>

      {/* Skills Match */}
      <section className="glass-card rounded-2xl p-6">
        <h2 className="text-sm font-semibold">Skill alignment</h2>
        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Matched ({result.matchedSkills.length})
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {result.matchedSkills.map((skill) => (
                <span
                  key={skill.name}
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-200"
                >
                  <CheckCircle2 className="size-3" />
                  {skill.name}
                </span>
              ))}
              {result.matchedSkills.length === 0 ? (
                <p className="text-xs text-muted-foreground">None detected.</p>
              ) : null}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              Priority gaps ({result.skillGap.length})
            </p>
            <ul className="mt-3 space-y-2.5">
              {result.skillGap.map((gap) => (
                <li
                  key={gap.skill}
                  className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={gap.priority === "High" ? "destructive" : "secondary"}
                      className="rounded-md"
                    >
                      {gap.skill}
                    </Badge>
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {gap.priority} priority ·{" "}
                      {gap.source === "job-description" ? "job description" : "role profile"}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{gap.why}</p>
                </li>
              ))}
              {result.skillGap.length === 0 ? (
                <p className="text-xs text-muted-foreground">No priority gaps found.</p>
              ) : null}
            </ul>
          </div>
        </div>
      </section>

      {/* Recommendations & Keywords */}
      <div className="grid gap-4 md:grid-cols-2">
        <ListCard
          title="Recommended improvements"
          items={result.recommendations}
          icon={Lightbulb}
          tone="primary"
        />
        <div className="glass-card rounded-2xl p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-8 items-center justify-center rounded-lg bg-accent/15 text-accent ring-1 ring-accent/25">
              <Tag className="size-4" />
            </span>
            <h2 className="text-sm font-semibold">Keywords to consider</h2>
          </div>
          {result.keywords.recommended.length === 0 ? (
            <p className="mt-3 text-xs text-muted-foreground">No extra keywords suggested.</p>
          ) : (
            <div className="mt-4 flex flex-wrap gap-2">
              {result.keywords.recommended.map((keyword) => (
                <span
                  key={keyword}
                  className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-foreground/85"
                >
                  {keyword}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        This report is an estimate based on extracted resume text and the bundled ESCO taxonomy; it
        does not guarantee an employer’s screening outcome.
      </p>
    </div>
  );
}

function ListCard({
  title,
  items,
  icon: Icon,
  tone,
}: {
  title: string;
  items: string[];
  icon: React.ComponentType<{ className?: string }>;
  tone: "emerald" | "amber" | "primary";
}) {
  const styles =
    tone === "emerald"
      ? {
          badge: "bg-emerald-500/15 text-emerald-300 ring-emerald-400/25",
          dot: "bg-emerald-400",
        }
      : tone === "amber"
        ? {
            badge: "bg-amber-500/15 text-amber-300 ring-amber-400/25",
            dot: "bg-amber-400",
          }
        : {
            badge: "bg-primary/15 text-primary ring-primary/25",
            dot: "bg-primary",
          };

  return (
    <div className="glass-card rounded-2xl p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <span
          className={cn(
            "inline-flex size-8 items-center justify-center rounded-lg ring-1",
            styles.badge,
          )}
        >
          <Icon className="size-4" />
        </span>
        <h2 className="text-sm font-semibold">{title}</h2>
      </div>
      {items.length === 0 ? (
        <p className="mt-3 text-xs text-muted-foreground">Nothing to show.</p>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {items.map((item, index) => (
            <li
              key={`${index}-${item}`}
              className="flex gap-2.5 text-sm leading-relaxed text-muted-foreground"
            >
              <span className={cn("mt-2 size-1.5 shrink-0 rounded-full", styles.dot)} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
