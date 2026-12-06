import { Link, createFileRoute } from "@tanstack/react-router";
import { Bot, FileText, ScanSearch, TrendingUp } from "lucide-react";

import { ScoreRing } from "@/components/score-ring";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useGuestWorkspace } from "@/lib/guest-context";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — ResumeAI" },
      { name: "description", content: "Review your locally saved resume analyses and recent ATS scores." },
      { property: "og:title", content: "Dashboard — ResumeAI" },
      { property: "og:description", content: "Your resume analyses and scores, saved in this browser." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { workspace, ready } = useGuestWorkspace();
  const latest = workspace.analyses[0] ?? null;
  const average = workspace.analyses.length
    ? Math.round(workspace.analyses.reduce((total, item) => total + item.scores.ats, 0) / workspace.analyses.length)
    : 0;

  if (!ready) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Resume dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">Your scores and reports saved in this browser.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild className="gradient-brand border-0">
            <Link to="/resumes/upload"><ScanSearch className="size-4" /> Analyze a resume</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/chat"><Bot className="size-4" /> Ask the assistant</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Resumes" value={workspace.resumes.length} icon={FileText} />
        <StatCard label="Analyses" value={workspace.analyses.length} icon={ScanSearch} />
        <StatCard label="Average ATS" value={average} icon={TrendingUp} suffix="/100" />
        <StatCard label="Latest ATS" value={latest?.scores.ats ?? 0} icon={TrendingUp} suffix="/100" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardContent className="flex flex-col items-center p-6">
            <h2 className="self-start text-sm font-semibold">Latest ATS score</h2>
            <div className="py-4"><ScoreRing score={latest?.scores.ats ?? 0} /></div>
            <p className="text-center text-xs text-muted-foreground">Estimated fit from skills, experience, keywords, and resume structure.</p>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold">Recent analyses</h2>
              <Link to="/history" className="text-sm text-primary hover:underline">View history</Link>
            </div>
            {workspace.analyses.length === 0 ? (
              <div className="mt-4 rounded-md border border-dashed border-border p-8 text-center">
                <p className="text-sm text-muted-foreground">No analyses saved yet.</p>
                <Button asChild size="sm" className="mt-4 gradient-brand border-0">
                  <Link to="/resumes/upload">Analyze your first resume</Link>
                </Button>
              </div>
            ) : (
              <div className="mt-4 space-y-2">
                {workspace.analyses.slice(0, 6).map((analysis) => (
                  <Link
                    key={analysis.id}
                    to="/analysis/$id"
                    params={{ id: analysis.id }}
                    className="flex items-center justify-between gap-3 rounded-md border border-border p-3 transition-colors hover:border-primary/50"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{analysis.jobTitle || analysis.filename}</span>
                      <span className="block text-xs text-muted-foreground">{new Date(analysis.createdAt).toLocaleDateString()}</span>
                    </span>
                    <span className="text-sm font-bold tabular-nums">{analysis.scores.ats}</span>
                  </Link>
                ))}
              </div>
            )}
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
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <Icon className="size-4 text-primary" />
        </div>
        <p className="mt-3 text-3xl font-extrabold tabular-nums">{value}{suffix ? <span className="text-sm font-medium text-muted-foreground">{suffix}</span> : null}</p>
      </CardContent>
    </Card>
  );
}