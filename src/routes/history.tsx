import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeftRight, ChevronRight, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { scoreBand } from "@/lib/analysis-types";
import { useGuestWorkspace } from "@/lib/guest-context";
import { compareAnalyses } from "@/lib/resume-insights";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "History — ResumeAI" },
      {
        name: "description",
        content: "Review, compare, or delete resume analyses saved in this browser.",
      },
    ],
  }),
  component: HistoryPage,
});

function pillStyle(score: number) {
  const { tone } = scoreBand(score);
  if (tone === "excellent" || tone === "good") return "bg-[#e7f3ef] text-[#0b5643]";
  if (tone === "warn") return "bg-[#fef3e2] text-[#92400e]";
  return "bg-[#fdecec] text-[#991b1b]";
}

function HistoryPage() {
  const { workspace, ready, deleteAnalysis } = useGuestWorkspace();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const comparison = useMemo(() => {
    if (selectedIds.length !== 2) return null;
    const first = workspace.analyses.find((a) => a.id === selectedIds[0]);
    const second = workspace.analyses.find((a) => a.id === selectedIds[1]);
    if (!first || !second) return null;
    const [older, newer] =
      first.createdAt <= second.createdAt ? [first, second] : [second, first];
    return { older, newer, diff: compareAnalyses(older, newer) };
  }, [selectedIds, workspace.analyses]);

  function toggleCompare(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 2) return [...prev.slice(-1), id];
      return [...prev, id];
    });
  }

  function removeOne(id: string, title: string) {
    if (deleteAnalysis(id)) {
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      toast.success(`Deleted "${title}".`);
    } else {
      toast.error("Could not delete this report.");
    }
  }

  if (!ready) return null;

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e4e1d9] pb-6">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#62605a]">
            Archive
          </p>
          <h1 className="font-display mt-1.5 text-[2.25rem] leading-none text-[#141413] sm:text-[2.6rem]">
            History
          </h1>
          <p className="mt-2 text-[14px] text-[#5c5a54]">
            All resume checks saved locally. Select any two reports to compare progress side by side.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {selectedIds.length > 0 ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSelectedIds([])}
              className="h-9 gap-1 rounded-md border-[#d8d4ca] bg-white px-3 text-xs text-[#4b4943]"
            >
              <X className="size-3.5" />
              Clear compare ({selectedIds.length}/2)
            </Button>
          ) : null}
          <Button asChild size="sm" className="brand-button h-9 rounded-md px-4 text-[13px] font-medium">
            <Link to="/resumes/upload">New check</Link>
          </Button>
        </div>
      </div>

      {/* Side-by-side comparison panel */}
      {comparison ? (
        <section className="paper-card overflow-hidden rounded-lg">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e4e1d9] bg-[#faf9f6] px-5 py-3.5">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-[#141413]">
              <ArrowLeftRight className="size-4 text-[#0f6e56]" />
              Side-by-side comparison
            </div>
            <span
              className={cn(
                "rounded px-2 py-0.5 font-mono text-[11.5px] font-semibold tabular-nums",
                comparison.diff.atsDelta > 0
                  ? "bg-[#e7f3ef] text-[#0b5643]"
                  : comparison.diff.atsDelta < 0
                    ? "bg-[#fdecec] text-[#991b1b]"
                    : "bg-[#efede6] text-[#4b4943]",
              )}
            >
              ATS {comparison.diff.atsDelta > 0 ? `+${comparison.diff.atsDelta}` : comparison.diff.atsDelta} pts
            </span>
          </div>
          <div className="p-5">
            <div className="mb-4 grid grid-cols-2 gap-4 text-[12px]">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#7a7770]">Earlier</p>
                <p className="mt-0.5 truncate font-semibold text-[#141413]">
                  {comparison.older.jobTitle || comparison.older.filename}
                </p>
                <p className="font-mono text-[11px] text-[#62605a]">
                  {comparison.older.scores.ats}/100
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#7a7770]">Later</p>
                <p className="mt-0.5 truncate font-semibold text-[#141413]">
                  {comparison.newer.jobTitle || comparison.newer.filename}
                </p>
                <p className="font-mono text-[11px] text-[#0f6e56]">
                  {comparison.newer.scores.ats}/100
                </p>
              </div>
            </div>
            <div className="divide-y divide-[#ece9e1] rounded-md border border-[#e4e1d9]">
              {comparison.diff.dimensions.map((dim) => (
                <div
                  key={dim.label}
                  className="grid grid-cols-4 items-center px-3.5 py-2 text-[12.5px]"
                >
                  <span className="font-medium text-[#373632]">{dim.label}</span>
                  <span className="font-mono text-[#62605a] tabular-nums">{dim.left}%</span>
                  <span className="font-mono font-semibold text-[#141413] tabular-nums">{dim.right}%</span>
                  <span
                    className={cn(
                      "text-right font-mono text-[11.5px] font-semibold tabular-nums",
                      dim.delta > 0
                        ? "text-[#0f6e56]"
                        : dim.delta < 0
                          ? "text-[#b42318]"
                          : "text-[#7a7770]",
                    )}
                  >
                    {dim.delta > 0 ? `+${dim.delta}%` : dim.delta < 0 ? `${dim.delta}%` : "0%"}
                  </span>
                </div>
              ))}
            </div>
            {(comparison.diff.gainedSkills.length > 0 || comparison.diff.droppedSkills.length > 0) ? (
              <div className="mt-4 flex flex-wrap gap-2 text-[11.5px]">
                {comparison.diff.gainedSkills.slice(0, 8).map((skill) => (
                  <span
                    key={`+${skill}`}
                    className="rounded border border-[#cfe5dd] bg-[#eef7f4] px-2 py-0.5 font-medium text-[#0b5643]"
                  >
                    + {skill}
                  </span>
                ))}
                {comparison.diff.droppedSkills.slice(0, 8).map((skill) => (
                  <span
                    key={`-${skill}`}
                    className="rounded border border-[#f0c7c3] bg-[#fdf2f1] px-2 py-0.5 font-medium text-[#991b1b]"
                  >
                    − {skill}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {workspace.analyses.length === 0 ? (
        <div className="paper-card rounded-lg p-12 text-center">
          <p className="text-[14px] font-medium text-[#141413]">No checks saved yet</p>
          <p className="mx-auto mt-1 max-w-sm text-[12.5px] text-[#62605a]">
            Run your first resume review to build a local history here.
          </p>
          <Button asChild size="sm" className="brand-button mt-5 rounded-md px-5 text-xs font-medium">
            <Link to="/resumes/upload">Analyze a resume</Link>
          </Button>
        </div>
      ) : (
        <div className="paper-card overflow-hidden rounded-lg">
          <div className="divide-y divide-[#ece9e1]">
            {workspace.analyses.map((analysis) => {
              const band = scoreBand(analysis.scores.ats);
              const checked = selectedIds.includes(analysis.id);
              return (
                <div
                  key={analysis.id}
                  className={cn(
                    "group flex items-center gap-3 px-4 py-4 transition-colors hover:bg-[#faf9f6] sm:px-5",
                    checked && "bg-[#eef7f4]",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCompare(analysis.id)}
                    aria-label={`Compare ${analysis.jobTitle || analysis.filename}`}
                    className="h-4 w-4 shrink-0 accent-[#0f6e56]"
                  />
                  <Link
                    to="/analysis/$id"
                    params={{ id: analysis.id }}
                    className="flex min-w-0 flex-1 items-center justify-between gap-4"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-semibold text-[#141413]">
                        {analysis.jobTitle || analysis.filename}
                        {analysis.company ? (
                          <span className="ml-2 font-normal text-[#62605a]">
                            · {analysis.company}
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[11px] text-[#7a7770]">
                        {analysis.filename} · {new Date(analysis.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <div className="text-right">
                        <span
                          className={cn(
                            "inline-block rounded px-2 py-0.5 font-mono text-[12px] font-semibold tabular-nums",
                            pillStyle(analysis.scores.ats),
                          )}
                        >
                          {analysis.scores.ats}
                        </span>
                        <p className="mt-0.5 text-[10px] text-[#7a7770]">{band.label}</p>
                      </div>
                      <ChevronRight className="size-4 text-[#8c897f] transition-transform group-hover:translate-x-0.5 group-hover:text-[#141413]" />
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      removeOne(analysis.id, analysis.jobTitle || analysis.filename)
                    }
                    aria-label={`Delete ${analysis.jobTitle || analysis.filename}`}
                    className="shrink-0 rounded p-1.5 text-[#7a7770] transition-colors hover:bg-[#fdf2f1] hover:text-[#b42318]"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
