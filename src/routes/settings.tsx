import { createFileRoute } from "@tanstack/react-router";
import { Database, ShieldCheck, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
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
    <div className="mx-auto max-w-2xl space-y-6 animate-fade-up">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
          Controls
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
          Privacy and settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          No account or sign-in required. You own everything stored here.
        </p>
      </div>

      <div className="glass-card rounded-2xl p-6 space-y-5">
        <div className="flex items-start gap-3.5">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/25">
            <ShieldCheck className="size-5" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-foreground">Local-only processing</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Resume text extraction, ATS scoring, reports, and chat stay inside this browser. Your
              original PDF or DOCX file is never uploaded to any external server.
            </p>
          </div>
        </div>

        <div className="grid gap-3 border-t border-white/[0.08] pt-5 sm:grid-cols-3">
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5">
            <p className="text-[11px] font-medium text-muted-foreground">Resumes</p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums">{workspace.resumes.length}</p>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5">
            <p className="text-[11px] font-medium text-muted-foreground">Analyses</p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums">
              {workspace.analyses.length}
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5">
            <p className="text-[11px] font-medium text-muted-foreground">Chat messages</p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums">
              {workspace.messages.length}
            </p>
          </div>
        </div>

        <div className="border-t border-white/[0.08] pt-5">
          <div className="flex items-start gap-3">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-muted-foreground">
              <Database className="size-4" />
            </span>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-foreground">Reset local workspace</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Remove all saved resume profiles, ATS reports, and assistant messages from this
                browser.
              </p>

              <div className="mt-4">
                {confirmClear ? (
                  <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3">
                    <p className="mr-auto text-xs font-medium text-foreground">
                      Clear everything permanently?
                    </p>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={clearData}
                      className="rounded-lg"
                    >
                      <Trash2 className="size-3.5" />
                      Yes, clear all
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setConfirmClear(false)}
                      className="rounded-lg border-white/15 bg-white/[0.05]"
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setConfirmClear(true)}
                    className="gap-1.5 rounded-xl border-white/15 bg-white/[0.04] hover:border-destructive/40 hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                    Clear saved data
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
