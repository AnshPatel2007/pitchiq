"use client";

import { cn } from "@/lib/utils";

interface TabBarProps {
  tabs: string[];
  activeTab: string;
  onTabChange: (tab: string) => void;
  className?: string;
}

// Segmented control — one bordered track, filled active segment.
export function TabBar({ tabs, activeTab, onTabChange, className }: TabBarProps) {
  return (
    <div
      className={cn(
        "inline-flex max-w-full flex-wrap gap-1 rounded-lg border border-aqx-border bg-aqx-surface p-1",
        className
      )}
    >
      {tabs.map((tab) => (
        <button
          key={tab}
          suppressHydrationWarning
          onClick={() => onTabChange(tab)}
          className={cn(
            "rounded-md px-3.5 py-1.5 text-[13px] font-medium transition-colors",
            activeTab === tab
              ? "bg-aqx-accent text-white shadow-sm"
              : "text-aqx-text-muted hover:bg-aqx-hover hover:text-aqx-text-secondary"
          )}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}
