import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, Check, ChevronDown, ChevronUp, Copy, Mail, Printer } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { ScoreRing } from "@/components/score-ring";
import { Button } from "@/components/ui/button";
import type { AnalysisResult } from "@/lib/analysis-types";
import { useGuestWorkspace } from "@/lib/guest-context";
import { buildOutreachDraft, computeResumeHealthStats } from "@/lib/resume-insights";
import { findGuestAnalysis, findGuestResume } from "@/lib/guest-store";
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
    ],
  }),
  component: AnalysisPage,
});

function barColor(value: number) {
  if (value >= 75) return "bg-[#0f6e56]";
  if (value >= 50) return "bg-[#4a4843]";
  return "bg-[#b45309]";
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function highlightResumeText(text: string, matchedSkills: string[]): ReactNode[] {
  const unique = [...new Set(matchedSkills.map((s) => s.trim()).filter((s) => s.length >= 2))]
    .sort((a, b) => b.length - a.length)
    .slice(0, 40);
  if (!unique.length) return [text];
  const pattern = new RegExp(`(\\b(?:${unique.map(escapeRegExp).join("|")})\\b)`, "gi");
  return text.split(pattern).map((part, idx) =>
    idx % 2 === 1 ? (
      <mark key={idx} className="rounded bg-[#e5f3ee] px-1 py-0.5 font-medium text-[#0b5643]">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

function AnalysisPage() {
  const { id } = Route.useParams();
  const { workspace, ready } = useGuestWorkspace();
  const [showResumeText, setShowResumeText] = useState(false);
  const [showDraft, setShowDraft] = useState(false);
  const [checkedKeys, setCheckedKeys] = useState<string[]>([]);

  const analysis = findGuestAnalysis(workspace, id);
  const linkedResume = analysis ? findGuestResume(workspace, analysis.resumeId) : null;

  useEffect(() => {
    if (!analysis) return;
    try {
      const raw = window.localStorage.getItem(`resumeai.checklist.v1.${analysis.id}`);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      setCheckedKeys(Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : []);
    } catch {
      setCheckedKeys([]);
    }
  }, [analysis?.id]);

  const healthStats = useMemo(() => {
    if (!linkedResume) return null;
    return computeResumeHealthStats(linkedResume.text, linkedResume.parsed);
  }, [linkedResume]);

  const outreachDraft = useMemo(() => {
    if (!analysis) return "";
    return buildOutreachDraft(analysis, linkedResume);
  }, [analysis, linkedResume]);

  const checklistItems = useMemo(() => {
    if (!analysis) return [];
    const recs = analysis.result.recommendations.slice(0, 5).map((text, idx) => ({
      key: `rec-${idx}`,
      label: text,
      kind: "Edit" as const,
    }));
    const gaps = analysis.result.skillGap.slice(0, 4).map((gap) => ({
      key: `gap-${gap.skill}`,
      label: `Highlight verified experience with ${gap.skill}`,
      kind: "Skill" as const,
    }));
    return [...recs, ...gaps];
  }, [analysis]);

  function toggleChecklist(key: string) {
    if (!analysis) return;
    setCheckedKeys((prev) => {
      const next = prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key];
      try {
        window.localStorage.setItem(`resumeai.checklist.v1.${analysis.id}`, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  // Compare with the immediately previous analysis in local history
  const previousAnalysis = useMemo(() => {
    if (!analysis) return null;
    const index = workspace.analyses.findIndex((item) => item.id === analysis.id);
    if (index < 0 || index + 1 >= workspace.analyses.length) return null;
    return workspace.analyses[index + 1] ?? null;
  }, [analysis, workspace.analyses]);

  const highlightedText = useMemo(() => {
    if (!showResumeText || !linkedResume || !analysis) return null;
    return highlightResumeText(
      linkedResume.text,
      analysis.result.matchedSkills.map((s) => s.name),
    );
  }, [showResumeText, linkedResume, analysis]);

  if (!ready) return null;

  if (!analysis) {
    return (
      <div className="paper-card mx-auto max-w-md rounded-lg p-10 text-center">
        <p className="text-[14px] font-medium text-[#141413]">Report not found</p>
        <p className="mt-1.5 text-[12px] text-[#62605a]">
          This report is not saved in this browser.
        </p>
        <Button asChild className="brand-button mt-5 rounded-md px-5 text-xs font-medium">
          <Link to="/resumes/upload">Analyze a resume</Link>
        </Button>
      </div>
    );
  }

  const result: AnalysisResult = analysis.result;
  const delta = previousAnalysis ? analysis.scores.ats - previousAnalysis.scores.ats : null;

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

  async function copySummary() {
    const lines = [
      `ResumeAI Report — ${analysis?.jobTitle || analysis?.filename}`,
      analysis?.company ? `Company: ${analysis.company}` : "",
      `ATS Score: ${analysis?.scores.ats}/100`,
      "",
      "Category Scores:",
      ...bars.map((b) => `- ${b.label}: ${Math.round(b.value)}%`),
      "",
      result.skillGap.length
        ? `Priority Gaps: ${result.skillGap.slice(0, 8).map((g) => g.skill).join(", ")}`
        : "Priority Gaps: None",
      "",
      result.recommendations.length
        ? `Top Recommendations:\n${result.recommendations.map((r) => `- ${r}`).join("\n")}`
        : "",
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      toast.success("Report summary copied to clipboard.");
    } catch {
      toast.error("Could not copy summary in this browser.");
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e4e1d9] pb-6">
        <div>
          <Link
            to="/history"
            className="no-print inline-flex items-center gap-1.5 text-[12px] font-medium text-[#62605a] transition-colors hover:text-[#141413]"
          >
            <ArrowLeft className="size-3.5" /> Back to history
          </Link>
          <h1 className="font-display mt-2 text-[2.2rem] leading-none text-[#141413] sm:text-[2.6rem]">
            {analysis.jobTitle || "Resume review report"}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-[12px] text-[#62605a]">
            <span>
              {analysis.company ? `${analysis.company} · ` : ""}
              {analysis.filename} · {new Date(analysis.createdAt).toLocaleString()}
            </span>
            {delta !== null ? (
              <span
                className={cn(
                  "rounded px-2 py-0.5 text-[11px] font-semibold",
                  delta > 0
                    ? "bg-[#e7f3ef] text-[#0b5643]"
                    : delta < 0
                      ? "bg-[#fdecec] text-[#991b1b]"
                      : "bg-[#eceae3] text-[#5c5a54]",
                )}
              >
                {delta > 0 ? `+${delta}` : delta === 0 ? "0" : delta} vs previous check
              </span>
            ) : null}
          </div>
        </div>
        <div className="no-print flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={copySummary}
            className="h-9 gap-1.5 rounded-md border-[#d8d4ca] bg-white px-3.5 text-[12.5px] font-medium text-[#141413] hover:bg-[#f1efe9]"
          >
            <Copy className="size-3.5" />
            Copy summary
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="h-9 gap-1.5 rounded-md border-[#d8d4ca] bg-white px-3.5 text-[12.5px] font-medium text-[#141413] hover:bg-[#f1efe9]"
          >
            <Printer className="size-3.5" />
            Print / PDF
          </Button>
          <Button
            asChild
            size="sm"
            className="brand-button h-9 rounded-md border-0 px-4 text-[12.5px] font-medium"
          >
            <Link to="/chat">Ask assistant</Link>
          </Button>
        </div>
      </div>

      {/* Main Score Sheet */}
      <section className="paper-sheet rounded-lg p-6 sm:p-8">
        <div className="flex flex-col items-center gap-8 md:flex-row md:items-center">
          <div className="flex flex-col items-center md:pr-4">
            <ScoreRing score={analysis.scores.ats} size={180} />
            <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-[#7a7770]">
              ATS fit estimate
            </p>
          </div>
          <div className="w-full flex-1 space-y-3 border-t border-[#ece9e1] pt-6 md:border-l md:border-t-0 md:pl-8 md:pt-0">
            {bars.map((bar) => {
              const rounded = Math.round(bar.value);
              return (
                <div key={bar.label}>
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span className="font-medium text-[#373632]">{bar.label}</span>
                    <span className="font-mono font-semibold text-[#141413] tabular-nums">
                      {rounded}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-[6px] w-full overflow-hidden rounded-sm bg-[#ece9e1]">
                    <div
                      className={cn("h-full transition-all duration-500", barColor(rounded))}
                      style={{ width: `${Math.max(0, Math.min(100, rounded))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Role Profile Match */}
      {result.occupationMatch ? (
        <section className="paper-card flex flex-col justify-between gap-4 rounded-lg p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#62605a]">
              Occupation profile · ESCO {result.occupationMatch.taxonomyVersion}
            </p>
            <p className="mt-1 text-[15px] font-semibold text-[#141413]">
              {result.occupationMatch.name}{" "}
              <span className="font-normal text-[#62605a]">
                ({result.occupationMatch.titleSimilarity}% title similarity)
              </span>
            </p>
          </div>
          <div className="min-w-[190px]">
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-[#62605a]">Essential skills</span>
              <span className="font-mono font-semibold text-[#141413] tabular-nums">
                {result.occupationMatch.essentialSkillsMatched}/
                {result.occupationMatch.essentialSkillsTotal}
              </span>
            </div>
            <div className="mt-1.5 h-[6px] overflow-hidden rounded-sm bg-[#ece9e1]">
              <div
                className={cn("h-full", barColor(skillRatio))}
                style={{ width: `${skillRatio}%` }}
              />
            </div>
          </div>
        </section>
      ) : null}

      {/* Strengths & Focus Areas */}
      <div className="grid gap-5 md:grid-cols-2">
        <ListCard title="Strengths" items={result.strengths} markerColor="bg-[#0f6e56]" />
        <ListCard title="Focus areas" items={result.weaknesses} markerColor="bg-[#b45309]" />
      </div>

      {/* Skills Alignment */}
      <section className="paper-card rounded-lg p-6">
        <h2 className="text-[14px] font-semibold text-[#141413]">Skill alignment</h2>
        <div className="mt-5 grid gap-8 md:grid-cols-2">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#0f6e56]">
              Matched ({result.matchedSkills.length})
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {result.matchedSkills.map((skill) => (
                <span
                  key={skill.name}
                  className="rounded border border-[#cfe5dd] bg-[#eef7f4] px-2.5 py-1 text-[12px] font-medium text-[#0b5643]"
                >
                  {skill.name}
                </span>
              ))}
              {result.matchedSkills.length === 0 ? (
                <p className="text-[12px] text-[#62605a]">None detected.</p>
              ) : null}
            </div>
          </div>

          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#92400e]">
              Priority gaps ({result.skillGap.length})
            </p>
            <ul className="mt-3 divide-y divide-[#efede7]">
              {result.skillGap.map((gap) => (
                <li key={gap.skill} className="py-2.5 first:pt-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13px] font-semibold text-[#141413]">{gap.skill}</span>
                    <span
                      className={cn(
                        "rounded px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase",
                        gap.priority === "High"
                          ? "bg-[#fdecec] text-[#991b1b]"
                          : gap.priority === "Medium"
                            ? "bg-[#fef3e2] text-[#92400e]"
                            : "bg-[#eceae3] text-[#5c5a54]",
                      )}
                    >
                      {gap.priority}
                    </span>
                    <span className="text-[11px] text-[#7a7770]">
                      {gap.source === "job-description" ? "job description" : "role profile"}
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] leading-relaxed text-[#5c5a54]">{gap.why}</p>
                </li>
              ))}
              {result.skillGap.length === 0 ? (
                <p className="text-[12px] text-[#62605a]">No priority gaps found.</p>
              ) : null}
            </ul>
          </div>
        </div>
      </section>

      {/* Weak Bullet Rewrites */}
      {result.weakStatements.length > 0 ? (
        <section className="paper-card rounded-lg p-6">
          <h2 className="text-[14px] font-semibold text-[#141413]">
            Bullet rewrite suggestions ({result.weakStatements.length})
          </h2>
          <p className="mt-1 text-[12px] text-[#62605a]">
            Swap passive phrasing for strong action verbs and verifiable numbers.
          </p>
          <div className="mt-4 divide-y divide-[#ece9e1]">
            {result.weakStatements.map((item, index) => (
              <div key={index} className="grid gap-3 py-3.5 first:pt-0 last:pb-0 md:grid-cols-2">
                <div className="rounded-md border border-[#f0dfc2] bg-[#fdf8ef] p-3">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#92400e]">
                    Before
                  </p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[#4b4943]">
                    {item.original}
                  </p>
                </div>
                <div className="rounded-md border border-[#cfe5dd] bg-[#f2f9f6] p-3">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#0f6e56]">
                    Suggested direction
                  </p>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[#141413]">
                    {item.suggestion}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Expandable Highlighted Resume Preview */}
      {linkedResume ? (
        <section className="no-print paper-card overflow-hidden rounded-lg">
          <button
            type="button"
            onClick={() => setShowResumeText((prev) => !prev)}
            className="flex w-full items-center justify-between px-6 py-4 text-left transition-colors hover:bg-[#faf9f6]"
          >
            <div>
              <h2 className="text-[14px] font-semibold text-[#141413]">
                Highlighted extracted resume text
              </h2>
              <p className="mt-0.5 text-[12px] text-[#62605a]">
                Inspect the exact text ResumeAI read with matched skills highlighted in green.
              </p>
            </div>
            {showResumeText ? (
              <ChevronUp className="size-4 text-[#62605a]" />
            ) : (
              <ChevronDown className="size-4 text-[#62605a]" />
            )}
          </button>
          {showResumeText ? (
            <div className="border-t border-[#ece9e1] bg-[#fbfaf7] p-6">
              <pre className="max-h-[420px] overflow-y-auto whitespace-pre-wrap font-mono text-[12px] leading-[1.7] text-[#373632]">
                {highlightedText}
              </pre>
            </div>
          ) : null}
        </section>
      ) : null}

      {/* Resume Health Metrics + Action Checklist */}
      {healthStats ? (
        <section className="paper-card grid grid-cols-2 divide-y divide-[#ece9e1] overflow-hidden rounded-lg sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {[
            { label: "Reading time", value: `~${healthStats.readingMinutes} min`, note: `${healthStats.words} words` },
            { label: "Bullets parsed", value: String(healthStats.bulletCount), note: "Experience entries" },
            { label: "Action-verb lead", value: `${healthStats.actionVerbPct}%`, note: "Strong opening verbs" },
            { label: "Quantified bullets", value: `${healthStats.quantifiedPct}%`, note: "Contains numbers/%" },
          ].map((stat) => (
            <div key={stat.label} className="p-4 sm:p-5">
              <p className="text-[11.5px] font-medium text-[#62605a]">{stat.label}</p>
              <p className="mt-1 font-mono text-[22px] font-semibold tabular-nums text-[#141413]">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[11px] text-[#7a7770]">{stat.note}</p>
            </div>
          ))}
        </section>
      ) : null}

      {checklistItems.length > 0 ? (
        <section className="no-print paper-card rounded-lg p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[14px] font-semibold text-[#141413]">Fix checklist</h2>
              <p className="mt-0.5 text-[12px] text-[#62605a]">
                Check off improvements as you edit — saved automatically in this browser.
              </p>
            </div>
            <span className="rounded bg-[#eef7f4] px-2.5 py-1 font-mono text-[11.5px] font-semibold text-[#0b5643] tabular-nums">
              {checklistItems.filter((i) => checkedKeys.includes(i.key)).length}/{checklistItems.length} done
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#eceae3]">
            <div
              className="h-full bg-[#0f6e56] transition-all duration-300"
              style={{
                width: `${Math.round(
                  (checklistItems.filter((i) => checkedKeys.includes(i.key)).length /
                    checklistItems.length) *
                    100,
                )}%`,
              }}
            />
          </div>
          <ul className="mt-4 divide-y divide-[#ece9e1]">
            {checklistItems.map((item) => {
              const done = checkedKeys.includes(item.key);
              return (
                <li key={item.key} className="py-2.5">
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={() => toggleChecklist(item.key)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#0f6e56]"
                    />
                    <span
                      className={cn(
                        "flex-1 text-[13px] leading-relaxed",
                        done ? "text-[#7a7770] line-through" : "text-[#373632]",
                      )}
                    >
                      {item.label}
                    </span>
                    <span className="shrink-0 rounded border border-[#e0ddd4] bg-[#faf9f6] px-1.5 py-0.5 font-mono text-[10px] text-[#62605a]">
                      {item.kind}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {/* Outreach / Cover Note Draft */}
      <section className="no-print paper-card overflow-hidden rounded-lg">
        <button
          type="button"
          onClick={() => setShowDraft((prev) => !prev)}
          className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-[#faf9f6]"
        >
          <div className="flex items-center gap-2.5">
            <Mail className="size-4 text-[#0f6e56]" />
            <div>
              <h2 className="text-[14px] font-semibold text-[#141413]">
                Outreach &amp; cover note draft
              </h2>
              <p className="mt-0.5 text-[12px] text-[#62605a]">
                Grounded strictly in your extracted skills and experience — ready to personalize.
              </p>
            </div>
          </div>
          {showDraft ? (
            <ChevronUp className="size-4 text-[#62605a]" />
          ) : (
            <ChevronDown className="size-4 text-[#62605a]" />
          )}
        </button>
        {showDraft ? (
          <div className="border-t border-[#ece9e1] bg-[#fbfaf7] p-6">
            <pre className="whitespace-pre-wrap font-sans text-[13.5px] leading-relaxed text-[#2d2c28]">
              {outreachDraft}
            </pre>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(outreachDraft);
                  toast.success("Draft copied to clipboard.");
                } catch {
                  toast.error("Could not copy draft.");
                }
              }}
              className="mt-4 gap-1.5 rounded-md border-[#d8d4ca] bg-white text-xs text-[#141413]"
            >
              <Check className="size-3.5 text-[#0f6e56]" />
              Copy draft
            </Button>
          </div>
        ) : null}
      </section>

      {/* Recommendations & Keywords */}
      <div className="grid gap-5 md:grid-cols-2">
        <ListCard
          title="Recommended edits"
          items={result.recommendations}
          markerColor="bg-[#141413]"
        />
        <div className="paper-card rounded-lg p-6">
          <h2 className="text-[14px] font-semibold text-[#141413]">Keywords to consider</h2>
          {result.keywords.recommended.length === 0 ? (
            <p className="mt-3 text-[12px] text-[#62605a]">No extra keywords suggested.</p>
          ) : (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {result.keywords.recommended.map((keyword) => (
                <span
                  key={keyword}
                  className="rounded border border-[#e0ddd4] bg-[#faf9f6] px-2.5 py-1 text-[12px] font-medium text-[#373632]"
                >
                  {keyword}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <p className="text-[12px] text-[#7a7770]">
        Scores are estimates based on extracted text and a local occupation taxonomy; they do not
        guarantee an employer’s screening outcome.
      </p>
    </div>
  );
}

function ListCard({
  title,
  items,
  markerColor,
}: {
  title: string;
  items: string[];
  markerColor: string;
}) {
  return (
    <div className="paper-card rounded-lg p-6">
      <h2 className="text-[14px] font-semibold text-[#141413]">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-3 text-[12px] text-[#62605a]">Nothing to show.</p>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {items.map((item, index) => (
            <li
              key={`${index}-${item}`}
              className="flex gap-2.5 text-[13.5px] leading-relaxed text-[#4b4943]"
            >
              <span className={cn("mt-2 size-1.5 shrink-0 rounded-full", markerColor)} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
