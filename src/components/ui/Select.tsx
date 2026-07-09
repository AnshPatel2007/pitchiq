"use client";

import { ChevronDown, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

interface Option {
  value: string;
  label: string;
}

interface SelectProps {
  label?: string;
  value: string;
  options: Option[];
  onChange: (v: string) => void;
  hint?: string;
  className?: string;
}

// Styled select — native element underneath for reliability, custom chrome on top.
export function Select({ label, value, options, onChange, hint, className }: SelectProps) {
  return (
    <div className={className}>
      {label && (
        <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-aqx-text-muted">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none rounded-lg border border-aqx-border bg-aqx-surface px-3 py-2.5 pr-9 text-sm text-aqx-text transition-colors hover:border-aqx-text-muted/40 focus:border-aqx-accent focus:outline-none"
          suppressHydrationWarning
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-aqx-text-muted" />
      </div>
      {hint && <p className="mt-1 text-[11px] text-aqx-text-muted">{hint}</p>}
    </div>
  );
}

// Read-only counterpart for values determined by data, not the user.
export function LockedField({
  label,
  value,
  hint,
  className,
}: {
  label: string;
  value: string;
  hint?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-aqx-text-muted">
        {label}
      </label>
      <div
        className={cn(
          "flex w-full items-center gap-2 rounded-lg border border-dashed border-aqx-border bg-aqx-bg/50 px-3 py-2.5 text-sm text-aqx-text-secondary"
        )}
      >
        <Lock className="h-3.5 w-3.5 shrink-0 text-aqx-text-muted" />
        <span className="truncate">{value}</span>
      </div>
      {hint && <p className="mt-1 text-[11px] text-aqx-text-muted">{hint}</p>}
    </div>
  );
}
