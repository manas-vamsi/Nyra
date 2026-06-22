"use client";

import { useState } from "react";
import { Brain, CalendarDays, FolderOpen, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import MemoryPanel from "@/components/voice/MemoryPanel";
import CalendarPanel from "@/components/voice/CalendarPanel";
import FilesPanel from "@/components/voice/FilesPanel";
import SearchPanel from "@/components/voice/SearchPanel";

type Tab = "memory" | "calendar" | "files" | "search";

const TABS: { id: Tab; label: string; icon: typeof Brain }[] = [
  { id: "memory", label: "Memory", icon: Brain },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "files", label: "Files", icon: FolderOpen },
  { id: "search", label: "Search", icon: Search },
];

export default function ToolsSidebar({ agentName = "Riya" }: { agentName?: string }) {
  const [tab, setTab] = useState<Tab>("memory");

  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-4 sm:p-6">
      <div
        role="tablist"
        aria-label="Tools"
        className="mb-5 flex gap-1 rounded-2xl border border-white/10 bg-white/[0.02] p-1"
      >
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-medium transition-colors sm:text-sm",
                active
                  ? "bg-gradient-to-tr from-violet/25 to-iris/20 text-ink"
                  : "text-ink-dim hover:text-ink",
              )}
            >
              <Icon className={cn("h-4 w-4", active ? "text-cyan" : "text-ink-mute")} />
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "memory" && <MemoryPanel agentName={agentName} />}
      {tab === "calendar" && <CalendarPanel agentName={agentName} />}
      {tab === "files" && <FilesPanel />}
      {tab === "search" && <SearchPanel />}
    </div>
  );
}
