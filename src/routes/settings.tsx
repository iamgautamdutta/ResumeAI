import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useGuestWorkspace } from "@/lib/guest-context";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Privacy & Settings — ResumeAI" },
      { name: "description", content: "Manage resume data saved on this browser." },
      { property: "og:title", content: "Privacy & Settings — ResumeAI" },
      { property: "og:description", content: "Control your locally saved ResumeAI history." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { workspace, ready, clearWorkspace } = useGuestWorkspace();
  const [confirmClear, setConfirmClear] = useState(false);

  function clearData() {
    if (!clearWorkspace()) {
      toast.error("This browser could not clear the saved data.");
      return;
    }
    setConfirmClear(false);
    toast.success("Saved data cleared from this browser.");
  }

  if (!ready) return null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Privacy and settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">No account or sign-in is used for guest analysis.</p>
      </div>
      <Card><CardContent className="space-y-4 p-6">
        <div>
          <h2 className="text-sm font-semibold">Your guest workspace</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">Resume text, scores, reports, and chat are stored only in this browser. The original PDF or DOCX is not uploaded or kept. AI replies, when available, use limited resume details without contact information.</p>
          <p className="mt-2 text-xs text-muted-foreground">{workspace.resumes.length} saved {workspace.resumes.length === 1 ? "resume" : "resumes"} · {workspace.analyses.length} saved {workspace.analyses.length === 1 ? "analysis" : "analyses"}</p>
        </div>
        <div className="border-t border-border pt-4">
          {confirmClear ? (
            <div className="space-y-3">
              <p className="text-sm">Clear all resume details, reports, and chat from this browser?</p>
              <div className="flex gap-2">
                <Button variant="destructive" onClick={clearData}>Clear saved data</Button>
                <Button variant="outline" onClick={() => setConfirmClear(false)}>Cancel</Button>
              </div>
            </div>
          ) : (
            <Button variant="outline" onClick={() => setConfirmClear(true)}>Clear saved data</Button>
          )}
        </div>
      </CardContent></Card>
    </div>
  );
}