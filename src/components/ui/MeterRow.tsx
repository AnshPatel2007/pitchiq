"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface MeterRowProps {
  label: string;
  /** Numeric value driving the bar width */
  value: number;
  /** Value at which the bar is full */
  max?: number;
  /** Text shown at the right edge; defaults to `${value}%` */
  display?: string;
  /** Small colored tag next to the display value (e.g. which team a factor favors) */
  tag?: { label: string; color: string };
  color?: string;
  description?: string;
  delay?: number;
  className?: string;
}

// The one way we render "label + horizontal meter + value" — factors, pitch
// ratings, venue splits and confidence breakdowns all share this anatomy.
export function MeterRow({
  label,
  value,
  max = 100,
  display,
  tag,
  color = "var(--aqx-chart-blue)",
  description,
  delay = 0,
  className,
}: MeterRowProps) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));

  return (
    <div className={cn("mb-4 last:mb-0", className)}>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-aqx-text">{label}</span>
        <span className="flex items-center gap-2">
          {tag && (
            <span className="text-[11px] font-medium" style={{ color: tag.color }}>
              {tag.label}
            </span>
          )}
          <span className="text-sm font-semibold tabular-nums text-aqx-text">
            {display ?? `${value}%`}
          </span>
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-aqx-card">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.7, delay, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
      {description && <p className="mt-1 text-xs text-aqx-text-muted">{description}</p>}
    </div>
  );
}
