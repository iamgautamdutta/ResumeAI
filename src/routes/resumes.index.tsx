import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, FileText } from "lucide-react";

import { Button } from "@/components/ui/button";
import { scoreBand } from "@/lib/analysis-types";
import { useGuestWorkspace } from "@/lib/guest-context";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/resumes/")({
  head: () => ({
    meta: [
      { title: "Resumes — ResumeAI" },
      { name: "description", content: "Review resume text that you chose to save in this browser." },
    ],
  }),
  component: ResumesPage,
});

function pillStyle(score: number) {
  const { tone } = scoreBand(score);
  if (tone === "excellent" || tone === "good") return "bg-[#e7f3ef] text-[#0b5643]";
  if (tone === "warn") return "bg-[#fef3e2] text-[#92400e]";
  return "bg-[#fdecec] text-[#991b1b]";
}

function ResumesPage() {
  const { workspace, ready } = useGuestWorkspace();
  if (!ready) return null;

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e4e1d9] pb-6">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#62605a]">
            Library
          </p>
          <h1 className="font-display mt-1.5 text-[2.25rem] leading-none text-[#141413] sm:text-[2.6rem]">
            Saved resumes
          </h1>
          <p className="mt-2 text-[14px] text-[#5c5a54]">
            Extracted text kept locally on this browser. Original files are never stored.
          </p>
        </div>
        <Button asChild size="sm" className="brand-button h-9 rounded-md px-4 text-[13px] font-medium">
          <Link to="/resumes/upload">New check</Link>
        </Button>
      </div>

      {workspace.resumes.length === 0 ? (
        <div className="paper-card rounded-lg p-12 text-center">
          <FileText className="mx-auto size-7 text-[#8c897f]" />
          <p className="mt-3 text-[14px] font-medium text-[#141413]">No resumes saved yet</p>
          <p className="mx-auto mt-1 max-w-sm text-[12.5px] text-[#62605a]">
            Upload a PDF or Word document to extract skills and save its profile locally.
          </p>
          <Button asChild size="sm" className="brand-button mt-5 rounded-md px-5 text-xs font-medium">
            <Link to="/resumes/upload">Choose a resume</Link>
          </Button>
        </div>
      ) : (
        <div className="paper-card overflow-hidden rounded-lg">
          <div className="divide-y divide-[#ece9e1]">
            {workspace.resumes.map((resume) => {
              const latest = workspace.analyses.find((analysis) => analysis.resumeId === resume.id);
              const skillsCount = resume.parsed.skills.length;
              return (
                <div
                  key={resume.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <FileText className="size-4 shrink-0 text-[#0f6e56]" />
                    <div className="min-w-0">
                      <p className="break-all text-[14px] font-medium text-[#141413]">
                        {resume.filename}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-[#7a7770]">
                        {new Date(resume.createdAt).toLocaleString()} · {skillsCount}{" "}
                        {skillsCount === 1 ? "skill" : "skills"} detected
                      </p>
                    </div>
                  </div>
                  {latest ? (
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          "rounded px-2 py-0.5 font-mono text-[12px] font-semibold tabular-nums",
                          pillStyle(latest.scores.ats),
                        )}
                      >
                        {latest.scores.ats}
                      </span>
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1 rounded-md border-[#d8d4ca] bg-white text-xs font-medium text-[#141413] hover:bg-[#f1efe9]"
                      >
                        <Link to="/analysis/$id" params={{ id: latest.id }}>
                          Report <ArrowRight className="size-3" />
                        </Link>
                      </Button>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
