import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardPaste,
  FileUp,
  Loader2,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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

const ROLE_PRESETS = [
  {
    label: "Software Engineer",
    title: "Full-Stack Software Engineer",
    company: "Acme Cloud",
    description: SAMPLE_JOB_DESCRIPTION,
  },
  {
    label: "Data Analyst",
    title: "Data Analyst",
    company: "Northstar Analytics",
    description: `We are looking for a Data Analyst to turn business data into actionable insights.

Requirements:
- Strong proficiency in SQL, Python, and Excel for querying and data cleaning.
- Experience building interactive dashboards using Tableau or Power BI.
- Solid foundation in statistics, A/B testing, and data visualization.
- Ability to communicate findings clearly to product and leadership teams.`,
  },
  {
    label: "Product Manager",
    title: "Product Manager",
    company: "Pulse Labs",
    description: `We are hiring a Product Manager to lead our core customer experience roadmap.

Requirements:
- 2+ years defining product strategy, PRDs, and prioritization frameworks.
- Experience collaborating with engineering, design, and analytics teams.
- Familiarity with SQL, user research, A/B experimentation, and funnel metrics.
- Strong stakeholder communication and agile delivery experience.`,
  },
] as const;

export const Route = createFileRoute("/resumes/upload")({
  head: () => ({
    meta: [
      { title: "Resume Analyzer — ResumeAI" },
      {
        name: "description",
        content:
          "Check a PDF or DOCX resume locally in your browser without creating an account.",
      },
    ],
  }),
  component: UploadPage,
});

const MAX_BYTES = 10 * 1024 * 1024;
const MAX_TEXT_CHARS = 50_000;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function UploadPage() {
  const navigate = useNavigate();
  const { saveAnalysis } = useGuestWorkspace();
  const inputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"file" | "paste">("file");
  const [file, setFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState("");
  const [dragging, setDragging] = useState(false);
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [step, setStep] = useState<string | null>(null);

  function pick(candidate: File | undefined) {
    if (!candidate) return;
    if (!/\.(pdf|docx)$/i.test(candidate.name)) {
      toast.error("Choose a PDF or DOCX resume.");
      return;
    }
    if (candidate.size > MAX_BYTES) {
      toast.error("The file must be 10 MB or smaller.");
      return;
    }
    setFile(candidate);
  }

  async function runSampleDemo() {
    if (step) return;
    setStep("Preparing sample report…");
    try {
      const { resume, analysis } = await analyzeGuestResumeClient({
        filename: SAMPLE_RESUME_FILENAME,
        resumeText: SAMPLE_RESUME_TEXT,
        jobTitle: SAMPLE_JOB_TITLE,
        company: SAMPLE_COMPANY,
        jobDescription: SAMPLE_JOB_DESCRIPTION,
      });
      const saved = saveAnalysis(resume, analysis);
      if (saved) toast.success("Sample report generated locally.");
      navigate({ to: "/analysis/$id", params: { id: analysis.id } });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not run sample analysis.");
    } finally {
      setStep(null);
    }
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      let text = "";
      let filename = "Pasted_Resume.txt";

      if (mode === "file") {
        if (!file) {
          toast.error("Choose a resume file first, or switch to Paste text.");
          return;
        }
        filename = file.name;
        setStep("Extracting text in browser…");
        const { extractDocumentText } = await import("@/lib/resume-parser");
        const fileType = file.name.toLowerCase().endsWith(".pdf") ? "pdf" : "docx";
        text = await extractDocumentText(await file.arrayBuffer(), fileType);
      } else {
        text = pastedText.trim();
        if (text.replace(/\s/g, "").length < 80) {
          toast.error("Paste at least 80 characters of resume text.");
          return;
        }
        filename = jobTitle.trim() ? `${jobTitle.trim().replace(/\s+/g, "_")}_draft.txt` : "Pasted_Resume.txt";
      }

      if (text.replace(/\s/g, "").length < 80) {
        throw new Error(
          "We couldn't extract enough readable text. Try a text-based PDF, DOCX, or paste the text directly.",
        );
      }
      if (text.length > MAX_TEXT_CHARS) {
        throw new Error(
          "This document contains too much text to analyze. Please shorten it and try again.",
        );
      }

      setStep("Scoring skills and role fit…");
      const { resume, analysis } = await analyzeGuestResumeClient({
        filename,
        resumeText: text,
        jobTitle: jobTitle.trim(),
        company: company.trim(),
        jobDescription: jobDescription.trim(),
      });
      const saved = saveAnalysis(resume, analysis);
      if (saved) toast.success("Analysis complete.");
      else toast.info("Report ready, though browser storage was unavailable.");
      navigate({ to: "/analysis/$id", params: { id: analysis.id } });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Analysis failed. Please try another file.",
      );
    } finally {
      setStep(null);
    }
  }

  const isPdf = file?.name.toLowerCase().endsWith(".pdf");

  return (
    <div className="space-y-7">
      {/* Editorial Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e4e1d9] pb-6">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#62605a]">
            New check
          </p>
          <h1 className="font-display mt-1.5 text-[2.25rem] leading-none text-[#141413] sm:text-[2.6rem]">
            Resume analyzer
          </h1>
          <p className="mt-2 max-w-xl text-[14px] text-[#5c5a54]">
            Upload a PDF/DOCX resume or paste text directly for quick iteration against a target
            job description.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={runSampleDemo}
          disabled={Boolean(step)}
          className="h-9 rounded-md border-[#d8d4ca] bg-white px-4 text-[13px] font-medium text-[#141413] hover:bg-[#f1efe9]"
        >
          Load sample report
        </Button>
      </div>

      {/* Form */}
      <form onSubmit={onSubmit} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Resume Input Card (File / Paste tabs) */}
          <div className="paper-card flex flex-col rounded-lg p-5 sm:p-6 lg:col-span-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-[14px] font-semibold text-[#141413]">1. Resume</h2>
              <div className="inline-flex rounded-md border border-[#e0ddd4] bg-[#f3f1eb] p-0.5 text-[11px] font-medium">
                <button
                  type="button"
                  onClick={() => setMode("file")}
                  className={cn(
                    "inline-flex items-center gap-1 rounded px-2.5 py-1 transition-colors",
                    mode === "file"
                      ? "bg-white text-[#141413] shadow-[0_1px_2px_rgba(20,20,19,0.06)]"
                      : "text-[#62605a] hover:text-[#141413]",
                  )}
                >
                  <FileUp className="size-3" />
                  File
                </button>
                <button
                  type="button"
                  onClick={() => setMode("paste")}
                  className={cn(
                    "inline-flex items-center gap-1 rounded px-2.5 py-1 transition-colors",
                    mode === "paste"
                      ? "bg-white text-[#141413] shadow-[0_1px_2px_rgba(20,20,19,0.06)]"
                      : "text-[#62605a] hover:text-[#141413]",
                  )}
                >
                  <ClipboardPaste className="size-3" />
                  Paste text
                </button>
              </div>
            </div>

            {mode === "file" ? (
              <div
                role="button"
                tabIndex={0}
                aria-label="Choose a PDF or DOCX resume"
                onClick={() => inputRef.current?.click()}
                onKeyDown={(event) =>
                  (event.key === "Enter" || event.key === " ") && inputRef.current?.click()
                }
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setDragging(false);
                  pick(event.dataTransfer.files?.[0]);
                }}
                className={cn(
                  "flex min-h-[256px] flex-1 cursor-pointer flex-col items-center justify-center rounded-md border border-dashed p-6 text-center transition-colors",
                  dragging
                    ? "border-[#0f6e56] bg-[#eef7f4]"
                    : file
                      ? "border-[#0f6e56]/50 bg-[#f4faf8]"
                      : "border-[#cbc7bc] bg-[#faf9f6] hover:border-[#8c897f] hover:bg-[#f4f2ec]",
                )}
              >
                {file ? (
                  <div className="flex w-full flex-col items-center gap-3">
                    <CheckCircle2 className="size-8 text-[#0f6e56]" />
                    <div className="max-w-full space-y-1">
                      <p className="break-all text-[14px] font-semibold text-[#141413]">
                        {file.name}
                      </p>
                      <p className="font-mono text-[11px] text-[#62605a]">
                        {isPdf ? "PDF" : "DOCX"} · {formatBytes(file.size)}
                      </p>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-8 rounded-md border-[#d8d4ca] bg-white text-xs text-[#141413]"
                        onClick={(event) => {
                          event.stopPropagation();
                          inputRef.current?.click();
                        }}
                      >
                        Replace
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="h-8 rounded-md text-xs text-[#62605a] hover:text-[#b42318]"
                        onClick={(event) => {
                          event.stopPropagation();
                          setFile(null);
                        }}
                      >
                        <Trash2 className="size-3.5" />
                        Remove
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex size-11 items-center justify-center rounded-md border border-[#e0ddd4] bg-white text-[#141413]">
                      <FileUp className="size-5" />
                    </div>
                    <p className="mt-4 text-[14px] font-medium text-[#141413]">
                      Drop your resume here
                    </p>
                    <p className="mt-1 text-[12px] text-[#62605a]">
                      or{" "}
                      <span className="font-medium text-[#0f6e56] underline underline-offset-2">
                        choose a file
                      </span>
                    </p>
                    <p className="mt-4 font-mono text-[11px] text-[#7a7770]">
                      PDF or DOCX · up to 10 MB
                    </p>
                  </>
                )}
                <input
                  ref={inputRef}
                  type="file"
                  accept=".pdf,.docx"
                  className="hidden"
                  onChange={(event) => pick(event.target.files?.[0])}
                />
              </div>
            ) : (
              <div className="flex flex-1 flex-col space-y-1.5">
                <Textarea
                  value={pastedText}
                  onChange={(event) => setPastedText(event.target.value)}
                  placeholder="Paste your resume text here to test edits quickly without re-exporting a PDF…"
                  aria-label="Paste resume text"
                  className="min-h-[234px] flex-1 resize-none rounded-md border-[#dad6cc] bg-[#fbfaf7] font-mono text-[12px] leading-relaxed text-[#141413] placeholder:font-sans placeholder:text-[#8c897f] focus-visible:border-[#0f6e56]"
                />
                <div className="flex items-center justify-between font-mono text-[11px] text-[#7a7770]">
                  <span>Min 80 chars</span>
                  <span className="tabular-nums">{pastedText.length.toLocaleString()} chars</span>
                </div>
              </div>
            )}
          </div>

          {/* Target Role */}
          <div className="paper-card flex flex-col rounded-lg p-5 sm:p-6 lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[14px] font-semibold text-[#141413]">2. Target job details</h2>
              <div className="flex flex-wrap items-center gap-1.5">
                {ROLE_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setJobTitle(preset.title);
                      setCompany(preset.company);
                      setJobDescription(preset.description);
                    }}
                    className="rounded border border-[#dedad0] bg-[#faf9f6] px-2 py-0.5 text-[10.5px] font-medium text-[#5c5a54] transition-colors hover:border-[#0f6e56] hover:text-[#141413]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="jobTitle" className="text-[12px] font-medium text-[#373632]">
                    Job title
                  </Label>
                  <Input
                    id="jobTitle"
                    value={jobTitle}
                    onChange={(event) => setJobTitle(event.target.value)}
                    placeholder="e.g. Data Scientist"
                    className="h-10 rounded-md border-[#dad6cc] bg-[#fbfaf7] text-[#141413] placeholder:text-[#8c897f] focus-visible:border-[#0f6e56]"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="company" className="text-[12px] font-medium text-[#373632]">
                    Company
                  </Label>
                  <Input
                    id="company"
                    value={company}
                    onChange={(event) => setCompany(event.target.value)}
                    placeholder="e.g. Stripe"
                    className="h-10 rounded-md border-[#dad6cc] bg-[#fbfaf7] text-[#141413] placeholder:text-[#8c897f] focus-visible:border-[#0f6e56]"
                  />
                </div>
              </div>

              <div className="flex flex-1 flex-col space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="jobDescription"
                    className="text-[12px] font-medium text-[#373632]"
                  >
                    Job description
                  </Label>
                  <span className="font-mono text-[11px] tabular-nums text-[#7a7770]">
                    {jobDescription.length.toLocaleString()} chars
                  </span>
                </div>
                <Textarea
                  id="jobDescription"
                  rows={8}
                  value={jobDescription}
                  onChange={(event) => setJobDescription(event.target.value)}
                  placeholder="Paste the job posting to check keyword overlap and missing role skills…"
                  className="min-h-[168px] flex-1 resize-none rounded-md border-[#dad6cc] bg-[#fbfaf7] leading-relaxed text-[#141413] placeholder:text-[#8c897f] focus-visible:border-[#0f6e56]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer action bar */}
        <div className="flex flex-col items-start justify-between gap-4 border-t border-[#e4e1d9] pt-5 sm:flex-row sm:items-center">
          <p className="flex items-center gap-2 text-[12px] text-[#62605a]">
            <ShieldCheck className="size-4 text-[#0f6e56]" />
            Parsed locally with PDF.js &amp; JSZip. Nothing is uploaded.
          </p>
          <Button
            type="submit"
            size="lg"
            disabled={Boolean(step)}
            className="brand-button h-11 w-full gap-2 rounded-md border-0 px-7 text-[14px] font-medium sm:w-auto"
          >
            {step ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                {step}
              </>
            ) : (
              <>
                Run review
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
