import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { ScoreRing } from "@/components/score-ring";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/analysis/$id")({
  head: () => ({
    meta: [
      { title: "Analysis Report — ResumeAI" },
      { name: "description", content: "Detailed ATS score breakdown, skill gaps and AI recommendations for your resume." },
      { property: "og:title", content: "Analysis Report — ResumeAI" },
      { property: "og:description", content: "See exactly how your resume scores and what to fix next." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AnalysisPage,
});

interface AnalysisResult {
  strengths?: string[];
  weaknesses?: string[];
  suggestions?: string[];
  matchedSkills?: (string | { name?: string })[];
  missingSkills?: { skill?: string; name?: string; reason?: string }[] | string[];
  skillGap?: {
    skill: string;
    why: string;
    priority: "High" | "Medium" | "Low";
    source: "job-description" | "occupation-profile";
  }[];
  occupationMatch?: {
    name: string;
    code: string;
    titleSimilarity: number;
    essentialSkillsMatched: number;
    essentialSkillsTotal: number;
    taxonomyVersion: string;
  } | null;
  missingKeywords?: string[];
  summary?: string;
}

function AnalysisPage() {
  const { id } = Route.useParams();
  const { data, isLoading } = useQuery({
    queryKey: ["analysis", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("analyses").select("*").eq("id", id).single();
      if (error) throw error;
      return data;
    },
  });

  if (isLoading) return <Skeleton className="h-96 w-full max-w-4xl" />;
  if (!data) return <p className="text-sm text-muted-foreground">Analysis not found.</p>;

  const result = (data.analysis_result ?? {}) as AnalysisResult;
  const bars = [
    { label: "Keyword match", value: data.keyword_score },
    { label: "Skills match", value: data.skills_score },
    { label: "Experience", value: data.experience_score },
    { label: "Projects", value: data.project_score },
    { label: "Education", value: data.education_score },
    { label: "Achievements", value: data.achievement_score },
    { label: "Structure", value: data.structure_score },
  ];

  const missing = result.skillGap?.length
    ? result.skillGap.map((gap) => ({
        skill: gap.skill,
        reason: gap.why,
        source: gap.source,
        priority: gap.priority,
      }))
    : (result.missingSkills ?? []).map((item) =>
        typeof item === "string"
          ? { skill: item, reason: undefined, source: undefined, priority: undefined }
          : {
              skill: item.skill ?? item.name ?? "",
              reason: item.reason,
              source: undefined,
              priority: undefined,
            },
      );
  const matched = (result.matchedSkills ?? [])
    .map((skill) => (typeof skill === "string" ? skill : skill.name ?? ""))
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Analysis report</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {new Date(data.created_at as string).toLocaleString()}
          {data.ai_available ? "" : " · AI suggestions unavailable, deterministic scoring only"}
        </p>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center">
          <ScoreRing score={data.ats_score ?? 0} />
          <div className="flex-1 space-y-3">
            {bars.map((b) => (
              <div key={b.label}>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{b.label}</span>
                  <span className="font-semibold tabular-nums">{Math.round(b.value ?? 0)}%</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full gradient-brand" style={{ width: `${b.value ?? 0}%` }} />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {result.summary ? (
        <Card>
          <CardContent className="p-6">
            <h2 className="text-sm font-semibold">Summary</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{result.summary}</p>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <ListCard title="Strengths" items={result.strengths ?? []} />
        <ListCard title="Weaknesses" items={result.weaknesses ?? []} />
      </div>

      <Card>
        <CardContent className="p-6">
          <h2 className="text-sm font-semibold">Skills</h2>
          {result.occupationMatch ? (
            <p className="mt-2 text-xs text-muted-foreground">
              <a
                className="font-medium text-primary underline-offset-4 hover:underline"
                href="https://esco.ec.europa.eu/"
                target="_blank"
                rel="noreferrer"
              >
                ESCO profile
              </a>{" "}
              {result.occupationMatch.name} ({result.occupationMatch.code}) · title similarity{" "}
              {result.occupationMatch.titleSimilarity}% · {result.occupationMatch.essentialSkillsMatched}/
              {result.occupationMatch.essentialSkillsTotal} essential skills found · {result.occupationMatch.taxonomyVersion}
            </p>
          ) : null}
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Matched</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {matched.map((s) => (
                  <Badge key={s} variant="outline">{s}</Badge>
                ))}
                {matched.length === 0 ? (
                  <p className="text-xs text-muted-foreground">None detected.</p>
                ) : null}
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Missing</p>
              <ul className="mt-2 space-y-2">
                {missing.map((m) => (
                  <li key={m.skill} className="text-sm">
                    <Badge variant="destructive">{m.skill}</Badge>
                    {m.source ? (
                      <Badge className="ml-1.5" variant="outline">
                        {m.source === "job-description" ? "Job posting" : "Core role skill"}
                      </Badge>
                    ) : null}
                    {m.priority ? (
                      <span className="ml-2 text-xs text-muted-foreground">{m.priority} priority</span>
                    ) : null}
                    {m.reason ? (
                      <p className="mt-1 text-xs text-muted-foreground">{m.reason}</p>
                    ) : null}
                  </li>
                ))}
                {missing.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No critical gaps found.</p>
                ) : null}
              </ul>
            </div>
          </div>
          {(result.missingKeywords ?? []).length > 0 ? (
            <div className="mt-4">
              <p className="text-xs font-medium text-muted-foreground">Missing keywords from the job description</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {result.missingKeywords?.map((k) => (
                  <Badge key={k} variant="secondary">{k}</Badge>
                ))}
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <ListCard title="AI recommendations" items={result.suggestions ?? []} />
    </div>
  );
}

function ListCard({ title, items }: { title: string; items: string[] }) {
  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="text-sm font-semibold">{title}</h2>
        {items.length === 0 ? (
          <p className="mt-2 text-xs text-muted-foreground">Nothing to show.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {items.map((s, i) => (
              <li key={i} className="flex gap-2 text-sm leading-relaxed text-muted-foreground">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                {s}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
