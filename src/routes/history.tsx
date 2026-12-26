import { Link, createFileRoute } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { scoreBand } from "@/lib/analysis-types";
import { useGuestWorkspace } from "@/lib/guest-context";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "History — ResumeAI" },
      {
        name: "description",
        content: "Review your resume analyses and ATS scores saved in this browser.",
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
  const { workspace, ready } = useGuestWorkspace();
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
            All resume checks saved locally in this browser.
          </p>
        </div>
        <Button asChild size="sm" className="brand-button h-9 rounded-md px-4 text-[13px] font-medium">
          <Link to="/resumes/upload">New check</Link>
        </Button>
      </div>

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
              return (
                <Link
                  key={analysis.id}
                  to="/analysis/$id"
                  params={{ id: analysis.id }}
                  className="group flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-[#faf9f6]"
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
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
