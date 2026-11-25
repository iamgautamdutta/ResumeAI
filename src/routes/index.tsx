import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Check,
  FileSearch,
  Layers,
  MessageSquare,
  PenLine,
  ScanSearch,
  Sparkles,
  Target,
  Upload,
} from "lucide-react";
import { useState } from "react";

import { BrandMark } from "@/components/brand";
import { DashboardPreview } from "@/components/landing/dashboard-preview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ResumeAI — Analyze. Improve. Get Hired." },
      {
        name: "description",
        content:
          "Upload your resume, add a job description and get an ATS compatibility score, skill gap analysis and AI career guidance in seconds.",
      },
      { property: "og:title", content: "ResumeAI — Analyze. Improve. Get Hired." },
      {
        property: "og:description",
        content:
          "AI resume analysis, ATS compatibility scoring, skill gap detection and a career assistant that knows your resume.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LandingPage,
});

const features = [
  {
    icon: FileSearch,
    title: "AI Resume Analysis",
    body: "Deep parsing of your experience, projects, education and skills — with explainable scoring, not guesswork.",
  },
  {
    icon: ScanSearch,
    title: "ATS Optimization",
    body: "See how a keyword-driven screening system likely reads your resume, section by section.",
  },
  {
    icon: Target,
    title: "Skill Gap Detection",
    body: "Prioritised missing skills with the reason they matter and a concrete learning path.",
  },
  {
    icon: BarChart3,
    title: "Job Matching",
    body: "Paste any job description and measure keyword, skill, experience and project relevance.",
  },
  {
    icon: Bot,
    title: "AI Career Assistant",
    body: "A chatbot grounded in your actual resume and analysis — never inventing facts about you.",
  },
  {
    icon: PenLine,
    title: "Resume Improvement",
    body: "Rewrite summaries, bullets and project descriptions to be sharper, more professional and ATS friendly.",
  },
];

const steps = [
  { icon: Upload, title: "Upload Resume", body: "PDF or DOCX, up to 10 MB, stored privately." },
  { icon: Layers, title: "Add Job Description", body: "Paste the role you're targeting." },
  { icon: Sparkles, title: "AI analyzes your profile", body: "Deterministic scoring plus AI insight." },
  { icon: Check, title: "Get recommendations", body: "Strengths, weaknesses, keywords and fixes." },
  { icon: MessageSquare, title: "Ask the assistant", body: "Interview prep, gaps, rewrites and next steps." },
];

const testimonials = [
  {
    name: "Priya N.",
    role: "Final-year CS student",
    quote:
      "The skill gap breakdown told me exactly what to learn before applying. I rewrote three bullets and my callbacks went up.",
  },
  {
    name: "Daniel K.",
    role: "Backend Engineer",
    quote:
      "I finally understood why my resume was getting filtered out. The keyword analysis is brutally honest and useful.",
  },
  {
    name: "Amara O.",
    role: "Data Analyst",
    quote:
      "The career assistant actually knows my resume. Asking it for interview questions from my own projects was a game changer.",
  },
];

const pricing = [
  {
    name: "Free",
    price: "$0",
    tagline: "Everything you need to start",
    perks: ["3 resume uploads", "Unlimited ATS scores", "Skill gap analysis", "Career assistant"],
  },
  {
    name: "Pro",
    price: "$12",
    tagline: "For active job seekers",
    perks: ["Unlimited resumes", "AI resume rewriter", "Analysis history", "Priority AI responses"],
    highlight: true,
  },
  {
    name: "Teams",
    price: "Custom",
    tagline: "Career centres & bootcamps",
    perks: ["Cohort dashboards", "Bulk analysis", "Shared job libraries", "Support SLA"],
  },
];

function LandingPage() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5">
          <BrandMark />
          <div className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
            <a href="#features" className="transition-colors hover:text-foreground">Features</a>
            <a href="#how-it-works" className="transition-colors hover:text-foreground">How It Works</a>
            <a href="#pricing" className="transition-colors hover:text-foreground">Pricing</a>
          </div>
          <div className="hidden items-center gap-2 md:flex">
            <Button asChild variant="ghost" size="sm">
              <Link to="/login">Login</Link>
            </Button>
            <Button asChild size="sm" className="gradient-brand border-0">
              <Link to="/register">Get Started</Link>
            </Button>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="md:hidden"
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation"
            onClick={() => setMobileOpen((v) => !v)}
          >
            Menu
          </Button>
        </nav>
        {mobileOpen ? (
          <div className="border-t border-border px-4 py-3 md:hidden">
            <div className="flex flex-col gap-3 text-sm">
              <a href="#features" onClick={() => setMobileOpen(false)}>Features</a>
              <a href="#how-it-works" onClick={() => setMobileOpen(false)}>How It Works</a>
              <a href="#pricing" onClick={() => setMobileOpen(false)}>Pricing</a>
              <div className="flex gap-2 pt-2">
                <Button asChild variant="outline" size="sm" className="flex-1">
                  <Link to="/login">Login</Link>
                </Button>
                <Button asChild size="sm" className="flex-1 gradient-brand border-0">
                  <Link to="/register">Get Started</Link>
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </header>

      <main>
        {/* Hero */}
        <section className="gradient-hero border-b border-border">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 lg:grid-cols-2 lg:py-24">
            <div>
              <Badge variant="outline" className="gap-1.5 border-primary/40 bg-primary/10 text-primary">
                <Sparkles className="size-3" /> Analyze. Improve. Get Hired.
              </Badge>
              <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] sm:text-5xl lg:text-[3.4rem]">
                Turn Your Resume Into Your <span className="text-gradient">Career Advantage</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Analyze your resume with AI, discover missing skills, optimize it for ATS systems,
                and get personalized career guidance.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="gradient-brand border-0 shadow-glow">
                  <Link to="/resumes/upload">
                    Analyze My Resume <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/chat">
                    <Bot className="size-4" /> Try AI Career Assistant
                  </Link>
                </Button>
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                Free to start · PDF & DOCX · Your files stay private
              </p>
            </div>
            <div className="flex justify-center lg:justify-end">
              <DashboardPreview />
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 lg:py-24">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold sm:text-4xl">Everything you need to get shortlisted</h2>
            <p className="mt-3 text-muted-foreground">
              Measurable scoring where it matters, AI where it helps. No black boxes, no invented facts.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <Card key={f.title} className="border-border bg-card transition-colors hover:border-primary/50">
                <CardContent className="p-6">
                  <span className="inline-flex size-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
                    <f.icon className="size-5" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-20 border-y border-border bg-card/40">
          <div className="mx-auto max-w-6xl px-4 py-16 lg:py-24">
            <h2 className="text-3xl font-bold sm:text-4xl">How it works</h2>
            <ol className="mt-10 grid gap-4 md:grid-cols-5">
              {steps.map((s, i) => (
                <li key={s.title} className="surface-panel p-5">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex size-7 items-center justify-center rounded-full gradient-brand text-xs font-bold text-primary-foreground">
                      {i + 1}
                    </span>
                    <s.icon className="size-4 text-primary" />
                  </div>
                  <h3 className="mt-3 text-sm font-semibold">{s.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Testimonials */}
        <section className="mx-auto max-w-6xl px-4 py-16 lg:py-24">
          <h2 className="text-3xl font-bold sm:text-4xl">Loved by students and professionals</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {testimonials.map((t) => (
              <Card key={t.name} className="bg-card">
                <CardContent className="p-6">
                  <p className="text-sm leading-relaxed text-muted-foreground">“{t.quote}”</p>
                  <div className="mt-5 flex items-center gap-3">
                    <span className="inline-flex size-9 items-center justify-center rounded-full bg-secondary text-xs font-bold">
                      {t.name.slice(0, 1)}
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Testimonials shown are illustrative placeholder data.
          </p>
        </section>

        {/* Pricing */}
        <section id="pricing" className="scroll-mt-20 border-y border-border bg-card/40">
          <div className="mx-auto max-w-6xl px-4 py-16 lg:py-24">
            <h2 className="text-3xl font-bold sm:text-4xl">Simple pricing</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Plans are illustrative for now — every feature below is available while ResumeAI is in
              open beta.
            </p>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {pricing.map((p) => (
                <Card
                  key={p.name}
                  className={p.highlight ? "border-primary/60 bg-card shadow-glow" : "bg-card"}
                >
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">{p.name}</h3>
                      {p.highlight ? <Badge className="gradient-brand border-0">Popular</Badge> : null}
                    </div>
                    <p className="mt-3 text-3xl font-extrabold">
                      {p.price}
                      {p.price.startsWith("$") && p.price !== "$0" ? (
                        <span className="text-sm font-medium text-muted-foreground">/mo</span>
                      ) : null}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">{p.tagline}</p>
                    <ul className="mt-5 space-y-2">
                      {p.perks.map((perk) => (
                        <li key={perk} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <Check className="mt-0.5 size-4 shrink-0 text-primary" /> {perk}
                        </li>
                      ))}
                    </ul>
                    <Button asChild className="mt-6 w-full" variant={p.highlight ? "default" : "outline"}>
                      <Link to="/register">Get started</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-4xl px-4 py-20 text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">Ready to improve your resume?</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            Upload a resume, paste a job description and see exactly what stands between you and the
            interview.
          </p>
          <Button asChild size="lg" className="mt-8 gradient-brand border-0 shadow-glow">
            <Link to="/register">
              Start free analysis <ArrowRight className="size-4" />
            </Link>
          </Button>
        </section>
      </main>

      <footer className="border-t border-border bg-card/40">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <BrandMark showTagline />
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-muted-foreground">
              AI-generated compatibility estimates. ResumeAI does not replicate proprietary ATS
              software and never guarantees screening outcomes.
            </p>
          </div>
          <FooterCol
            title="Product"
            links={[
              { label: "Features", href: "#features" },
              { label: "How It Works", href: "#how-it-works" },
              { label: "Pricing", href: "#pricing" },
            ]}
          />
          <FooterCol
            title="Company"
            links={[
              { label: "About", href: "#features" },
              { label: "Contact", href: "mailto:hello@resumeai.app" },
              { label: "GitHub", href: "https://github.com" },
            ]}
          />
          <FooterCol
            title="Legal"
            links={[
              { label: "Privacy", href: "#" },
              { label: "Terms", href: "#" },
            ]}
          />
        </div>
        <div className="border-t border-border px-4 py-5 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} ResumeAI. Analyze. Improve. Get Hired.
        </div>
      </footer>
    </div>
  );
}

function FooterCol({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="mt-3 space-y-2">
        {links.map((l) => (
          <li key={l.label}>
            <a
              href={l.href}
              className="text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
