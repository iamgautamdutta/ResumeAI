import { useId } from "react";

import { scoreBand } from "@/lib/analysis-types";
import { cn } from "@/lib/utils";

interface Props {
  score: number;
  size?: number;
  label?: string;
  className?: string;
}

export function ScoreRing({ score, size = 168, label = "ATS score", className }: Props) {
  const gradId = useId().replace(/:/g, "");
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const stroke = size < 120 ? 8 : 12;
  const radius = (size - stroke - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const band = scoreBand(clamped);

  const palette =
    band.tone === "excellent"
      ? { from: "#34d399", to: "#22d3ee", text: "var(--success)", glow: "rgba(52, 211, 153, 0.35)" }
      : band.tone === "good"
        ? { from: "#6366f1", to: "#a855f7", text: "var(--primary)", glow: "rgba(129, 140, 248, 0.38)" }
        : band.tone === "warn"
          ? { from: "#fbbf24", to: "#fb923c", text: "var(--warning)", glow: "rgba(251, 191, 36, 0.32)" }
          : { from: "#f87171", to: "#e11d48", text: "var(--destructive)", glow: "rgba(248, 113, 113, 0.3)" };

  return (
    <div
      className={cn("relative inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${label}: ${clamped} out of 100 — ${band.label}`}
    >
      {/* Subtle radial glow behind score ring */}
      <div
        className="pointer-events-none absolute inset-4 rounded-full opacity-50 blur-2xl"
        style={{ background: clamped > 0 ? palette.glow : "rgba(99, 102, 241, 0.14)" }}
      />
      <svg width={size} height={size} className="relative -rotate-90 overflow-visible">
        <defs>
          <linearGradient id={`score-grad-${gradId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.from} />
            <stop offset="100%" stopColor={palette.to} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="oklch(1 0 0 / 0.08)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#score-grad-${gradId})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: "stroke-dashoffset 800ms cubic-bezier(0.22, 1, 0.36, 1)",
            filter: clamped > 0 ? `drop-shadow(0 0 8px ${palette.glow})` : undefined,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="font-extrabold tracking-tight tabular-nums"
          style={{ fontSize: Math.round(size / 3.9), lineHeight: 1 }}
        >
          {clamped}
        </span>
        <span className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          / 100
        </span>
        <span
          className="mt-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wide"
          style={{
            color: palette.text,
            background: "oklch(1 0 0 / 0.06)",
            border: "1px solid oklch(1 0 0 / 0.09)",
          }}
        >
          {band.label}
        </span>
      </div>
    </div>
  );
}
