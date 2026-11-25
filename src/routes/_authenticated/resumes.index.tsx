import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Download, FileText, Upload } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { resumeDownloadUrlFn } from "@/lib/audit.functions";

export const Route = createFileRoute("/_authenticated/resumes/")({
  head: () => ({
    meta: [
      { title: "My Resumes — ResumeAI" },
      { name: "description", content: "All resumes you have uploaded to ResumeAI." },
      { property: "og:title", content: "My Resumes — ResumeAI" },
      { property: "og:description", content: "Manage and re-analyze your uploaded resumes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResumesPage,
});

function ResumesPage() {
  const getDownload = useServerFn(resumeDownloadUrlFn);
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["resumes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("resumes")
        .select("id, filename, file_path, parsed_text, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  async function download(resumeId: string) {
    setBusyId(resumeId);
    try {
      const { url } = await getDownload({ data: { resumeId } });
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not download this resume.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold sm:text-3xl">My Resumes</h1>
        <Button asChild className="gradient-brand border-0">
          <Link to="/resumes/upload">
            <Upload className="size-4" /> Upload
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <Skeleton className="h-40 w-full" />
      ) : (data?.length ?? 0) === 0 ? (
        <Card>
          <CardContent className="p-10 text-center">
            <FileText className="mx-auto size-8 text-muted-foreground" />
            <p className="mt-3 text-sm text-muted-foreground">You haven't uploaded a resume yet.</p>
            <Button asChild className="mt-5 gradient-brand border-0">
              <Link to="/resumes/upload">Upload your resume</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {data?.map((r) => (
            <Card key={r.id}>
              <CardContent className="flex items-center justify-between gap-3 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <FileText className="size-4 shrink-0 text-primary" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{r.filename}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(r.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant={r.parsed_text ? "secondary" : "outline"}>
                    {r.parsed_text ? "parsed" : "pending"}
                  </Badge>
                  {r.file_path ? (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busyId === r.id}
                      onClick={() => download(r.id)}
                    >
                      <Download className="size-4" />
                      <span className="sr-only sm:not-sr-only">Download</span>
                    </Button>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
