import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/history")({
  head: () => ({
    meta: [
      { title: "Analysis History — ResumeAI" },
      { name: "description", content: "Every resume analysis you have run, with ATS scores over time." },
      { property: "og:title", content: "Analysis History — ResumeAI" },
      { property: "og:description", content: "Review past ATS scores and job matches." },
    ],
  }),
  component: HistoryPage,
});

function HistoryPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["analyses"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("analyses")
        .select("id, job_title, company, ats_score, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="text-2xl font-bold sm:text-3xl">Analysis History</h1>

      {isLoading ? (
        <Skeleton className="h-40 w-full" />
      ) : (data?.length ?? 0) === 0 ? (
        <Card>
          <CardContent className="p-10 text-center">
            <p className="text-sm text-muted-foreground">No analyses yet.</p>
            <Button asChild className="mt-5 gradient-brand border-0">
              <Link to="/resumes/upload">Run your first analysis</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {data?.map((a) => (
            <Link key={a.id} to="/analysis/$id" params={{ id: a.id }}>
              <Card className="transition-colors hover:border-primary/50">
                <CardContent className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {a.job_title || "General analysis"}
                      {a.company ? <span className="text-muted-foreground"> · {a.company}</span> : null}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(a.created_at as string).toLocaleString()}
                    </p>
                  </div>
                  <span className="text-lg font-bold tabular-nums">{a.ats_score ?? 0}</span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
