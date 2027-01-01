import { useNavigate } from "@tanstack/react-router";
import {
  FileText,
  History,
  LayoutDashboard,
  MessageSquare,
  Moon,
  ScanSearch,
  Search,
  Settings,
  Sun,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { useTheme } from "@/lib/theme-context";

interface PaletteItem {
  id: string;
  label: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
}

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const items = useMemo<PaletteItem[]>(
    () => [
      {
        id: "upload",
        label: "Analyze a resume",
        hint: "Upload PDF/DOCX or paste text",
        icon: ScanSearch,
        action: () => navigate({ to: "/resumes/upload" }),
      },
      {
        id: "dashboard",
        label: "Dashboard",
        hint: "Workspace overview",
        icon: LayoutDashboard,
        action: () => navigate({ to: "/dashboard" }),
      },
      {
        id: "history",
        label: "History & Compare",
        hint: "Saved reports & side-by-side diff",
        icon: History,
        action: () => navigate({ to: "/history" }),
      },
      {
        id: "resumes",
        label: "Resumes",
        hint: "Saved local documents",
        icon: FileText,
        action: () => navigate({ to: "/resumes" }),
      },
      {
        id: "chat",
        label: "Career Assistant",
        hint: "Local coaching chat",
        icon: MessageSquare,
        action: () => navigate({ to: "/chat" }),
      },
      {
        id: "settings",
        label: "Privacy & Backups",
        hint: "Export/import JSON or clear data",
        icon: Settings,
        action: () => navigate({ to: "/settings" }),
      },
      {
        id: "theme",
        label: theme === "dark" ? "Switch to light mode" : "Switch to dark mode",
        hint: "Appearance",
        icon: theme === "dark" ? Sun : Moon,
        action: () => toggleTheme(),
      },
    ],
    [navigate, theme, toggleTheme],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) || item.hint.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  if (!open) return null;

  function run(item: PaletteItem) {
    onOpenChange(false);
    item.action();
  }

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-[#141413]/45 px-4 pt-[14vh] backdrop-blur-[2px]"
      onClick={() => onOpenChange(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Quick navigation"
    >
      <div
        className="paper-sheet w-full max-w-md overflow-hidden rounded-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-[#e4e1d9] px-4 py-3">
          <Search className="size-4 shrink-0 text-[#7a7770]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                onOpenChange(false);
              } else if (event.key === "ArrowDown") {
                event.preventDefault();
                setActive((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setActive((prev) =>
                  filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0,
                );
              } else if (event.key === "Enter" && filtered[active]) {
                event.preventDefault();
                run(filtered[active]);
              }
            }}
            placeholder="Jump to page or action…"
            className="w-full bg-transparent text-[13.5px] text-[#141413] placeholder:text-[#7a7770] focus:outline-none"
          />
          <kbd className="rounded border border-[#e4e1d9] px-1.5 py-0.5 font-mono text-[10px] text-[#7a7770]">
            Esc
          </kbd>
        </div>
        <div className="max-h-72 overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <p className="px-3 py-6 text-center text-[12.5px] text-[#62605a]">
              No matching commands.
            </p>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setActive(idx)}
                onClick={() => run(item)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                  idx === active ? "bg-[#efede6] text-[#141413]" : "text-[#4b4943]"
                }`}
              >
                <item.icon className="size-4 shrink-0 text-[#0f6e56]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-[#141413]">{item.label}</p>
                  <p className="truncate text-[11px] text-[#62605a]">{item.hint}</p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
