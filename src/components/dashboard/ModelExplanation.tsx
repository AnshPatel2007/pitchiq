"use client";

import { Card } from "@/components/ui/Card";
import type { FeatureImportance } from "@/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from "recharts";
import { TOOLTIP_STYLE, GRID_STYLE, AXIS_STYLE, CHART_COLORS } from "@/lib/chartTheme";

const MODEL_SPECS = [
  { label: "Architecture", value: "RF + XGBoost + Neural Net" },
  { label: "Training Set", value: "2,847 T20I matches (2015–2026)" },
  { label: "CV Accuracy", value: "87.4%" },
  { label: "Last Retrained", value: "July 5, 2026" },
];

export function ModelExplanationCard({ data }: { data: FeatureImportance[] }) {
  return (
    <Card
      title="Model Explanation"
      subtitle="Feature importance in prediction model"
      delay={0.7}
    >
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 0, right: 40, left: 10, bottom: 0 }}
            barCategoryGap="28%"
          >
            <CartesianGrid {...GRID_STYLE} horizontal={false} />
            <XAxis
              type="number"
              {...AXIS_STYLE}
              tickFormatter={(v) => `${v}%`}
              domain={[0, 25]}
            />
            <YAxis
              type="category"
              dataKey="feature"
              {...AXIS_STYLE}
              width={130}
              tick={{ fill: "var(--aqx-text-secondary)", fontSize: 12 }}
            />
            <Tooltip
              {...TOOLTIP_STYLE}
              cursor={{ fill: "var(--aqx-hover)" }}
              formatter={(value: any) => [`${value}%`, "Importance"]}
            />
            <Bar
              dataKey="importance"
              fill={CHART_COLORS.blue}
              radius={[0, 4, 4, 0]}
              animationDuration={1200}
            >
              <LabelList
                dataKey="importance"
                position="right"
                formatter={(v: any) => `${v}%`}
                style={{
                  fill: "var(--aqx-text-secondary)",
                  fontSize: 11,
                  fontWeight: 600,
                }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg border border-aqx-border bg-aqx-bg/50 p-4 sm:grid-cols-4">
        {MODEL_SPECS.map((spec) => (
          <div key={spec.label}>
            <div className="text-[11px] text-aqx-text-muted">{spec.label}</div>
            <div className="mt-0.5 text-xs font-semibold tabular-nums text-aqx-text-secondary">
              {spec.value}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
