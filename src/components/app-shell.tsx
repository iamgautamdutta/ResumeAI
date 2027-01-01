import { Link, useRouterState } from "@tanstack/react-router";
import {
  FileText,
  History,
  LayoutDashboard,
  MessageSquare,
  Plus,
  ScanSearch,
  Search,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState } from "react";

import { BrandMark } from "@/components/brand";
import { CommandPalette } from "@/components/command-palette";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { useGuestWorkspace } from "@/lib/guest-context";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, countKey: null },
  { to: "/resumes/upload", label: "Analyzer", icon: ScanSearch, countKey: null },
  { to: "/resumes", label: "Resumes", icon: FileText, countKey: "resumes" },
  { to: "/history", label: "History", icon: History, countKey: "analyses" },
  { to: "/chat", label: "Assistant", icon: MessageSquare, countKey: null },
  { to: "/settings", label: "Privacy", icon: Settings, countKey: null },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { workspace, ready } = useGuestWorkspace();
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const isLanding = pathname === "/" || pathname === "";

  if (isLanding) {
    return (
      <div className="min-h-screen bg-[#f8f7f3] text-[#141413]">
        {children}
        <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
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
    <div className="min-h-screen bg-[#f8f7f3] text-[#141413] lg:flex">
      {/* Desktop Left Rail */}
      <aside className="no-print sticky top-0 hidden h-screen w-[240px] shrink-0 flex-col border-r border-[#e4e1d9] bg-[#f3f1eb] px-3.5 py-5 lg:flex">
        <div className="px-2">
          <BrandMark to="/" showTagline />
        </div>

        <Button
          asChild
          size="sm"
          className="brand-button mt-6 h-9 w-full justify-center gap-1.5 rounded-md border-0 text-[13px] font-medium"
        >
          <Link to="/resumes/upload">
            <Plus className="size-3.5" />
            New check
          </Link>
        </Button>

        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="mt-2.5 flex h-8 w-full items-center justify-between rounded-md border border-[#e0ddd4] bg-white px-2.5 text-[12px] text-[#62605a] transition-colors hover:border-[#0f6e56] hover:text-[#141413]"
        >
          <span className="flex items-center gap-2">
            <Search className="size-3.5" />
            Quick jump…
          </span>
          <kbd className="rounded border border-[#e4e1d9] px-1 font-mono text-[10px]">⌘K</kbd>
        </button>

        <nav className="mt-6 flex flex-1 flex-col gap-0.5" aria-label="Workspace">
          {NAV.map((item) => {
            const active = isNavActive(item.to);
            const count = item.countKey ? counts[item.countKey] : 0;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex items-center justify-between rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors",
                  active
                    ? "bg-white text-[#141413] shadow-[0_1px_2px_rgba(20,20,19,0.06)] ring-1 ring-[#e4e1d9]"
                    : "text-[#5c5a54] hover:bg-[#eae7df] hover:text-[#141413]",
                )}
              >
                <span className="flex items-center gap-2.5">
                  <item.icon
                    className={cn("size-4 shrink-0", active ? "text-[#0f6e56]" : "text-[#7a7770]")}
                  />
                  {item.label}
                </span>
                {count > 0 ? (
                  <span className="font-mono text-[11px] tabular-nums text-[#62605a]">{count}</span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-[#e0ddd4] pt-4 text-[11px] leading-relaxed text-[#62605a]">
          <ThemeToggle showLabel className="w-full justify-start" />
          <div>
            <div className="flex items-center gap-1.5 font-medium text-[#141413]">
              <ShieldCheck className="size-3.5 text-[#0f6e56]" />
              Stored locally
            </div>
            <p className="mt-1">Files are parsed in your browser and never uploaded.</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 border-b border-[#e4e1d9] bg-[#f8f7f3]/95 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between gap-2">
            <BrandMark to="/" />
            <div className="flex items-center gap-2">
              <ThemeToggle className="h-8 w-8" />
              <Button asChild size="sm" className="brand-button h-8 rounded-md px-3 text-xs font-medium">
                <Link to="/resumes/upload">
                  <Plus className="size-3.5" />
                  New check
                </Link>
              </Button>
            </div>
          </div>
          <nav className="mt-3 flex gap-1 overflow-x-auto pb-0.5" aria-label="Workspace">
            {NAV.map((item) => {
              const active = isNavActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "bg-white text-[#141413] ring-1 ring-[#e4e1d9]"
                      : "text-[#5c5a54] hover:text-[#141413]",
                  )}
                >
                  <item.icon className="size-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
          {children}
        </main>
      </div>
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  );
}
