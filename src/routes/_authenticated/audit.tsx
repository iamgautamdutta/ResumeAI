import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Download, ScanSearch, ShieldCheck, Upload } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { listAuditFn } from "@/lib/audit.functions";

export const Route = createFileRoute("/_authenticated/audit")({
  head: () => ({
    meta: [
      { title: "Activity & Audit Log — ResumeAI" },
      {
        name: "description",
        content: "Timestamped record of every resume upload, analysis request and download on your account.",
      },
      { property: "og:title", content: "Activity & Audit Log — ResumeAI" },
      {
        property: "og:description",
        content: "Review every upload, analysis and download made on your ResumeAI account.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuditPage,
});

const LABELS = {
  resume_upload: { label: "Resume upload", icon: Upload },
  analysis_request: { label: "Analysis request", icon: ScanSearch },
  resume_download: { label: "Resume download", icon: Download },
} as const;

function AuditPage() {
  const load = useServerFn(listAuditFn);
  const { data, isLoading } = useQuery({ queryKey: ["audit-logs"], queryFn: () => load({}) });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Activity &amp; audit log</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          An append-only record of every upload, analysis and download on your account.
        </p>
      </div>

      {isLoading ? (
        <Skeleton className="h-40 w-full" />
      ) : (data?.length ?? 0) === 0 ? (
        <Card>
          <CardContent className="p-10 text-center">
            <ShieldCheck className="mx-auto size-8 text-muted-foreground" />
            <p className="mt-3 text-sm text-muted-foreground">No activity recorded yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {data?.map((entry) => {
            const meta = LABELS[entry.action as keyof typeof LABELS] ?? {
              label: entry.action,
              icon: ShieldCheck,
            };
            const details = (entry.details ?? {}) as Record<string, unknown>;
            const filename = typeof details["filename"] === "string" ? details["filename"] : null;
            const jobTitle = typeof details["jobTitle"] === "string" ? details["jobTitle"] : null;
            const score = typeof details["atsScore"] === "number" ? details["atsScore"] : null;
            return (
              <Card key={entry.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <meta.icon className="size-4 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {meta.label}
                        {filename ? ` · ${filename}` : ""}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(entry.created_at).toLocaleString()} · user {entry.user_id.slice(0, 8)}…
                        {jobTitle ? ` · ${jobTitle}` : ""}
                      </p>
                    </div>
                  </div>
                  {score !== null ? <Badge variant="secondary">ATS {score}</Badge> : null}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
