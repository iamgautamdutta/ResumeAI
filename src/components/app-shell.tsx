import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bot,
  FileText,
  History,
  LayoutDashboard,
  ScanSearch,
  Settings,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { BrandMark } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { useGuestWorkspace } from "@/lib/guest-context";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, countKey: null },
  { to: "/resumes/upload", label: "Resume analyzer", icon: ScanSearch, countKey: null },
  { to: "/resumes", label: "Resumes", icon: FileText, countKey: "resumes" },
  { to: "/history", label: "History", icon: History, countKey: "analyses" },
  { to: "/chat", label: "Career assistant", icon: Bot, countKey: null },
  { to: "/settings", label: "Settings", icon: Settings, countKey: null },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { workspace, ready } = useGuestWorkspace();

  const isLanding = pathname === "/" || pathname === "";

  if (isLanding) {
    return (
      <div className="relative min-h-screen">
        <div
          className="ambient-grid pointer-events-none fixed inset-0 -z-10 opacity-60"
          aria-hidden="true"
        />
        {children}
      </div>
    );
  }

  const counts = {
    resumes: ready ? workspace.resumes.length : 0,
    analyses: ready ? workspace.analyses.length : 0,
  };

  function isNavActive(to: string) {
    if (to === "/resumes") {
      return pathname === "/resumes" || pathname === "/resumes/";
    }
    return pathname === to || pathname.startsWith(`${to}/`);
  }

  return (
    <div className="relative min-h-screen lg:flex">
      {/* Subtle ambient background grid */}
      <div
        className="ambient-grid pointer-events-none fixed inset-0 -z-10 opacity-70"
        aria-hidden="true"
      />

      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[268px] shrink-0 flex-col border-r border-sidebar-border bg-sidebar p-4 backdrop-blur-xl lg:flex">
        <div className="px-1.5 pt-1">
          <BrandMark to="/" showTagline />
        </div>

        <Button
          asChild
          size="sm"
          className="mt-6 w-full justify-center gap-2 rounded-xl gradient-brand border-0 text-white shadow-glow transition-transform duration-200 hover:scale-[1.015] hover:opacity-95"
        >
          <Link to="/resumes/upload">
            <Sparkles className="size-3.5" />
            New Analysis
          </Link>
        </Button>

        <div className="mt-6 px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/75">
          Workspace
        </div>

        <nav className="mt-2 flex flex-1 flex-col gap-1" aria-label="Main">
          {NAV.map((item) => {
            const active = isNavActive(item.to);
            const count = item.countKey ? counts[item.countKey] : 0;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "group relative flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150",
                  active
                    ? "bg-sidebar-accent text-foreground ring-1 ring-primary/30"
                    : "text-muted-foreground hover:bg-white/[0.045] hover:text-foreground",
                )}
              >
                {active ? (
                  <span
                    className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full gradient-brand"
                    aria-hidden="true"
                  />
                ) : null}
                <span className="flex items-center gap-3">
                  <item.icon
                    className={cn(
                      "size-4 shrink-0 transition-colors",
                      active ? "text-primary" : "text-muted-foreground group-hover:text-foreground",
                    )}
                  />
                  {item.label}
                </span>
                {count > 0 ? (
                  <span className="rounded-full bg-white/[0.08] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-foreground/85">
                    {count}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Privacy badge */}
        <div className="mt-4 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
            </span>
            Private Mode Active
            <ShieldCheck className="ml-auto size-3.5 text-emerald-400" />
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
            Parsing &amp; scoring run locally in your browser. Zero files leave your device.
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        {/* Mobile Header */}
        <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-background/80 px-4 py-3 backdrop-blur-xl lg:hidden">
          <div className="flex items-center justify-between gap-2">
            <BrandMark to="/" />
            <Button
              asChild
              size="sm"
              className="rounded-xl gradient-brand border-0 text-white shadow-glow"
            >
              <Link to="/resumes/upload">
                <Sparkles className="size-3.5" />
                Analyze
              </Link>
            </Button>
          </div>
          <nav className="mt-3 flex gap-1.5 overflow-x-auto pb-0.5" aria-label="Main">
            {NAV.map((item) => {
              const active = isNavActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "bg-primary/15 text-foreground ring-1 ring-primary/30"
                      : "text-muted-foreground hover:bg-white/[0.05] hover:text-foreground",
                  )}
                >
                  <item.icon className={cn("size-3.5", active ? "text-primary" : "")} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
          {children}
        </main>
      </div>
    </div>
  );
}
