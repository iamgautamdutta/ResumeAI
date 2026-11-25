import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Bot, FileText, ScanSearch, TrendingUp } from "lucide-react";

import { ScoreRing } from "@/components/score-ring";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { dashboardStatsFn } from "@/lib/resumeai.functions";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — ResumeAI" },
      { name: "description", content: "Your resume scores, recent analyses and career progress." },
      { property: "og:title", content: "Dashboard — ResumeAI" },
      { property: "og:description", content: "Track ATS scores and resume improvements over time." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const getStats = useServerFn(dashboardStatsFn);
  const { data, isLoading } = useQuery({ queryKey: ["dashboard-stats"], queryFn: () => getStats() });

  const stats = data as
    | {
        resumeCount?: number;
        analysisCount?: number;
        averageScore?: number;
        latestScore?: number;
        recent?: { id: string; jobTitle?: string | null; score?: number; createdAt?: string }[];
      }
    | undefined;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your resume health at a glance.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild className="gradient-brand border-0">
            <Link to="/resumes/upload">
              <ScanSearch className="size-4" /> New analysis
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/chat">
              <Bot className="size-4" /> Ask assistant
            </Link>
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Resumes" value={stats?.resumeCount ?? 0} icon={FileText} />
          <StatCard label="Analyses" value={stats?.analysisCount ?? 0} icon={ScanSearch} />
          <StatCard label="Average ATS" value={stats?.averageScore ?? 0} icon={TrendingUp} suffix="/100" />
          <StatCard label="Latest ATS" value={stats?.latestScore ?? 0} icon={TrendingUp} suffix="/100" />
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="flex flex-col items-center p-6">
            <h2 className="self-start text-sm font-semibold">Latest ATS score</h2>
            <div className="py-4">
              <ScoreRing score={stats?.latestScore ?? 0} />
            </div>
            <p className="text-center text-xs text-muted-foreground">
              Estimated compatibility based on keywords, skills, experience and structure.
            </p>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Recent analyses</h2>
              <Link to="/history" className="text-xs text-primary hover:underline">
                View all
              </Link>
            </div>
            <div className="mt-4 space-y-2">
              {(stats?.recent ?? []).length === 0 ? (
                <div className="rounded-lg border border-dashed border-border p-8 text-center">
                  <p className="text-sm text-muted-foreground">No analyses yet.</p>
                  <Button asChild size="sm" className="mt-4 gradient-brand border-0">
                    <Link to="/resumes/upload">Analyze your first resume</Link>
                  </Button>
                </div>
              ) : (
                stats?.recent?.map((r) => (
                  <Link
                    key={r.id}
                    to="/analysis/$id"
                    params={{ id: r.id }}
                    className="flex items-center justify-between rounded-lg border border-border p-3 transition-colors hover:border-primary/50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{r.jobTitle || "General analysis"}</p>
                      <p className="text-xs text-muted-foreground">
                        {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : ""}
                      </p>
                    </div>
                    <span className="text-sm font-bold tabular-nums">{r.score ?? 0}</span>
                  </Link>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  suffix,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  suffix?: string;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
          <Icon className="size-4 text-primary" />
        </div>
        <p className="mt-3 text-3xl font-extrabold tabular-nums">
          {value}
          {suffix ? <span className="text-sm font-medium text-muted-foreground">{suffix}</span> : null}
        </p>
      </CardContent>
    </Card>
  );
}
