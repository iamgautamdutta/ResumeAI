import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Bot,
  ChevronRight,
  FileText,
  ScanSearch,
  Sparkles,
  TrendingUp,
  Wand2,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

import { ScoreRing } from "@/components/score-ring";
import { Button } from "@/components/ui/button";
import { scoreBand } from "@/lib/analysis-types";
import { analyzeGuestResumeClient } from "@/lib/guest-client";
import { useGuestWorkspace } from "@/lib/guest-context";
import {
  SAMPLE_COMPANY,
  SAMPLE_JOB_DESCRIPTION,
  SAMPLE_JOB_TITLE,
  SAMPLE_RESUME_FILENAME,
  SAMPLE_RESUME_TEXT,
} from "@/lib/sample-resume";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — ResumeAI" },
      {
        name: "description",
        content: "Review your locally saved resume analyses and recent ATS scores.",
      },
      { property: "og:title", content: "Dashboard — ResumeAI" },
      {
        property: "og:description",
        content: "Your resume analyses and scores, saved in this browser.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DashboardPage,
});

function scorePillClass(score: number) {
  const { tone } = scoreBand(score);
  if (tone === "excellent")
    return "bg-emerald-500/15 text-emerald-300 border-emerald-400/25";
  if (tone === "good") return "bg-primary/15 text-indigo-200 border-primary/30";
  if (tone === "warn") return "bg-amber-500/15 text-amber-300 border-amber-400/25";
  return "bg-rose-500/15 text-rose-300 border-rose-400/25";
}

function DashboardPage() {
  const navigate = useNavigate();
  const { workspace, ready, saveAnalysis } = useGuestWorkspace();
  const latest = workspace.analyses[0] ?? null;
  const average = workspace.analyses.length
    ? Math.round(
        workspace.analyses.reduce((total, item) => total + item.scores.ats, 0) /
          workspace.analyses.length,
      )
    : 0;

  if (!ready) return null;

  const chartData = latest
    ? [
        { name: "Keywords", score: Math.round(latest.scores.keyword), fill: "#6366f1" },
        { name: "Skills", score: Math.round(latest.scores.skills), fill: "#8b5cf6" },
        { name: "Exp.", score: Math.round(latest.scores.experience), fill: "#a855f7" },
        { name: "Projects", score: Math.round(latest.scores.project), fill: "#06b6d4" },
        { name: "Edu.", score: Math.round(latest.scores.education), fill: "#10b981" },
        { name: "Impact", score: Math.round(latest.scores.achievement), fill: "#f59e0b" },
        { name: "Format", score: Math.round(latest.scores.structure), fill: "#ec4899" },
      ]
    : [];

  function runSample() {
    const { resume, analysis } = analyzeGuestResumeClient({
      filename: SAMPLE_RESUME_FILENAME,
      resumeText: SAMPLE_RESUME_TEXT,
      jobTitle: SAMPLE_JOB_TITLE,
      company: SAMPLE_COMPANY,
      jobDescription: SAMPLE_JOB_DESCRIPTION,
    });
    saveAnalysis(resume, analysis);
    toast.success("Sample report generated!");
    navigate({ to: "/analysis/$id", params: { id: analysis.id } });
  }

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Overview
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Resume dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track your ATS scores, skill readiness, and reports stored privately in this browser.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button
            asChild
            className="gap-2 rounded-xl gradient-brand border-0 text-white shadow-glow transition-transform hover:scale-[1.015]"
          >
            <Link to="/resumes/upload">
              <Sparkles className="size-4" /> Analyze a resume
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="gap-2 rounded-xl border-white/15 bg-white/[0.04] hover:bg-white/[0.08]"
          >
            <Link to="/chat">
              <Bot className="size-4 text-primary" /> Ask assistant
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Saved Resumes"
          value={workspace.resumes.length}
          icon={FileText}
          tint="bg-indigo-500/15 text-indigo-300 ring-indigo-400/25"
        />
        <StatCard
          label="Analyses Run"
          value={workspace.analyses.length}
          icon={ScanSearch}
          tint="bg-violet-500/15 text-violet-300 ring-violet-400/25"
        />
        <StatCard
          label="Average ATS"
          value={average}
          icon={TrendingUp}
          suffix="/100"
          tint="bg-cyan-500/15 text-cyan-300 ring-cyan-400/25"
        />
        <StatCard
          label="Latest ATS"
          value={latest?.scores.ats ?? 0}
          icon={Sparkles}
          suffix="/100"
          tint="bg-emerald-500/15 text-emerald-300 ring-emerald-400/25"
        />
      </div>

      {/* Spotlight + Breakdown */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="glass-card flex flex-col items-center rounded-2xl p-6 lg:col-span-4">
          <div className="flex w-full items-center justify-between">
            <h2 className="text-sm font-semibold">Latest ATS score</h2>
            {latest ? (
              <Link
                to="/analysis/$id"
                params={{ id: latest.id }}
                className="text-xs font-medium text-primary hover:underline"
              >
                Full report ↗
              </Link>
            ) : null}
          </div>
          <div className="my-5">
            <ScoreRing score={latest?.scores.ats ?? 0} size={178} />
          </div>
          {latest ? (
            <div className="w-full rounded-xl border border-white/[0.07] bg-white/[0.03] px-3.5 py-2.5 text-center">
              <p className="truncate text-xs font-semibold text-foreground">
                {latest.jobTitle || latest.filename}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {latest.company ? `${latest.company} · ` : ""}
                {new Date(latest.createdAt).toLocaleDateString()}
              </p>
            </div>
          ) : (
            <p className="text-center text-xs leading-relaxed text-muted-foreground">
              Upload a resume or launch the sample demo to see your first ATS breakdown.
            </p>
          )}
        </div>

        <div className="glass-card flex flex-col rounded-2xl p-6 lg:col-span-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold">
                {latest ? "Score breakdown by category" : "Recent analyses"}
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {latest
                  ? `Showing category scores for ${latest.jobTitle || latest.filename}`
                  : "Your analyzed resumes will appear here."}
              </p>
            </div>
            <Link
              to="/history"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              View history <ArrowRight className="size-3" />
            </Link>
          </div>

          {latest ? (
            <div className="mt-5 h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="rgba(255,255,255,0.06)"
                  />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#94a3b8", fontSize: 12 }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748b", fontSize: 11 }}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(255,255,255,0.04)" }}
                    contentStyle={{
                      backgroundColor: "rgba(15, 20, 38, 0.96)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      borderRadius: "12px",
                      fontSize: "12px",
                      color: "#f8fafc",
                    }}
                    formatter={(val: number) => [`${val}%`, "Score"]}
                  />
                  <Bar dataKey="score" radius={[8, 8, 4, 4]} maxBarSize={42}>
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-5 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-8 text-center">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/15 text-primary ring-1 ring-primary/25">
                <ScanSearch className="size-6" />
              </div>
              <p className="mt-3 text-sm font-semibold text-foreground">No analyses saved yet</p>
              <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                Analyze your own PDF/DOCX resume or explore a live sample report in one click.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <Button
                  asChild
                  size="sm"
                  className="gap-1.5 rounded-xl gradient-brand border-0 text-white shadow-glow"
                >
                  <Link to="/resumes/upload">
                    <Sparkles className="size-3.5" /> Analyze your first resume
                  </Link>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={runSample}
                  className="gap-1.5 rounded-xl border-white/15 bg-white/[0.04]"
                >
                  <Wand2 className="size-3.5 text-primary" /> Try sample report
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent List when data exists */}
      {workspace.analyses.length > 0 ? (
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">Recent analyses</h2>
            <Link
              to="/history"
              className="text-xs font-medium text-primary hover:underline"
            >
              See all ({workspace.analyses.length})
            </Link>
          </div>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {workspace.analyses.slice(0, 6).map((analysis) => (
              <Link
                key={analysis.id}
                to="/analysis/$id"
                params={{ id: analysis.id }}
                className="group flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] p-3.5 transition-all hover:border-primary/40 hover:bg-white/[0.05]"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {analysis.jobTitle || analysis.filename}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {analysis.company ? `${analysis.company} · ` : ""}
                    {new Date(analysis.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 text-xs font-bold tabular-nums",
                      scorePillClass(analysis.scores.ats),
                    )}
                  >
                    {analysis.scores.ats}
                  </span>
                  <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  suffix,
  tint,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  suffix?: string;
  tint: string;
}) {
  return (
    <div className="glass-card glass-card-hover rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <span
          className={cn(
            "inline-flex size-8 items-center justify-center rounded-xl ring-1",
            tint,
          )}
        >
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-4 text-3xl font-extrabold tracking-tight tabular-nums">
        {value}
        {suffix ? (
          <span className="ml-1 text-sm font-medium text-muted-foreground">{suffix}</span>
        ) : null}
      </p>
    </div>
  );
}
