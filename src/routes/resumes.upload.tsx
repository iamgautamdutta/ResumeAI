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
import { useGuestWorkspace } from "@/lib/guest-context";
import { analyzeGuestResumeFn } from "@/lib/guest.functions";

export const Route = createFileRoute("/resumes/upload")({
  head: () => ({
    meta: [
      { title: "Analyze a Resume — ResumeAI" },
      { name: "description", content: "Analyze a PDF or DOCX resume without signing in. Your file stays in your browser." },
      { property: "og:title", content: "Analyze a Resume — ResumeAI" },
      { property: "og:description", content: "Get an ATS score and skill-gap report without creating an account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: UploadPage,
});

const MAX_BYTES = 10 * 1024 * 1024;
const MAX_TEXT_CHARS = 50_000;

function UploadPage() {
  const navigate = useNavigate();
  const { saveAnalysis } = useGuestWorkspace();
  const analyze = useServerFn(analyzeGuestResumeFn);
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [step, setStep] = useState<string | null>(null);

  function pick(candidate: File | undefined) {
    if (!candidate) return;
    if (!/\.(pdf|docx)$/i.test(candidate.name)) {
      toast.error("Choose a PDF or DOCX resume.");
      return;
    }
    if (candidate.size > MAX_BYTES) {
      toast.error("The file must be 10 MB or smaller.");
      return;
    }
    setFile(candidate);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      toast.error("Choose a resume file first.");
      return;
    }

    try {
      setStep("Reading your file in this browser…");
      const { extractDocumentText } = await import("@/lib/resume-parser");
      const fileType = file.name.toLowerCase().endsWith(".pdf") ? "pdf" : "docx";
      const text = await extractDocumentText(await file.arrayBuffer(), fileType);
      if (text.replace(/\s/g, "").length < 80) {
        throw new Error("We couldn't extract enough readable text. Try a text-based PDF or DOCX.");
      }
      if (text.length > MAX_TEXT_CHARS) {
        throw new Error("This document contains too much text to analyze. Please shorten it and try again.");
      }

      setStep("Calculating your score…");
      const { resume, analysis } = await analyze({
        data: {
          filename: file.name,
          resumeText: text,
          jobTitle: jobTitle.trim(),
          company: company.trim(),
          jobDescription: jobDescription.trim(),
        },
      });
      const saved = saveAnalysis(resume, analysis);
      if (saved) toast.success("Your analysis is ready.");
      else toast.info("Your score is ready, but this browser could not save the history.");
      navigate({ to: "/analysis/$id", params: { id: analysis.id } });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Analysis failed. Please try another file.");
    } finally {
      setStep(null);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Resume analyzer</h1>
        <p className="mt-1 text-sm text-muted-foreground">Upload a resume to see an occupation-aware ATS score and practical skill gaps.</p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <Card>
          <CardContent className="p-5 sm:p-6">
            <div
              role="button"
              tabIndex={0}
              aria-label="Choose a PDF or DOCX resume"
              onClick={() => inputRef.current?.click()}
              onKeyDown={(event) => (event.key === "Enter" || event.key === " ") && inputRef.current?.click()}
              onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => { event.preventDefault(); setDragging(false); pick(event.dataTransfer.files?.[0]); }}
              className={`flex min-h-56 cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed p-8 text-center transition-colors ${dragging ? "border-primary bg-primary/10" : "border-border hover:border-primary/60"}`}
            >
              <Upload className="size-8 text-primary" />
              <p className="mt-3 max-w-full break-all text-sm font-medium">{file ? file.name : "Choose or drop your resume"}</p>
              <p className="mt-1 text-xs text-muted-foreground">PDF or DOCX · up to 10 MB · processed in this browser</p>
              <input ref={inputRef} type="file" accept=".pdf,.docx" className="hidden" onChange={(event) => pick(event.target.files?.[0])} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-4 p-5 sm:p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="jobTitle">Target job title</Label>
                <Input id="jobTitle" value={jobTitle} onChange={(event) => setJobTitle(event.target.value)} placeholder="Optional" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="company">Company</Label>
                <Input id="company" value={company} onChange={(event) => setCompany(event.target.value)} placeholder="Optional" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="jobDescription">Job description</Label>
              <Textarea id="jobDescription" rows={7} value={jobDescription} onChange={(event) => setJobDescription(event.target.value)} placeholder="Paste the role description for targeted skill and keyword matching…" />
            </div>
          </CardContent>
        </Card>

        <Button type="submit" size="lg" className="w-full gradient-brand border-0" disabled={Boolean(step)}>
          {step ? <><Loader2 className="size-4 animate-spin" /> {step}</> : "Analyze resume"}
        </Button>
      </form>
      <p className="text-center text-xs text-muted-foreground">The original file is not uploaded or saved. Analysis history stays in this browser.</p>
    </div>
  );
}