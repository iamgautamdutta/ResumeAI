import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ChevronRight } from "lucide-react";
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
import { useTheme } from "@/lib/theme-context";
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
    ],
  }),
  component: DashboardPage,
});

function scorePill(score: number) {
  const { tone } = scoreBand(score);
  if (tone === "excellent" || tone === "good") return "bg-[#e7f3ef] text-[#0b5643]";
  if (tone === "warn") return "bg-[#fef3e2] text-[#92400e]";
  return "bg-[#fdecec] text-[#991b1b]";
}

function DashboardPage() {
  const navigate = useNavigate();
  const { workspace, ready, saveAnalysis } = useGuestWorkspace();
  const { theme } = useTheme();
  const isDark = theme === "dark";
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
        { name: "Keywords", score: Math.round(latest.scores.keyword) },
        { name: "Skills", score: Math.round(latest.scores.skills) },
        { name: "Exp.", score: Math.round(latest.scores.experience) },
        { name: "Projects", score: Math.round(latest.scores.project) },
        { name: "Edu.", score: Math.round(latest.scores.education) },
        { name: "Impact", score: Math.round(latest.scores.achievement) },
        { name: "Format", score: Math.round(latest.scores.structure) },
      ]
    : [];

  async function runSample() {
    try {
      const { resume, analysis } = await analyzeGuestResumeClient({
        filename: SAMPLE_RESUME_FILENAME,
        resumeText: SAMPLE_RESUME_TEXT,
        jobTitle: SAMPLE_JOB_TITLE,
        company: SAMPLE_COMPANY,
        jobDescription: SAMPLE_JOB_DESCRIPTION,
      });
      saveAnalysis(resume, analysis);
      toast.success("Sample report generated locally.");
      navigate({ to: "/analysis/$id", params: { id: analysis.id } });
    } catch {
      toast.error("Could not generate sample report.");
    }
  }

  return (
    <div className="space-y-8">
      {/* Editorial Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e4e1d9] pb-6">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#62605a]">
            Overview
          </p>
          <h1 className="font-display mt-1.5 text-[2.25rem] leading-none text-[#141413] sm:text-[2.6rem]">
            Dashboard
          </h1>
          <p className="mt-2 text-[14px] text-[#5c5a54]">
            Scores and reports saved locally in this browser.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button
            asChild
            size="sm"
            className="brand-button h-9 rounded-md border-0 px-4 text-[13px] font-medium"
          >
            <Link to="/resumes/upload">New check</Link>
          </Button>
          <Button
            asChild
            size="sm"
            variant="outline"
            className="h-9 rounded-md border-[#d8d4ca] bg-white px-4 text-[13px] font-medium text-[#141413] hover:bg-[#f1efe9]"
          >
            <Link to="/chat">Open assistant</Link>
          </Button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 divide-y divide-[#e4e1d9] rounded-lg border border-[#e4e1d9] bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        {[
          { label: "Saved resumes", value: workspace.resumes.length },
          { label: "Checks run", value: workspace.analyses.length },
          { label: "Average ATS", value: average, suffix: "/100" },
          { label: "Latest ATS", value: latest?.scores.ats ?? 0, suffix: "/100" },
        ].map((stat) => (
          <div key={stat.label} className="p-5">
            <p className="text-[12px] font-medium text-[#62605a]">{stat.label}</p>
            <p className="mt-2 font-mono text-[28px] font-semibold leading-none tracking-tight text-[#141413] tabular-nums">
              {stat.value}
              {stat.suffix ? (
                <span className="ml-1 text-[13px] font-normal text-[#7a7770]">{stat.suffix}</span>
              ) : null}
            </p>
          </div>
        ))}
      </div>

      {/* Spotlight + Breakdown */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="paper-card flex flex-col items-center rounded-lg p-6 lg:col-span-4">
          <div className="flex w-full items-center justify-between">
            <h2 className="text-[13px] font-semibold text-[#141413]">Latest score</h2>
            {latest ? (
              <Link
                to="/analysis/$id"
                params={{ id: latest.id }}
                className="text-[12px] font-medium text-[#0f6e56] hover:underline"
              >
                Open report →
              </Link>
            ) : null}
          </div>
          <div className="my-6">
            <ScoreRing score={latest?.scores.ats ?? 0} size={166} />
          </div>
          <p className="text-center text-[12px] leading-relaxed text-[#62605a]">
            {latest
              ? `${latest.jobTitle || latest.filename}${latest.company ? ` · ${latest.company}` : ""}`
              : "Run a resume check to populate your score."}
          </p>
        </div>

        <div className="paper-card flex flex-col rounded-lg p-6 lg:col-span-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[13px] font-semibold text-[#141413]">
                {latest ? "Category breakdown" : "Recent reports"}
              </h2>
              <p className="mt-0.5 text-[12px] text-[#62605a]">
                {latest
                  ? `Showing seven dimensions for ${latest.jobTitle || latest.filename}`
                  : "Your saved resume reviews will show up here."}
              </p>
            </div>
            <Link
              to="/history"
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#0f6e56] hover:underline"
            >
              History <ArrowRight className="size-3" />
            </Link>
          </div>

          {latest ? (
            <div className="mt-6 h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 6, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? "#2f2f2a" : "#ece9e1"} />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: isDark ? "#a29f96" : "#62605a", fontSize: 12 }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: isDark ? "#7f7c73" : "#8c897f", fontSize: 11 }}
                  />
                  <Tooltip
                    cursor={{ fill: isDark ? "rgba(255,255,255,0.04)" : "#f4f2ec" }}
                    contentStyle={{
                      backgroundColor: isDark ? "#11110f" : "#141413",
                      border: isDark ? "1px solid #2f2f2a" : "none",
                      borderRadius: "6px",
                      fontSize: "12px",
                      color: "#faf9f6",
                    }}
                    formatter={(val: number) => [`${val}%`, "Score"]}
                  />
                  <Bar dataKey="score" radius={[4, 4, 0, 0]} maxBarSize={38}>
                    {chartData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={
                          entry.score >= 70
                            ? isDark
                              ? "#34d399"
                              : "#0f6e56"
                            : entry.score >= 45
                              ? isDark
                                ? "#78756c"
                                : "#4a4843"
                              : isDark
                                ? "#fbbf24"
                                : "#b45309"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-5 flex flex-1 flex-col items-center justify-center rounded-md border border-dashed border-[#cbc7bc] bg-[#faf9f6] p-8 text-center">
              <p className="text-[14px] font-medium text-[#141413]">No reviews saved yet</p>
              <p className="mt-1 max-w-sm text-[12px] text-[#62605a]">
                Upload a PDF or Word resume, or inspect a sample report first.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <Button asChild size="sm" className="brand-button rounded-md px-4 text-xs font-medium">
                  <Link to="/resumes/upload">Analyze a resume</Link>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={runSample}
                  className="rounded-md border-[#d8d4ca] bg-white px-4 text-xs font-medium text-[#141413] hover:bg-[#f1efe9]"
                >
                  Load sample report
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Table Rows */}
      {workspace.analyses.length > 0 ? (
        <div className="paper-card overflow-hidden rounded-lg">
          <div className="flex items-center justify-between border-b border-[#e4e1d9] px-5 py-3.5">
            <h2 className="text-[13px] font-semibold text-[#141413]">Recent checks</h2>
            <Link
              to="/history"
              className="text-[12px] font-medium text-[#0f6e56] hover:underline"
            >
              View all ({workspace.analyses.length})
            </Link>
          </div>
          <div className="divide-y divide-[#ece9e1]">
            {workspace.analyses.slice(0, 6).map((analysis) => (
              <Link
                key={analysis.id}
                to="/analysis/$id"
                params={{ id: analysis.id }}
                className="group flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-[#faf9f6]"
              >
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-medium text-[#141413]">
                    {analysis.jobTitle || analysis.filename}
                  </p>
                  <p className="mt-0.5 truncate text-[12px] text-[#62605a]">
                    {analysis.company ? `${analysis.company} · ` : ""}
                    {new Date(analysis.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span
                    className={cn(
                      "rounded px-2 py-0.5 font-mono text-[12px] font-semibold tabular-nums",
                      scorePill(analysis.scores.ats),
                    )}
                  >
                    {analysis.scores.ats}
                  </span>
                  <ChevronRight className="size-4 text-[#8c897f] transition-transform group-hover:translate-x-0.5 group-hover:text-[#141413]" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
