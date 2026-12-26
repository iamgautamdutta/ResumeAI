import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  FileText,
  FileUp,
  Loader2,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  Wand2,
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

export const Route = createFileRoute("/resumes/upload")({
  head: () => ({
    meta: [
      { title: "Analyze a Resume — ResumeAI" },
      {
        name: "description",
        content:
          "Analyze a PDF or DOCX resume without signing in. Your file stays in your browser.",
      },
      { property: "og:title", content: "Analyze a Resume — ResumeAI" },
      {
        property: "og:description",
        content: "Get an ATS score and skill-gap report without creating an account.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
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
  const [file, setFile] = useState<File | null>(null);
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

  function runSampleDemo() {
    if (step) return;
    setStep("Generating sample ATS report…");
    try {
      const { resume, analysis } = analyzeGuestResumeClient({
        filename: SAMPLE_RESUME_FILENAME,
        resumeText: SAMPLE_RESUME_TEXT,
        jobTitle: SAMPLE_JOB_TITLE,
        company: SAMPLE_COMPANY,
        jobDescription: SAMPLE_JOB_DESCRIPTION,
      });
      const saved = saveAnalysis(resume, analysis);
      if (saved) toast.success("Sample analysis ready!");
      navigate({ to: "/analysis/$id", params: { id: analysis.id } });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not run sample analysis.");
    } finally {
      setStep(null);
    }
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      toast.error("Choose a resume file first, or try the sample resume.");
      return;
    }

    try {
      setStep("Extracting text privately in your browser…");
      const { extractDocumentText } = await import("@/lib/resume-parser");
      const fileType = file.name.toLowerCase().endsWith(".pdf") ? "pdf" : "docx";
      const text = await extractDocumentText(await file.arrayBuffer(), fileType);
      if (text.replace(/\s/g, "").length < 80) {
        throw new Error(
          "We couldn't extract enough readable text. Try a text-based PDF or DOCX.",
        );
      }
      if (text.length > MAX_TEXT_CHARS) {
        throw new Error(
          "This document contains too much text to analyze. Please shorten it and try again.",
        );
      }

      setStep("Scoring skills & ESCO role match…");
      const { resume, analysis } = analyzeGuestResumeClient({
        filename: file.name,
        resumeText: text,
        jobTitle: jobTitle.trim(),
        company: company.trim(),
        jobDescription: jobDescription.trim(),
      });
      const saved = saveAnalysis(resume, analysis);
      if (saved) toast.success("Your analysis is ready.");
      else toast.info("Your score is ready, but this browser could not save the history.");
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
    <div className="mx-auto max-w-5xl space-y-7 animate-fade-up">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-white/[0.1] bg-gradient-to-br from-primary/15 via-card/85 to-accent/12 p-6 shadow-soft backdrop-blur-xl sm:p-8">
        <div
          className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-primary/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 size-56 rounded-full bg-accent/15 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
              <ShieldCheck className="size-3.5" />
              100% Private · Processed Locally in Your Browser
            </div>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              Analyze your resume.{" "}
              <span className="text-gradient">Land more interviews.</span>
            </h1>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
              Upload a PDF or DOCX resume to get an instant occupation-aware ATS score,
              skill-gap breakdown, and practical improvement advice — no sign-up needed.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <FeaturePill icon={FileText} text="PDF & DOCX parsing" />
              <FeaturePill icon={Target} text="ESCO skill matching" />
              <FeaturePill icon={Sparkles} text="Instant ATS report" />
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-stretch gap-2.5 sm:flex-row lg:flex-col">
            <Button
              type="button"
              variant="outline"
              onClick={runSampleDemo}
              disabled={Boolean(step)}
              className="gap-2 rounded-xl border-white/15 bg-white/[0.06] px-5 py-5 text-sm font-semibold backdrop-blur hover:border-primary/50 hover:bg-primary/15"
            >
              <Wand2 className="size-4 text-primary" />
              Try sample resume
              <ArrowRight className="size-3.5 opacity-70" />
            </Button>
            <p className="text-center text-[11px] text-muted-foreground">
              One-click live demo report
            </p>
          </div>
        </div>
      </section>

      {/* Main 2-column Analyzer Form */}
      <form onSubmit={onSubmit} className="space-y-5">
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left: Dropzone */}
          <div className="glass-card flex flex-col rounded-2xl p-5 sm:p-6 lg:col-span-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="inline-flex size-7 items-center justify-center rounded-lg bg-primary/15 text-primary ring-1 ring-primary/25">
                  <FileUp className="size-4" />
                </span>
                <h2 className="text-sm font-semibold">1. Upload resume</h2>
              </div>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Required
              </span>
            </div>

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
                "group relative flex min-h-[260px] flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-all duration-200",
                dragging
                  ? "scale-[1.01] border-primary bg-primary/12 shadow-glow"
                  : file
                    ? "border-emerald-400/40 bg-emerald-500/[0.05] hover:border-emerald-400/60"
                    : "border-white/15 bg-white/[0.02] hover:border-primary/50 hover:bg-primary/[0.05]",
              )}
            >
              {file ? (
                <div className="flex w-full flex-col items-center gap-3">
                  <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-400/30">
                    <CheckCircle2 className="size-7" />
                  </div>
                  <div className="max-w-full space-y-1">
                    <p className="break-all text-sm font-semibold text-foreground">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold uppercase text-foreground/90">
                        {isPdf ? "PDF" : "DOCX"}
                      </span>{" "}
                      · {formatBytes(file.size)} · Ready to analyze
                    </p>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-8 rounded-lg border-white/15 bg-white/[0.05] text-xs"
                      onClick={(event) => {
                        event.stopPropagation();
                        inputRef.current?.click();
                      }}
                    >
                      Replace file
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="h-8 rounded-lg text-xs text-muted-foreground hover:text-destructive"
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
                  <div className="animate-soft-float flex size-14 items-center justify-center rounded-2xl gradient-brand text-white shadow-glow ring-1 ring-white/20">
                    <FileUp className="size-6" />
                  </div>
                  <p className="mt-4 text-sm font-semibold text-foreground">
                    Drop your resume here
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    or <span className="font-semibold text-primary underline-offset-4 group-hover:underline">browse files</span> from your device
                  </p>
                  <div className="mt-4 flex items-center gap-2 text-[11px] text-muted-foreground">
                    <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-medium">
                      PDF
                    </span>
                    <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-medium">
                      DOCX
                    </span>
                    <span>·</span>
                    <span>Max 10 MB</span>
                  </div>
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
          </div>

          {/* Right: Target Role */}
          <div className="glass-card flex flex-col rounded-2xl p-5 sm:p-6 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="inline-flex size-7 items-center justify-center rounded-lg bg-accent/15 text-accent ring-1 ring-accent/25">
                  <Briefcase className="size-4" />
                </span>
                <h2 className="text-sm font-semibold">2. Target role details</h2>
              </div>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Optional · Recommended
              </span>
            </div>

            <div className="flex flex-1 flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="jobTitle" className="text-xs font-medium text-foreground/90">
                    Target job title
                  </Label>
                  <Input
                    id="jobTitle"
                    value={jobTitle}
                    onChange={(event) => setJobTitle(event.target.value)}
                    placeholder="e.g. Data Scientist, Frontend Engineer"
                    className="h-10 rounded-xl border-white/10 bg-white/[0.03] placeholder:text-muted-foreground/60 focus-visible:border-primary/50"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="company" className="text-xs font-medium text-foreground/90">
                    Company
                  </Label>
                  <Input
                    id="company"
                    value={company}
                    onChange={(event) => setCompany(event.target.value)}
                    placeholder="e.g. Google, Stripe"
                    className="h-10 rounded-xl border-white/10 bg-white/[0.03] placeholder:text-muted-foreground/60 focus-visible:border-primary/50"
                  />
                </div>
              </div>

              <div className="flex flex-1 flex-col space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="jobDescription"
                    className="text-xs font-medium text-foreground/90"
                  >
                    Job description
                  </Label>
                  <span className="text-[11px] tabular-nums text-muted-foreground">
                    {jobDescription.length.toLocaleString()} chars
                  </span>
                </div>
                <Textarea
                  id="jobDescription"
                  rows={8}
                  value={jobDescription}
                  onChange={(event) => setJobDescription(event.target.value)}
                  placeholder="Paste the job posting to unlock targeted keyword matching, missing skill detection, and role-specific recommendations…"
                  className="min-h-[168px] flex-1 resize-none rounded-xl border-white/10 bg-white/[0.03] leading-relaxed placeholder:text-muted-foreground/60 focus-visible:border-primary/50"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Submit Bar */}
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5 text-emerald-400" />
            Original files never leave your device. History stays in this browser.
          </p>
          <Button
            type="submit"
            size="lg"
            disabled={Boolean(step)}
            className="w-full gap-2 rounded-xl gradient-brand border-0 px-8 text-sm font-semibold text-white shadow-glow transition-all duration-200 hover:scale-[1.015] hover:opacity-95 sm:w-auto"
          >
            {step ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                {step}
              </>
            ) : (
              <>
                <Sparkles className="size-4" />
                Analyze resume
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </div>
      </form>

      {/* 3-Step Visual Explainer */}
      <section className="grid gap-3 pt-1 sm:grid-cols-3">
        <StepCard
          number="01"
          title="Parse locally"
          desc="PDF and DOCX text is extracted inside your browser — nothing is uploaded."
        />
        <StepCard
          number="02"
          title="Score against ESCO"
          desc="Matches normalized skills, role profile fit, structure, and measurable impact."
        />
        <StepCard
          number="03"
          title="Improve & prepare"
          desc="Review priority skill gaps and ask the career assistant tailored questions."
        />
      </section>
    </div>
  );
}

function FeaturePill({
  icon: Icon,
  text,
}: {
  icon: React.ComponentType<{ className?: string }>;
  text: string;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-foreground/85">
      <Icon className="size-3 text-primary" />
      {text}
    </span>
  );
}

function StepCard({ number, title, desc }: { number: string; title: string; desc: string }) {
  return (
    <div className="glass-card glass-card-hover rounded-2xl p-4">
      <span className="text-xs font-extrabold tracking-widest text-gradient">{number}</span>
      <h3 className="mt-1.5 text-sm font-semibold text-foreground">{title}</h3>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{desc}</p>
    </div>
  );
}
