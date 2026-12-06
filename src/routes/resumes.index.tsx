import { Link, createFileRoute } from "@tanstack/react-router";
import { FileText, ScanSearch } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useGuestWorkspace } from "@/lib/guest-context";

export const Route = createFileRoute("/resumes/")({
  head: () => ({
    meta: [
      { title: "Resumes — ResumeAI" },
      { name: "description", content: "Review resume text that you chose to save in this browser." },
      { property: "og:title", content: "Resumes — ResumeAI" },
      { property: "og:description", content: "Your locally saved resume records." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResumesPage,
});

function ResumesPage() {
  const { workspace, ready } = useGuestWorkspace();
  if (!ready) return null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Saved resumes</h1>
          <p className="mt-1 text-sm text-muted-foreground">Extracted resume details saved on this browser.</p>
        </div>
        <Button asChild className="gradient-brand border-0"><Link to="/resumes/upload"><ScanSearch className="size-4" /> Analyze</Link></Button>
      </div>

      {workspace.resumes.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center">
            <FileText className="mx-auto size-8 text-muted-foreground" />
            <p className="mt-3 text-sm text-muted-foreground">No resume details saved yet.</p>
            <Button asChild className="mt-5 gradient-brand border-0"><Link to="/resumes/upload">Choose a resume</Link></Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {workspace.resumes.map((resume) => {
            const latest = workspace.analyses.find((analysis) => analysis.resumeId === resume.id);
            return (
              <Card key={resume.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <FileText className="size-4 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <p className="break-all text-sm font-medium">{resume.filename}</p>
                      <p className="text-xs text-muted-foreground">{new Date(resume.createdAt).toLocaleString()} · PDF text kept on this device</p>
                    </div>
                  </div>
                  {latest ? (
                    <Button asChild variant="outline" size="sm"><Link to="/analysis/$id" params={{ id: latest.id }}>View score {latest.scores.ats}</Link></Button>
                  ) : null}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}