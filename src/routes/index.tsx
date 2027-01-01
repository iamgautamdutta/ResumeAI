import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { BrandMark } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { analyzeGuestResumeClient } from "@/lib/guest-client";
import { useGuestWorkspace } from "@/lib/guest-context";
import {
  SAMPLE_COMPANY,
  SAMPLE_JOB_DESCRIPTION,
  SAMPLE_JOB_TITLE,
  SAMPLE_RESUME_FILENAME,
  SAMPLE_RESUME_TEXT,
} from "@/lib/sample-resume";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ResumeAI — Practical Resume Review & ATS Check" },
      {
        name: "description",
        content:
          "Drop a PDF or DOCX resume alongside a job posting to check ATS fit, missing skills, and concrete edits — processed locally in your browser.",
      },
      { property: "og:title", content: "ResumeAI — Practical Resume Review & ATS Check" },
      {
        property: "og:description",
        content:
          "Browser-based PDF and DOCX resume scoring with role-aware skill matching. No sign-up and no uploads.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LandingPage,
});

const FEATURES = [
  {
    index: "01",
    title: "Weighted ATS breakdown",
    desc: "Scores seven dimensions separately — keywords, skills, experience, projects, education, measurable impact, and structure — so you know where to edit first.",
  },
  {
    index: "02",
    title: "Local file parsing",
    desc: "PDF and DOCX text is extracted inside your browser tab using PDF.js and JSZip. Your resume never touches an external server or database.",
  },
  {
    index: "03",
    title: "Occupation-aware skill gaps",
    desc: "Compares your experience against both the job description and a bundled ESCO occupation profile to surface realistic missing skills.",
  },
  {
    index: "04",
    title: "No account walls",
    desc: "Open the tool, run a review, and keep your history in local browser storage. Clear everything in one click whenever you want.",
  },
];

const STEPS = [
  {
    step: "Step 1",
    title: "Add your resume",
    desc: "Drop a text-based PDF or Word (.docx) file up to 10 MB.",
  },
  {
    step: "Step 2",
    title: "Paste the target role",
    desc: "Optional job title, company, and posting text unlock tailored gap checks.",
  },
  {
    step: "Step 3",
    title: "Read, edit, print",
    desc: "Inspect matched skills, missing keywords, copy the summary, or print to PDF.",
  },
];

const SCORE_ROWS = [
  { label: "Keywords", value: 88 },
  { label: "Skills", value: 84 },
  { label: "Experience", value: 94 },
  { label: "Projects", value: 82 },
  { label: "Structure", value: 91 },
];

function LandingPage() {
  const navigate = useNavigate();
  const { saveAnalysis } = useGuestWorkspace();
  const [loadingDemo, setLoadingDemo] = useState(false);

  async function launchDemo() {
    if (loadingDemo) return;
    setLoadingDemo(true);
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
      toast.error("Could not load sample report.");
    } finally {
      setLoadingDemo(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f8f7f3] text-[#141413]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#e4e1d9] bg-[#f8f7f3]/92 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <BrandMark to="/" />

          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 text-[13px] font-medium text-[#5c5a54] md:flex"
          >
            <a href="#what-it-checks" className="transition-colors hover:text-[#141413]">
              What it checks
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-[#141413]">
              How it works
            </a>
            <a href="#privacy" className="transition-colors hover:text-[#141413]">
              Privacy
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              to="/dashboard"
              className="hidden px-1 text-[13px] font-medium text-[#5c5a54] transition-colors hover:text-[#141413] sm:inline"
            >
              Dashboard
            </Link>
            <Button
              asChild
              size="sm"
              className="brand-button h-9 rounded-md border-0 px-4 text-[13px] font-medium"
            >
              <Link to="/resumes/upload">Analyze a resume</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Hero */}
        <section className="grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-12 lg:gap-12 lg:py-24">
          <div className="lg:col-span-6">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#0f6e56]">
              Browser-based resume review
            </p>

            <h1 className="font-display mt-5 text-[2.95rem] leading-[1.02] text-[#141413] sm:text-[3.75rem] lg:text-[4.25rem]">
              Know what the ATS sees <em className="italic text-[#0f6e56]">before</em> you apply.
            </h1>

            <p className="mt-6 max-w-lg text-[16px] leading-[1.65] text-[#57544e]">
              Drop a PDF or Word resume next to a job posting. ResumeAI checks skill alignment,
              flags missing requirements, and points out weak bullets — entirely inside your
              browser, with no sign-up and no uploads.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button
                asChild
                size="lg"
                className="brand-button h-11 gap-2 rounded-md border-0 px-6 text-[14px] font-medium"
              >
                <Link to="/resumes/upload">
                  Analyze your resume
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={loadingDemo}
                onClick={launchDemo}
                className="h-11 gap-2 rounded-md border-[#d8d4ca] bg-white px-5 text-[14px] font-medium text-[#141413] hover:bg-[#f1efe9]"
              >
                {loadingDemo ? <Loader2 className="size-4 animate-spin" /> : null}
                View sample report
              </Button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-[#62605a]">
              <span className="inline-flex items-center gap-1.5">
                <Check className="size-3.5 text-[#0f6e56]" /> Free to use
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="size-3.5 text-[#0f6e56]" /> No account needed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="size-3.5 text-[#0f6e56]" /> Files stay on your device
              </span>
            </div>
          </div>

          {/* Authentic Printed Resume Sheet + Review Preview */}
          <div className="lg:col-span-6">
            <div className="paper-sheet overflow-hidden rounded-lg">
              {/* Top document strip */}
              <div className="flex items-center justify-between border-b border-[#e8e5dd] bg-[#fbfaf7] px-5 py-3">
                <span className="font-mono text-[11px] text-[#62605a]">
                  example_resume.pdf
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#0f6e56]">
                  <span className="size-1.5 rounded-full bg-[#0f6e56]" />
                  Matched locally
                </span>
              </div>

              <div className="grid divide-y divide-[#ece9e1] sm:grid-cols-12 sm:divide-x sm:divide-y-0">
                {/* Annotated mini resume page */}
                <div className="space-y-4 p-5 sm:col-span-7">
                  <div>
                    <p className="font-display text-[22px] leading-none text-[#141413]">
                      Rohan Kulkarni
                    </p>
                    <p className="mt-1 text-[11px] text-[#6b6861]">
                      Software Engineer · Bengaluru
                    </p>
                  </div>

                  <div className="border-t border-[#efede7] pt-3">
                    <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#7a7770]">
                      Experience
                    </p>
                    <p className="mt-1.5 text-[12px] font-semibold text-[#141413]">
                      Backend Engineer · Northwind Systems
                    </p>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-[#4b4943]">
                      Rebuilt billing APIs in{" "}
                      <mark className="rounded bg-[#e5f3ee] px-1 py-0.5 text-[#0b5643]">
                        TypeScript
                      </mark>{" "}
                      and{" "}
                      <mark className="rounded bg-[#e5f3ee] px-1 py-0.5 text-[#0b5643]">
                        PostgreSQL
                      </mark>
                      , cutting p95 latency by 42%.
                    </p>
                    <p className="mt-2 text-[11.5px] leading-relaxed text-[#4b4943]">
                      Automated deployments using{" "}
                      <mark className="rounded bg-[#e5f3ee] px-1 py-0.5 text-[#0b5643]">
                        Docker
                      </mark>{" "}
                      and GitHub Actions.
                    </p>
                  </div>

                  <div className="border-t border-[#efede7] pt-3">
                    <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#7a7770]">
                      Flagged gap
                    </p>
                    <div className="mt-1.5 flex items-start justify-between gap-2 rounded-md border border-[#f0dfc2] bg-[#fdf8ef] px-2.5 py-2">
                      <span className="text-[11px] font-medium text-[#92400e]">
                        Kubernetes missing from resume
                      </span>
                      <span className="shrink-0 font-mono text-[9.5px] uppercase text-[#b45309]">
                        High
                      </span>
                    </div>
                  </div>
                </div>

                {/* Crisp score readout column */}
                <div className="flex flex-col justify-between bg-[#fbfaf7] p-5 sm:col-span-5">
                  <div>
                    <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#7a7770]">
                      Estimated fit
                    </p>
                    <div className="mt-2 flex items-baseline gap-1.5">
                      <span className="font-mono text-[42px] font-semibold leading-none tracking-tight text-[#141413] tabular-nums">
                        87
                      </span>
                      <span className="font-mono text-[13px] text-[#7a7770]">/ 100</span>
                    </div>
                    <p className="mt-1.5 inline-block rounded bg-[#e7f3ef] px-2 py-0.5 text-[11px] font-medium text-[#0b5643]">
                      Strong match
                    </p>
                  </div>

                  <div className="mt-6 space-y-2.5">
                    {SCORE_ROWS.map((row) => (
                      <div key={row.label}>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-[#5c5a54]">{row.label}</span>
                          <span className="font-mono font-medium text-[#141413] tabular-nums">
                            {row.value}%
                          </span>
                        </div>
                        <div className="mt-1 h-[5px] w-full overflow-hidden rounded-sm bg-[#e9e6de]">
                          <div
                            className="h-full bg-[#0f6e56]"
                            style={{ width: `${row.value}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <p className="mt-2.5 text-right font-mono text-[10.5px] text-[#7a7770]">
              Example preview — live scores are calculated from your own resume.
            </p>
          </div>
        </section>

        {/* Facts strip */}
        <section className="grid grid-cols-2 divide-y divide-[#e4e1d9] border-y border-[#e4e1d9] py-6 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {[
            { value: "7", label: "Scored dimensions" },
            { value: "PDF / DOCX", label: "Client-side parsing" },
            { value: "ESCO v1.1.1", label: "Role skills taxonomy" },
            { value: "0", label: "Files uploaded" },
          ].map((stat, idx) => (
            <div
              key={stat.label}
              className={idx === 0 ? "py-2 sm:pr-6" : "py-2 sm:px-6"}
            >
              <p className="font-mono text-xl font-semibold tracking-tight text-[#141413]">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[12px] text-[#62605a]">{stat.label}</p>
            </div>
          ))}
        </section>

        {/* What it checks */}
        <section id="what-it-checks" className="scroll-mt-20 py-16 sm:py-24">
          <div className="max-w-xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#62605a]">
              What it checks
            </p>
            <h2 className="font-display mt-3 text-[2.2rem] leading-[1.08] text-[#141413] sm:text-[2.75rem]">
              Clear, explainable feedback you can actually edit.
            </h2>
          </div>

          <div className="mt-10 grid divide-y divide-[#e4e1d9] border-t border-[#e4e1d9] md:grid-cols-2 md:gap-x-12">
            {FEATURES.map((feature) => (
              <div key={feature.index} className="flex gap-5 py-7">
                <span className="font-mono text-[12px] font-medium text-[#0f6e56]">
                  {feature.index}
                </span>
                <div>
                  <h3 className="text-[16px] font-semibold tracking-tight text-[#141413]">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.6] text-[#5c5a54]">
                    {feature.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="scroll-mt-20 border-t border-[#e4e1d9] py-16 sm:py-24"
        >
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#62605a]">
                How it works
              </p>
              <h2 className="font-display mt-3 text-[2.2rem] leading-[1.08] text-[#141413]">
                Three steps, under a minute.
              </h2>
            </div>
            <div className="grid gap-6 sm:grid-cols-3 lg:col-span-8">
              {STEPS.map((item) => (
                <div
                  key={item.step}
                  className="paper-card rounded-lg p-5"
                >
                  <p className="font-mono text-[11px] font-medium text-[#0f6e56]">
                    {item.step}
                  </p>
                  <h3 className="mt-3 text-[15px] font-semibold text-[#141413]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#5c5a54]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Quiet Dark-Ink Closing CTA */}
        <section id="privacy" className="scroll-mt-20 pb-20 pt-4">
          <div className="flex flex-col items-start justify-between gap-8 rounded-xl bg-[#141413] p-8 text-[#faf9f6] sm:p-12 md:flex-row md:items-center">
            <div className="max-w-xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7ec9b2]">
                Private by design
              </p>
              <h2 className="font-display mt-3 text-[2.15rem] leading-[1.08] sm:text-[2.6rem]">
                Check your resume before you hit submit.
              </h2>
              <p className="mt-3 text-[14px] leading-relaxed text-[#b9b6ae]">
                Everything runs locally in your browser. Your original PDF or Word file is never
                stored or transmitted anywhere.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Button
                asChild
                size="lg"
                className="h-11 gap-2 rounded-md border-0 bg-[#0f6e56] px-6 text-[14px] font-medium text-white hover:bg-[#0c5a46]"
              >
                <Link to="/resumes/upload">
                  Analyze a resume
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={launchDemo}
                className="h-11 rounded-md border-[#3a3a36] bg-transparent px-5 text-[14px] font-medium text-[#faf9f6] hover:bg-[#232320] hover:text-white"
              >
                Try sample
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-[#e4e1d9] bg-[#f3f1eb]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 px-5 py-8 sm:flex-row sm:items-center sm:px-8">
          <BrandMark to="/" />
          <div className="flex flex-wrap items-center gap-6 text-[13px] text-[#5c5a54]">
            <Link to="/resumes/upload" className="hover:text-[#141413]">
              Analyzer
            </Link>
            <Link to="/dashboard" className="hover:text-[#141413]">
              Dashboard
            </Link>
            <Link to="/chat" className="hover:text-[#141413]">
              Assistant
            </Link>
            <a
              href="https://iamgautamdutta.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 hover:text-[#141413]"
            >
              Portfolio <ArrowUpRight className="size-3.5" />
            </a>
            <a
              href="https://github.com/iamgautamdutta/ResumeAI"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 hover:text-[#141413]"
            >
              GitHub <ArrowUpRight className="size-3.5" />
            </a>
          </div>
          <p className="font-mono text-[11px] text-[#62605a]">
            Local-first · Built by Gautam Dutta · 2027
          </p>
        </div>
      </footer>
    </div>
  );
}
