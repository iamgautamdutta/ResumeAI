import { Sparkles, TrendingUp } from "lucide-react";

import { ScoreRing } from "@/components/score-ring";
import { Badge } from "@/components/ui/badge";

const skills = ["Python", "SQL", "TensorFlow", "React", "Docker"];
const missing = ["AWS", "Kubernetes"];

export function DashboardPreview() {
  return (
    <div className="surface-panel w-full max-w-xl p-5 shadow-glow sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Analysis preview
          </p>
          <p className="mt-1 text-sm font-semibold">Machine Learning Engineer</p>
        </div>
        <Badge variant="secondary" className="gap-1">
          <TrendingUp className="size-3" /> Excellent
        </Badge>
      </div>

      <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
        <ScoreRing score={87} size={132} label="ATS score" />
        <div className="flex-1 space-y-3">
          {[
            { label: "Keyword match", value: 90 },
            { label: "Skills match", value: 84 },
            { label: "Experience", value: 88 },
            { label: "Structure", value: 95 },
          ].map((row) => (
            <div key={row.label}>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{row.label}</span>
                <span className="font-semibold">{row.value}%</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full gradient-brand" style={{ width: `${row.value}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-border bg-background/40 p-3">
          <p className="text-xs font-semibold text-muted-foreground">Matched skills</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {skills.map((s) => (
              <Badge key={s} variant="outline" className="text-[11px]">
                {s}
              </Badge>
            ))}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-background/40 p-3">
          <p className="text-xs font-semibold text-muted-foreground">Missing skills</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {missing.map((s) => (
              <Badge key={s} variant="destructive" className="text-[11px]">
                {s}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-lg border border-primary/30 bg-primary/10 p-3">
        <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
        <p className="text-xs leading-relaxed text-muted-foreground">
          <span className="font-semibold text-foreground">AI recommendation: </span>
          Add cloud deployment experience to your ML projects and quantify the impact of your
          text-classification pipeline.
        </p>
      </div>
    </div>
  );
}
