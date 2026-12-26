import { scoreBand } from "@/lib/analysis-types";
import { useTheme } from "@/lib/theme-context";
import { cn } from "@/lib/utils";

interface Props {
  score: number;
  size?: number;
  label?: string;
  className?: string;
}

export function ScoreRing({ score, size = 156, label = "ATS score", className }: Props) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const stroke = size < 120 ? 6 : 8;
  const radius = (size - stroke - 4) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const band = scoreBand(clamped);

  const color =
    band.tone === "excellent" || band.tone === "good"
      ? isDark
        ? "#34d399"
        : "#0f6e56"
      : band.tone === "warn"
        ? isDark
          ? "#fbbf24"
          : "#b45309"
        : isDark
          ? "#f87171"
          : "#b42318";

  const pillBg =
    band.tone === "excellent" || band.tone === "good"
      ? "bg-[#e7f3ef] text-[#0b5643]"
      : band.tone === "warn"
        ? "bg-[#fef3e2] text-[#92400e]"
        : "bg-[#fdecec] text-[#991b1b]";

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
          stroke={isDark ? "#2f2f2a" : "#ece9e1"}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="butt"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 650ms cubic-bezier(0.22, 1, 0.36, 1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="font-mono font-semibold tracking-tight text-[#141413] tabular-nums"
          style={{ fontSize: Math.round(size / 3.8), lineHeight: 1 }}
        >
          {clamped}
        </span>
        <span className="mt-1 font-mono text-[10px] font-medium uppercase tracking-widest text-[#77746d]">
          of 100
        </span>
        <span className={cn("mt-2 rounded px-2 py-0.5 text-[10px] font-medium", pillBg)}>
          {band.label}
        </span>
      </div>
    </div>
  );
}
