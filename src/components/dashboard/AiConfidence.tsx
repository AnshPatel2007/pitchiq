"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { MeterRow } from "@/components/ui/MeterRow";
import { RadialBarChart, RadialBar, ResponsiveContainer } from "recharts";
import { Info } from "lucide-react";
import type { ConfidenceModel } from "@/data/modelStats";

export function AiConfidenceCard({ model }: { model: ConfidenceModel }) {
  const [infoOpen, setInfoOpen] = useState(false);
  const confidence = model.value;
  const breakdown = model.breakdown;
  const tier = confidence >= 85 ? "High" : confidence >= 70 ? "Moderate" : "Low";

  const chartData = [
    { name: "confidence", value: confidence, fill: "var(--aqx-chart-blue)" },
  ];

  return (
    <Card
      title="AI Confidence"
      subtitle="Model prediction certainty"
      delay={0.6}
      headerAction={
        <div className="relative">
          <button
            suppressHydrationWarning
            aria-label="How confidence is calculated"
            onClick={() => setInfoOpen((v) => !v)}
            onBlur={() => setInfoOpen(false)}
            className="rounded-md p-1.5 text-aqx-text-muted transition-colors hover:bg-aqx-hover hover:text-aqx-text"
          >
            <Info className="h-4 w-4" />
          </button>
          {infoOpen && (
            <div className="absolute right-0 top-full z-30 mt-1 w-72 rounded-lg border border-aqx-border bg-aqx-surface p-3 text-xs leading-relaxed text-aqx-text-secondary shadow-xl">
              <div className="mb-1 font-semibold text-aqx-text">
                How this number is computed
              </div>
              {model.note}
              <div className="mt-2 flex justify-between border-t border-aqx-border pt-2 tabular-nums text-aqx-text-muted">
                <span>Weighted blend {model.blend}%</span>
                <span>Volatility adj. −{model.awayAdjustment}</span>
              </div>
            </div>
          )}
        </div>
      }
    >
      {/* Thin, quiet ring — the number is the hero, not the chrome */}
      <div className="relative h-[132px]">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            cx="50%"
            cy="50%"
            innerRadius="82%"
            outerRadius="94%"
            data={chartData}
            startAngle={90}
            endAngle={-270}
          >
            <RadialBar
              dataKey="value"
              background={{ fill: "var(--aqx-card)" }}
              cornerRadius={8}
              animationDuration={1200}
            />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
          <div className="text-[26px] font-semibold leading-none tabular-nums tracking-tight text-aqx-text">
            {confidence}%
          </div>
          <div className="mt-1 text-[10px] font-medium uppercase tracking-wider text-aqx-text-muted">
            {tier}
          </div>
        </div>
      </div>

      <div className="mt-4">
        {breakdown.map((item, i) => (
          <MeterRow
            key={item.label}
            label={item.label}
            value={item.value}
            delay={0.5 + i * 0.06}
            className="mb-3 last:mb-0"
          />
        ))}
      </div>

      <p className="mt-4 rounded-lg bg-aqx-bg/50 p-3 text-xs leading-relaxed text-aqx-text-muted">
        {tier === "High"
          ? "Strong agreement across ensemble models with stable pre-match conditions."
          : tier === "Moderate"
            ? "Models broadly agree, but away conditions and a live series narrative add uncertainty."
            : "Significant disagreement across models — treat this prediction with caution."}
      </p>
    </Card>
  );
}
