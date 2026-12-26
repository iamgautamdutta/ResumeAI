import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  Bot,
  CheckCircle2,
  FileSearch,
  Lock,
  ShieldCheck,
  Sparkles,
  Target,
  Upload,
  Wand2,
  Zap,
} from "lucide-react";
import { toast } from "sonner";

import { BrandMark } from "@/components/brand";
import { ScoreRing } from "@/components/score-ring";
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
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ResumeAI — Analyze. Improve. Get Hired." },
      {
        name: "description",
        content:
          "Upload a PDF or DOCX resume and get a private, occupation-aware ATS score, skill-gap report, and career guidance right in your browser.",
      },
      { property: "og:title", content: "ResumeAI — Analyze. Improve. Get Hired." },
      {
        property: "og:description",
        content:
          "Private, instant ATS scoring and ESCO skill-gap analysis directly in your browser. Zero uploads, zero sign-up.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LandingPage,
});

const PREVIEW_BARS = [
  { label: "Keywords", value: 88, color: "from-indigo-400 to-violet-500" },
  { label: "Skills Match", value: 84, color: "from-violet-400 to-fuchsia-500" },
  { label: "Experience", value: 94, color: "from-emerald-400 to-cyan-400" },
  { label: "Impact", value: 81, color: "from-amber-400 to-orange-400" },
  { label: "Structure", value: 91, color: "from-cyan-400 to-blue-500" },
];

const PREVIEW_SKILLS = ["TypeScript", "React", "PostgreSQL", "Docker", "AWS", "CI/CD"];

const FEATURES = [
  {
    icon: Target,
    title: "Occupation-Aware ATS Scoring",
    desc: "Evaluates 7 weighted dimensions against a bundled ESCO occupation & skills taxonomy instead of naive keyword counting.",
    tint: "bg-indigo-500/15 text-indigo-300 ring-indigo-400/25",
    span: "lg:col-span-2",
  },
  {
    icon: Lock,
    title: "100% In-Browser Privacy",
    desc: "PDF and DOCX files are parsed locally on your device. Original resumes are never uploaded to a server.",
    tint: "bg-emerald-500/15 text-emerald-300 ring-emerald-400/25",
    span: "",
  },
  {
    icon: FileSearch,
    title: "Smart Skill-Gap Detection",
    desc: "Compares your resume directly to the target job posting and ranks missing skills by priority with clear explanations.",
    tint: "bg-violet-500/15 text-violet-300 ring-violet-400/25",
    span: "",
  },
  {
    icon: BarChart3,
    title: "Visual Score Breakdowns",
    desc: "See exactly how Keywords, Skills, Experience, Projects, Education, Impact, and Structure combine into your ATS score.",
    tint: "bg-cyan-500/15 text-cyan-300 ring-cyan-400/25",
    span: "lg:col-span-2",
  },
  {
    icon: Bot,
    title: "Resume-Aware Assistant",
    desc: "Get tailored interview prompts, rewrite pointers, and skill prioritization grounded in your extracted experience.",
    tint: "bg-fuchsia-500/15 text-fuchsia-300 ring-fuchsia-400/25",
    span: "",
  },
  {
    icon: Zap,
    title: "Instant & Zero Sign-Up",
    desc: "No account walls, no credit cards, no waiting. Open the app, drop your resume, and get your report in seconds.",
    tint: "bg-amber-500/15 text-amber-300 ring-amber-400/25",
    span: "",
  },
];

const STEPS = [
  {
    num: "01",
    icon: Upload,
    title: "Drop your resume",
    desc: "Select a PDF or DOCX up to 10 MB. Text is extracted instantly inside your browser.",
  },
  {
    num: "02",
    icon: Target,
    title: "Add a target role",
    desc: "Optionally paste the job title, company, and description for targeted skill matching.",
  },
  {
    num: "03",
    icon: Sparkles,
    title: "Review & improve",
    desc: "Explore your ATS score, priority gaps, role fit, and ask the assistant for next steps.",
  },
];

function LandingPage() {
  const navigate = useNavigate();
  const { saveAnalysis } = useGuestWorkspace();

  function launchDemo() {
    const { resume, analysis } = analyzeGuestResumeClient({
      filename: SAMPLE_RESUME_FILENAME,
      resumeText: SAMPLE_RESUME_TEXT,
      jobTitle: SAMPLE_JOB_TITLE,
      company: SAMPLE_COMPANY,
      jobDescription: SAMPLE_JOB_DESCRIPTION,
    });
    saveAnalysis(resume, analysis);
    toast.success("Sample analysis ready!");
    navigate({ to: "/analysis/$id", params: { id: analysis.id } });
  }

  return (
    <div className="relative overflow-x-clip">
      {/* Ambient top spotlight */}
      <div
        className="pointer-events-none absolute left-1/2 top-[-12rem] -z-10 h-[34rem] w-[72rem] -translate-x-1/2 rounded-full bg-gradient-to-b from-primary/28 via-accent/18 to-transparent blur-3xl"
        aria-hidden="true"
      />

      {/* Sticky Glass Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <BrandMark to="/" />

          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 text-sm font-medium text-muted-foreground md:flex"
          >
            <a href="#features" className="transition-colors hover:text-foreground">
              Features
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-foreground">
              How it works
            </a>
            <a href="#privacy" className="transition-colors hover:text-foreground">
              Privacy
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="hidden rounded-xl text-muted-foreground hover:text-foreground sm:inline-flex"
            >
              <Link to="/dashboard">Dashboard</Link>
            </Button>
            <Button
              asChild
              size="sm"
              className="gap-1.5 rounded-xl gradient-brand border-0 px-4 text-white shadow-glow transition-transform hover:scale-[1.02]"
            >
              <Link to="/resumes/upload">
                Analyze resume
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* HERO */}
        <section className="py-16 sm:py-20 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Hero Copy */}
            <div className="animate-fade-up text-center lg:col-span-6 lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-200 shadow-soft">
                <Sparkles className="size-3.5 text-primary" />
                Privacy-First · ESCO Taxonomy · Free Forever
              </div>

              <h1 className="mt-6 text-4xl font-extrabold leading-[1.06] tracking-tight sm:text-5xl lg:text-[3.5rem]">
                Beat the ATS.{" "}
                <span className="text-gradient block sm:inline">
                  Land your next interview.
                </span>
              </h1>

              <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground lg:mx-0 lg:text-[1.05rem]">
                Upload a PDF or DOCX resume to uncover your compatibility score, pinpoint
                missing role skills, and get actionable improvements — processed entirely
                inside your browser.
              </p>

              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
                <Button
                  asChild
                  size="lg"
                  className="h-12 gap-2 rounded-xl gradient-brand border-0 px-7 text-sm font-semibold text-white shadow-glow transition-transform hover:scale-[1.02]"
                >
                  <Link to="/resumes/upload">
                    <Sparkles className="size-4" />
                    Analyze your resume
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  onClick={launchDemo}
                  className="h-12 gap-2 rounded-xl border-white/15 bg-white/[0.04] px-6 text-sm font-semibold backdrop-blur hover:border-primary/45 hover:bg-primary/12"
                >
                  <Wand2 className="size-4 text-primary" />
                  Try live demo
                </Button>
              </div>

              {/* Trust Strip */}
              <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground lg:justify-start">
                {[
                  "No sign-up required",
                  "Zero files uploaded",
                  "PDF & DOCX support",
                ].map((item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="size-3.5 text-emerald-400" />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Hero Product Preview Mockup */}
            <div className="relative animate-fade-up lg:col-span-6">
              <div
                className="pointer-events-none absolute -inset-6 rounded-[2rem] bg-gradient-to-tr from-primary/25 via-accent/15 to-cyan-500/15 blur-3xl"
                aria-hidden="true"
              />

              <div className="glass-card relative overflow-hidden rounded-2xl border-white/[0.14] shadow-glow">
                {/* Mock Window Chrome */}
                <div className="flex items-center justify-between border-b border-white/[0.08] bg-white/[0.03] px-4 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-rose-400/75" />
                    <span className="size-2.5 rounded-full bg-amber-400/75" />
                    <span className="size-2.5 rounded-full bg-emerald-400/75" />
                  </div>
                  <span className="rounded-md bg-white/[0.05] px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                    Analysis Report · Software Engineer
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-300">
                    <span className="size-1.5 rounded-full bg-emerald-400" />
                    Local
                  </span>
                </div>

                {/* Mock Body */}
                <div className="p-5 sm:p-6">
                  <div className="flex flex-col items-center gap-6 sm:flex-row">
                    <ScoreRing score={87} size={150} label="Sample ATS score" />
                    <div className="w-full flex-1 space-y-2.5">
                      {PREVIEW_BARS.map((bar) => (
                        <div key={bar.label}>
                          <div className="flex justify-between text-[11px]">
                            <span className="font-medium text-foreground/85">{bar.label}</span>
                            <span className="font-bold tabular-nums">{bar.value}%</span>
                          </div>
                          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                            <div
                              className={cn(
                                "h-full rounded-full bg-gradient-to-r",
                                bar.color,
                              )}
                              style={{ width: `${bar.value}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Matched skills chips */}
                  <div className="mt-5 border-t border-white/[0.08] pt-4">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold uppercase tracking-wider text-emerald-300">
                        Matched skills
                      </span>
                      <span className="text-muted-foreground">ESCO v1.1.1 profile</span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {PREVIEW_SKILLS.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-200"
                        >
                          <CheckCircle2 className="size-3" />
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating accent pills */}
              <div className="animate-soft-float glass-card absolute -bottom-4 -left-3 hidden items-center gap-2 rounded-xl border-white/[0.14] px-3.5 py-2 sm:flex">
                <span className="inline-flex size-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-300">
                  <ShieldCheck className="size-4" />
                </span>
                <div>
                  <p className="text-[11px] font-bold text-foreground">Zero uploads</p>
                  <p className="text-[10px] text-muted-foreground">100% browser-side</p>
                </div>
              </div>

              <div className="glass-card absolute -right-3 -top-4 hidden items-center gap-2 rounded-xl border-white/[0.14] px-3.5 py-2 sm:flex">
                <span className="inline-flex size-7 items-center justify-center rounded-lg bg-primary/20 text-indigo-200">
                  <Target className="size-4" />
                </span>
                <div>
                  <p className="text-[11px] font-bold text-foreground">Strong role match</p>
                  <p className="text-[10px] text-muted-foreground">7 scoring dimensions</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BENTO FEATURES */}
        <section id="features" className="scroll-mt-20 py-14 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Built for real job seekers
            </p>
            <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Everything you need to sharpen your resume
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Practical, explainable feedback — not vague black-box scores.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className={cn(
                  "glass-card glass-card-hover rounded-2xl p-6",
                  feature.span,
                )}
              >
                <span
                  className={cn(
                    "inline-flex size-10 items-center justify-center rounded-xl ring-1",
                    feature.tint,
                  )}
                >
                  <feature.icon className="size-5" />
                </span>
                <h3 className="mt-4 text-base font-bold text-foreground">{feature.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="scroll-mt-20 py-14 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Simple workflow
            </p>
            <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight sm:text-4xl">
              From upload to action plan in 10 seconds
            </h2>
          </div>

          <div className="relative mt-10 grid gap-5 md:grid-cols-3">
            {/* Subtle connector line on desktop */}
            <div
              className="pointer-events-none absolute left-[16%] right-[16%] top-12 hidden h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent md:block"
              aria-hidden="true"
            />
            {STEPS.map((step) => (
              <div
                key={step.num}
                className="glass-card glass-card-hover relative rounded-2xl p-6 text-center md:text-left"
              >
                <div className="flex items-center justify-center gap-3 md:justify-between">
                  <span className="inline-flex size-11 items-center justify-center rounded-xl gradient-brand text-white shadow-glow ring-1 ring-white/20">
                    <step.icon className="size-5" />
                  </span>
                  <span className="text-2xl font-extrabold tracking-tight text-white/15 tabular-nums">
                    {step.num}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-bold text-foreground">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* PRIVACY & FINAL CTA */}
        <section id="privacy" className="scroll-mt-20 py-12 sm:py-16">
          <div className="glass-card relative overflow-hidden rounded-3xl border-white/[0.12] bg-gradient-to-br from-primary/18 via-card/85 to-accent/18 p-8 text-center shadow-glow sm:p-14">
            <div
              className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-primary/20 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-24 -right-24 size-72 rounded-full bg-accent/20 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative mx-auto max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                <ShieldCheck className="size-3.5" />
                Your resume never leaves your device
              </span>
              <h2 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Ready to see how your resume scores?
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
                Get your private ATS report, occupation match, and tailored coaching in
                seconds — with zero accounts or cloud storage.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Button
                  asChild
                  size="lg"
                  className="h-12 gap-2 rounded-xl gradient-brand border-0 px-8 text-sm font-semibold text-white shadow-glow transition-transform hover:scale-[1.02]"
                >
                  <Link to="/resumes/upload">
                    <Sparkles className="size-4" />
                    Analyze my resume
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  onClick={launchDemo}
                  className="h-12 gap-2 rounded-xl border-white/15 bg-white/[0.06] px-6 text-sm font-semibold hover:border-primary/45 hover:bg-white/[0.1]"
                >
                  <Wand2 className="size-4 text-primary" />
                  Launch sample report
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-8 border-t border-white/[0.08] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <BrandMark to="/" />
          <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-muted-foreground">
            <Link to="/resumes/upload" className="hover:text-foreground">
              Analyzer
            </Link>
            <Link to="/dashboard" className="hover:text-foreground">
              Dashboard
            </Link>
            <Link to="/chat" className="hover:text-foreground">
              Assistant
            </Link>
            <a
              href="https://iamgautamdutta.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground"
            >
              Portfolio ↗
            </a>
            <a
              href="https://github.com/iamgautamdutta/ResumeAI"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground"
            >
              GitHub ↗
            </a>
          </div>
          <p className="text-xs text-muted-foreground">
            Built by <span className="font-semibold text-foreground/90">Gautam Dutta</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
