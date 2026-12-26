import { Link } from "@tanstack/react-router";

import { cn } from "@/lib/utils";

export function ResumeAILogo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-flex size-9 shrink-0 items-center justify-center rounded-xl gradient-brand shadow-glow ring-1 ring-white/20",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path
          d="M6 3.5h7.5L18 8v12.5H6z"
          className="text-primary-foreground"
          strokeLinejoin="round"
        />
        <path d="M13 3.5V8h5" className="text-primary-foreground" strokeLinejoin="round" />
        <path
          d="m8.6 14.4 2.1 2.1 4.3-4.5"
          className="text-primary-foreground"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M9.2 9.6 9.8 8l.6 1.6L12 10.2l-1.6.6-.6 1.6-.6-1.6L7.6 10.2z"
          className="text-primary-foreground"
          fill="currentColor"
          strokeWidth="0.6"
        />
      </svg>
    </span>
  );
}

export function BrandMark({
  to = "/",
  showTagline = false,
}: {
  to?: string;
  showTagline?: boolean;
}) {
  return (
    <Link to={to} className="group flex items-center gap-2.5" aria-label="ResumeAI home">
      <ResumeAILogo className="transition-transform duration-200 group-hover:scale-105" />
      <span className="flex flex-col leading-none">
        <span className="text-lg font-extrabold tracking-tight">
          Resume<span className="text-gradient">AI</span>
        </span>
        {showTagline ? (
          <span className="mt-1 text-[10px] font-medium tracking-wide text-muted-foreground">
            Analyze · Improve · Get Hired
          </span>
        ) : null}
      </span>
    </Link>
  );
}
