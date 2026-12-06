import { Link, createFileRoute } from "@tanstack/react-router";

import { ScoreRing } from "@/components/score-ring";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { findGuestAnalysis } from "@/lib/guest-store";
import { useGuestWorkspace } from "@/lib/guest-context";
import type { AnalysisResult } from "@/lib/analysis-types";

export const Route = createFileRoute("/analysis/$id")({
  head: () => ({
    meta: [
      { title: "Analysis Report — ResumeAI" },
      { name: "description", content: "Review an ATS score, occupation-aware skill gaps, and actionable resume improvements." },
      { property: "og:title", content: "Analysis Report — ResumeAI" },
      { property: "og:description", content: "See your score breakdown and next steps for improving your resume." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AnalysisPage,
});

function AnalysisPage() {
  const { id } = Route.useParams();
  const { workspace, ready } = useGuestWorkspace();
  const analysis = findGuestAnalysis(workspace, id);
  if (!ready) return null;
  if (!analysis) {
    return <Card><CardContent className="p-8 text-center">
      <p className="text-sm text-muted-foreground">This report is not saved in this browser.</p>
      <Button asChild className="mt-4"><Link to="/resumes/upload">Analyze a resume</Link></Button>
    </CardContent></Card>;
  }

  const result: AnalysisResult = analysis.result;
  const bars = [
    { label: "Keywords", value: analysis.scores.keyword },
    { label: "Skills", value: analysis.scores.skills },
    { label: "Experience", value: analysis.scores.experience },
    { label: "Projects", value: analysis.scores.project },
    { label: "Education", value: analysis.scores.education },
    { label: "Achievements", value: analysis.scores.achievement },
    { label: "Structure", value: analysis.scores.structure },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Analysis report</h1>
          <p className="mt-1 break-all text-sm text-muted-foreground">{analysis.filename} · {new Date(analysis.createdAt).toLocaleString()}</p>
        </div>
        <Button asChild variant="outline"><Link to="/chat">Ask about this report</Link></Button>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center">
          <ScoreRing score={analysis.scores.ats} />
          <div className="flex-1 space-y-3">
            {bars.map((bar) => (
              <div key={bar.label}>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{bar.label}</span>
                  <span className="font-semibold tabular-nums">{Math.round(bar.value)}%</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full bg-primary" style={{ width: `${bar.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {result.occupationMatch ? (
        <Card><CardContent className="p-5">
          <h2 className="text-sm font-semibold">Role profile match</h2>
          <p className="mt-2 text-sm text-muted-foreground">{result.occupationMatch.name} · {result.occupationMatch.titleSimilarity}% title similarity · {result.occupationMatch.essentialSkillsMatched}/{result.occupationMatch.essentialSkillsTotal} essential skills found</p>
          <p className="mt-1 text-xs text-muted-foreground">Occupation-linked skills use the ESCO {result.occupationMatch.taxonomyVersion} taxonomy.</p>
        </CardContent></Card>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <ListCard title="Strengths" items={result.strengths} />
        <ListCard title="Focus areas" items={result.weaknesses} />
      </div>

      <Card><CardContent className="p-6">
        <h2 className="text-sm font-semibold">Skills</h2>
        <div className="mt-3 grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Matched</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {result.matchedSkills.map((skill) => <Badge key={skill.name} variant="outline">{skill.name}</Badge>)}
              {result.matchedSkills.length === 0 ? <p className="text-xs text-muted-foreground">None detected.</p> : null}
            </div>
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Priority gaps</p>
            <ul className="mt-2 space-y-2">
              {result.skillGap.map((gap) => (
                <li key={gap.skill} className="text-sm">
                  <Badge variant={gap.priority === "High" ? "destructive" : "secondary"}>{gap.skill}</Badge>
                  <span className="ml-2 text-xs text-muted-foreground">{gap.priority} · {gap.source === "job-description" ? "job description" : "role profile"}</span>
                  <p className="mt-1 text-xs text-muted-foreground">{gap.why}</p>
                </li>
              ))}
              {result.skillGap.length === 0 ? <p className="text-xs text-muted-foreground">No priority gaps found.</p> : null}
            </ul>
          </div>
        </div>
      </CardContent></Card>

      <div className="grid gap-4 md:grid-cols-2">
        <ListCard title="Recommended improvements" items={result.recommendations} />
        <ListCard title="Keywords to consider" items={result.keywords.recommended} />
      </div>
      <p className="text-xs text-muted-foreground">This is an estimate based on resume text and a local occupation-linked taxonomy; it does not guarantee an employer’s screening outcome.</p>
    </div>
  );
}

function ListCard({ title, items }: { title: string; items: string[] }) {
  return (
    <Card><CardContent className="p-5">
      <h2 className="text-sm font-semibold">{title}</h2>
      {items.length === 0 ? <p className="mt-2 text-xs text-muted-foreground">Nothing to show.</p> : (
        <ul className="mt-3 space-y-2">
          {items.map((item, index) => <li key={`${index}-${item}`} className="flex gap-2 text-sm leading-relaxed text-muted-foreground"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />{item}</li>)}
        </ul>
      )}
    </CardContent></Card>
  );
}