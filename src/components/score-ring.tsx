import { scoreBand } from "@/lib/analysis-types";
import { cn } from "@/lib/utils";

interface Props {
  score: number;
  size?: number;
  label?: string;
  className?: string;
}

export function ScoreRing({ score, size = 160, label = "ATS score", className }: Props) {
  const clamped = Math.max(0, Math.min(100, score));
  const stroke = size < 120 ? 8 : 12;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const band = scoreBand(clamped);
  const stopColor =
    band.tone === "excellent"
      ? "var(--success)"
      : band.tone === "good"
        ? "var(--primary)"
        : band.tone === "warn"
          ? "var(--warning)"
          : "var(--destructive)";

  return (
    <div
      className={cn("relative inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${label}: ${clamped} out of 100 — ${band.label}`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--muted)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={stopColor}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 700ms ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-extrabold tabular-nums" style={{ fontSize: size / 4.4 }}>
          {clamped}
        </span>
        <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          / 100
        </span>
        <span className="mt-1 text-[11px] font-semibold" style={{ color: stopColor }}>
          {band.label}
        </span>
      </div>
    </div>
  );
}
