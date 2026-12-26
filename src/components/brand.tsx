import { Link } from "@tanstack/react-router";

import { cn } from "@/lib/utils";

export function ResumeAILogo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-[#141413] text-[#faf9f6]",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M6 3.5h7.5L18 8v12.5H6z" strokeLinejoin="round" />
        <path d="M13 3.5V8h5" strokeLinejoin="round" />
        <path
          d="m8.8 14.5 2 2 4.2-4.3"
          stroke="#4ade80"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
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
      <ResumeAILogo />
      <span className="flex flex-col leading-none">
        <span className="text-[15px] font-semibold tracking-tight text-[#141413]">
          Resume<span className="text-[#0f6e56]">AI</span>
        </span>
        {showTagline ? (
          <span className="mt-1 text-[10px] font-medium text-[#62605a]">
            Local resume review
          </span>
        ) : null}
      </span>
    </Link>
  );
}
