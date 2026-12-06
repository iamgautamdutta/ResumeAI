import { Link, createFileRoute } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useGuestWorkspace } from "@/lib/guest-context";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Analysis History — ResumeAI" },
      { name: "description", content: "Review your resume analyses and ATS scores saved in this browser." },
      { property: "og:title", content: "Analysis History — ResumeAI" },
      { property: "og:description", content: "Your saved resume reports and score history." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HistoryPage,
});

function HistoryPage() {
  const { workspace, ready } = useGuestWorkspace();
  if (!ready) return null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Analysis history</h1>
        <p className="mt-1 text-sm text-muted-foreground">Reports saved only in this browser.</p>
      </div>
      {workspace.analyses.length === 0 ? (
        <Card><CardContent className="p-10 text-center">
          <p className="text-sm text-muted-foreground">No analyses saved yet.</p>
          <Button asChild className="mt-5 gradient-brand border-0"><Link to="/resumes/upload">Analyze a resume</Link></Button>
        </CardContent></Card>
      ) : (
        <div className="space-y-2">
          {workspace.analyses.map((analysis) => (
            <Link key={analysis.id} to="/analysis/$id" params={{ id: analysis.id }}>
              <Card className="transition-colors hover:border-primary/50">
                <CardContent className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{analysis.jobTitle || analysis.filename}</p>
                    <p className="text-xs text-muted-foreground">{new Date(analysis.createdAt).toLocaleString()}</p>
                  </div>
                  <span className="text-lg font-bold tabular-nums">{analysis.scores.ats}</span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}