import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { recordUploadAuditFn } from "@/lib/audit.functions";
import { analyzeResumeFn, parseResumeFn } from "@/lib/resumeai.functions";

export const Route = createFileRoute("/_authenticated/resumes/upload")({
  head: () => ({
    meta: [
      { title: "Analyze a Resume — ResumeAI" },
      { name: "description", content: "Upload a PDF or DOCX resume and analyze it against a job description." },
      { property: "og:title", content: "Analyze a Resume — ResumeAI" },
      { property: "og:description", content: "Get an ATS score, skill gaps and AI suggestions in seconds." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: UploadPage,
});

const MAX_BYTES = 10 * 1024 * 1024;

function UploadPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const parse = useServerFn(parseResumeFn);
  const analyze = useServerFn(analyzeResumeFn);
  const logUpload = useServerFn(recordUploadAuditFn);
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [step, setStep] = useState<string | null>(null);

  function pick(f: File | undefined) {
    if (!f) return;
    const ok = /\.(pdf|docx)$/i.test(f.name);
    if (!ok) {
      toast.error("Only PDF and DOCX files are supported.");
      return;
    }
    if (f.size > MAX_BYTES) {
      toast.error("File must be 10 MB or smaller.");
      return;
    }
    setFile(f);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !user) {
      toast.error("Choose a resume file first.");
      return;
    }

    try {
      setStep("Uploading resume…");
      const path = `${user.id}/${crypto.randomUUID()}-${file.name.replace(/[^\w.-]/g, "_")}`;
      const { error: upErr } = await supabase.storage.from("resumes").upload(path, file, {
        contentType: file.type || "application/octet-stream",
      });

      if (upErr) throw upErr;

      const { data: row, error: insErr } = await supabase
        .from("resumes")
        .insert({
          user_id: user.id,
          filename: file.name,
          file_path: path,
          file_size: file.size,
          file_type: file.name.toLowerCase().endsWith(".pdf") ? "pdf" : "docx",
        })
        .select("id")
        .single();
      if (insErr) throw insErr;

      await logUpload({
        data: {
          resumeId: row.id,
          filename: file.name,
          fileSize: file.size,
          fileType: file.name.toLowerCase().endsWith(".pdf") ? "pdf" : "docx",
        },
      });

      setStep("Extracting text…");
      await parse({ data: { resumeId: row.id } });

      setStep("Analyzing with AI…");
      const result = (await analyze({
        data: {
          resumeId: row.id,
          jobTitle: jobTitle || undefined,
          company: company || undefined,
          jobDescription: jobDescription || undefined,
        },
      })) as { analysisId?: string; id?: string };

      const id = result.analysisId ?? result.id;
      toast.success("Analysis complete!");
      if (id) navigate({ to: "/analysis/$id", params: { id } });
      else navigate({ to: "/history" });
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Analysis failed. Please try again.");
    } finally {
      setStep(null);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Analyze a resume</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload your resume and optionally paste a job description for targeted matching.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <Card>
          <CardContent className="p-6">
            <div
              role="button"
              tabIndex={0}
              onClick={() => inputRef.current?.click()}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                pick(e.dataTransfer.files?.[0]);
              }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 text-center transition-colors ${
                dragging ? "border-primary bg-primary/10" : "border-border hover:border-primary/60"
              }`}
            >
              <Upload className="size-7 text-primary" />
              <p className="mt-3 text-sm font-medium">
                {file ? file.name : "Drag & drop your resume, or click to browse"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">PDF or DOCX · max 10 MB</p>
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,.docx"
                className="hidden"
                onChange={(e) => pick(e.target.files?.[0])}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-4 p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="jobTitle">Job title (optional)</Label>
                <Input id="jobTitle" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="company">Company (optional)</Label>
                <Input id="company" value={company} onChange={(e) => setCompany(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="jd">Job description (optional)</Label>
              <Textarea
                id="jd"
                rows={8}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the full job description here for keyword and skill matching…"
              />
            </div>
          </CardContent>
        </Card>

        <Button type="submit" size="lg" className="w-full gradient-brand border-0" disabled={Boolean(step)}>
          {step ? (
            <>
              <Loader2 className="size-4 animate-spin" /> {step}
            </>
          ) : (
            "Analyze resume"
          )}
        </Button>
      </form>
    </div>
  );
}
