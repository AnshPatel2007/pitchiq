"use client";

import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { KpiData } from "@/types";
import { useSettings } from "@/lib/SettingsContext";

function AnimatedNumber({ value, decimals = 1 }: { value: number; decimals?: number }) {
  const [display, setDisplay] = useState("0");
  const motionValue = useMotionValue(0);
  const rounded = useTransform(motionValue, (v) => v.toFixed(decimals));

  useEffect(() => {
    const unsub = rounded.on("change", setDisplay);
    const controls = animate(motionValue, value, {
      duration: 1.2,
      ease: "easeOut",
    });
    return () => {
      unsub();
      controls.stop();
    };
  }, [value, motionValue, rounded]);

  return <>{display}</>;
}

const trendIcons = {
  up: TrendingUp,
  down: TrendingDown,
  stable: Minus,
};

const trendStyles = {
  up: "bg-aqx-success/10 text-aqx-success ring-aqx-success/25",
  down: "bg-aqx-danger/10 text-aqx-danger ring-aqx-danger/25",
  stable: "bg-aqx-card text-aqx-text-muted ring-aqx-border",
};

const trendSign = { up: "+", down: "−", stable: "" };

function KpiCell({ data }: { data: KpiData }) {
  const TrendIcon = trendIcons[data.trend];
  const decimals = Number.isInteger(data.value) ? 0 : 1;

  return (
    <div className="p-5">
      <div className="mb-3 flex items-center gap-2">
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{ background: data.accentColor }}
        />
        <span className="text-[13px] font-medium text-aqx-text-muted">{data.label}</span>
      </div>

      <div className="flex items-end justify-between gap-2">
        <div className="whitespace-nowrap">
          <span className="text-[28px] font-bold leading-none tabular-nums tracking-tight text-aqx-text">
            <AnimatedNumber value={data.value} decimals={decimals} />
          </span>
          <span className="ml-1 text-sm font-medium text-aqx-text-muted">{data.unit}</span>
        </div>

        <div
          className={`flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium tabular-nums ring-1 ring-inset ${trendStyles[data.trend]}`}
        >
          <TrendIcon className="h-3 w-3" />
          {trendSign[data.trend]}
          {data.trendValue}
        </div>
      </div>

      <div className="mt-2 truncate text-xs text-aqx-text-muted/70" title={data.trendLabel}>
        {data.trendLabel}
      </div>
    </div>
  );
}

// One connected strip instead of four floating cards — reads as a single
// instrument panel and keeps the figures on a shared baseline.
export function KpiCardRow({ data }: { data: KpiData[] }) {
  const { animationsEnabled } = useSettings();
  const Wrapper = animationsEnabled ? motion.div : "div";
  const wrapperProps = animationsEnabled
    ? {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.45, delay: 0.1, ease: "easeOut" },
      }
    : {};

  // Divider classes per cell for 1-col → 2-col → 4-col layouts
  const cellBorders = [
    "",
    "border-t border-aqx-border sm:border-t-0 sm:border-l",
    "border-t border-aqx-border xl:border-t-0 xl:border-l",
    "border-t border-aqx-border sm:border-l xl:border-t-0",
  ];

  return (
    <Wrapper
      {...(wrapperProps as any)}
      className="grid grid-cols-1 overflow-hidden rounded-xl border border-aqx-border bg-aqx-surface sm:grid-cols-2 xl:grid-cols-4"
    >
      {data.map((kpi, i) => (
        <div key={kpi.id} className={cellBorders[i] ?? cellBorders[1]}>
          <KpiCell data={kpi} />
        </div>
      ))}
    </Wrapper>
  );
}
