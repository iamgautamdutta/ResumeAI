import { createFileRoute } from "@tanstack/react-router";
import { Download, ShieldCheck, Trash2, Upload } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useGuestWorkspace } from "@/lib/guest-context";
import { parseGuestWorkspaceJson } from "@/lib/guest-store";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Privacy & Settings — ResumeAI" },
      { name: "description", content: "Manage resume data saved on this browser." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { workspace, ready, replaceWorkspace, clearWorkspace } = useGuestWorkspace();
  const [confirmClear, setConfirmClear] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function exportBackup() {
    const blob = new Blob([JSON.stringify(workspace, null, 2)], {
      type: "application/json;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `resumeai-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Workspace backup downloaded.");
  }

  async function importBackup(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const raw = await file.text();
      const parsed = parseGuestWorkspaceJson(raw);
      if (!parsed) {
        toast.error("That file is not a valid ResumeAI backup.");
        return;
      }
      if (!replaceWorkspace(parsed)) {
        toast.error("This browser could not save the imported backup.");
        return;
      }
      toast.success(
        `Restored ${parsed.resumes.length} resume(s), ${parsed.analyses.length} report(s), and ${parsed.messages.length} message(s).`,
      );
    } catch {
      toast.error("Could not read backup file.");
    }
  }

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
    <div className="max-w-2xl space-y-7">
      <div className="border-b border-[#e4e1d9] pb-6">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#62605a]">
          Data
        </p>
        <h1 className="font-display mt-1.5 text-[2.25rem] leading-none text-[#141413] sm:text-[2.6rem]">
          Privacy &amp; storage
        </h1>
        <p className="mt-2 text-[14px] text-[#5c5a54]">
          No account is required. Everything stays on this device unless you export or clear it.
        </p>
      </div>

      <div className="paper-card divide-y divide-[#ece9e1] rounded-lg">
        <div className="flex items-start gap-3.5 p-6">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#0f6e56]" />
          <div>
            <h2 className="text-[14px] font-semibold text-[#141413]">Local-only processing</h2>
            <p className="mt-1 text-[13px] leading-relaxed text-[#5c5a54]">
              Resume parsing, ATS scoring, reports, and chat history stay inside this browser’s
              localStorage. Your original PDF or Word file is never uploaded anywhere.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 divide-x divide-[#ece9e1]">
          {[
            { label: "Resumes", value: workspace.resumes.length },
            { label: "Reports", value: workspace.analyses.length },
            { label: "Messages", value: workspace.messages.length },
          ].map((stat) => (
            <div key={stat.label} className="p-5">
              <p className="text-[12px] text-[#62605a]">{stat.label}</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#141413]">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <div className="p-6">
          <h3 className="text-[14px] font-semibold text-[#141413]">Backup &amp; restore</h3>
          <p className="mt-1 text-[12.5px] text-[#62605a]">
            Save a JSON snapshot before clearing cookies or switching browsers, then import it anytime.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={exportBackup}
              className="gap-1.5 rounded-md border-[#d8d4ca] bg-white text-xs font-medium text-[#141413] hover:border-[#0f6e56]"
            >
              <Download className="size-3.5" />
              Export backup (.json)
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="gap-1.5 rounded-md border-[#d8d4ca] bg-white text-xs font-medium text-[#141413] hover:border-[#0f6e56]"
            >
              <Upload className="size-3.5" />
              Import backup
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={(event) => void importBackup(event)}
              className="hidden"
              aria-label="Import workspace backup JSON"
            />
          </div>
        </div>

        <div className="p-6">
          <h3 className="text-[14px] font-semibold text-[#141413]">Clear local data</h3>
          <p className="mt-1 text-[12.5px] text-[#62605a]">
            Delete all saved resume text, reports, and chat messages from this browser.
          </p>

          <div className="mt-4">
            {confirmClear ? (
              <div className="flex flex-wrap items-center gap-2.5 rounded-md border border-[#f0c7c3] bg-[#fdf2f1] p-3">
                <p className="mr-auto text-[12.5px] font-medium text-[#991b1b]">
                  Permanently clear all saved data?
                </p>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={clearData}
                  className="rounded-md text-xs"
                >
                  <Trash2 className="size-3.5" />
                  Clear everything
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmClear(false)}
                  className="rounded-md border-[#d8d4ca] bg-white text-xs text-[#141413]"
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmClear(true)}
                className="gap-1.5 rounded-md border-[#d8d4ca] bg-white text-xs font-medium text-[#141413] hover:border-[#b42318] hover:text-[#b42318]"
              >
                <Trash2 className="size-3.5" />
                Clear saved data
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
