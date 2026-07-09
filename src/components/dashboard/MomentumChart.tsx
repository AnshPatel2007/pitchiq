"use client";

import { Card } from "@/components/ui/Card";
import type { MomentumPoint } from "@/types";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
  ReferenceLine,
} from "recharts";
import { TOOLTIP_STYLE, GRID_STYLE, AXIS_STYLE, TEAM_COLORS } from "@/lib/chartTheme";

function LegendChip({ color, label, value }: { color: string; label: string; value: number }) {
  return (
    <div className="flex items-center gap-1.5 rounded-md bg-aqx-card px-2.5 py-1 text-xs">
      <span className="h-2.5 w-2.5 rounded-sm" style={{ background: color }} />
      <span className="font-medium text-aqx-text-secondary">{label}</span>
      <span className="font-semibold tabular-nums text-aqx-text">{value}</span>
    </div>
  );
}

export function MomentumChart({ data }: { data: MomentumPoint[] }) {
  const latest = data[data.length - 1];

  return (
    <Card
      title="Momentum Comparison"
      subtitle={`ICC T20I team rating — last ${data.length} matches`}
      delay={0.4}
      headerAction={
        <div className="flex gap-2">
          <LegendChip color={TEAM_COLORS.IND} label="India" value={latest.team1Rating} />
          <LegendChip color={TEAM_COLORS.ENG} label="England" value={latest.team2Rating} />
        </div>
      }
    >
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="gradientInd" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" style={{ stopColor: "var(--aqx-team-ind)", stopOpacity: 0.2 }} />
                <stop offset="95%" style={{ stopColor: "var(--aqx-team-ind)", stopOpacity: 0 }} />
              </linearGradient>
              <linearGradient id="gradientEng" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" style={{ stopColor: "var(--aqx-team-eng)", stopOpacity: 0.2 }} />
                <stop offset="95%" style={{ stopColor: "var(--aqx-team-eng)", stopOpacity: 0 }} />
              </linearGradient>
            </defs>
            <CartesianGrid {...GRID_STYLE} vertical={false} />
            <XAxis
              dataKey="match"
              {...AXIS_STYLE}
              tickFormatter={(v) => `M${v}`}
            />
            <YAxis
              {...AXIS_STYLE}
              domain={["dataMin - 4", "dataMax + 6"]}
              width={40}
            />
            <Tooltip
              {...TOOLTIP_STYLE}
              formatter={(value: any, name: any) => [
                value,
                name === "team1Rating" ? "India" : "England",
              ]}
              labelFormatter={(label) => {
                const point = data.find((d) => d.match === label);
                return point ? point.label : `Match ${label}`;
              }}
            />
            <ReferenceLine
              x={latest.match}
              stroke="var(--aqx-text-muted)"
              strokeDasharray="4 4"
              label={{
                value: "Today",
                position: "insideTopRight",
                fill: "var(--aqx-text-muted)",
                fontSize: 11,
              }}
            />
            <Area
              type="monotone"
              dataKey="team1Rating"
              name="team1Rating"
              stroke={TEAM_COLORS.IND}
              fill="url(#gradientInd)"
              strokeWidth={2}
              dot={{ fill: TEAM_COLORS.IND, strokeWidth: 0, r: 3 }}
              activeDot={{ r: 5, stroke: TEAM_COLORS.IND, strokeWidth: 2, fill: "var(--aqx-surface)" }}
              animationDuration={1200}
            />
            <Area
              type="monotone"
              dataKey="team2Rating"
              name="team2Rating"
              stroke={TEAM_COLORS.ENG}
              fill="url(#gradientEng)"
              strokeWidth={2}
              dot={{ fill: TEAM_COLORS.ENG, strokeWidth: 0, r: 3 }}
              activeDot={{ r: 5, stroke: TEAM_COLORS.ENG, strokeWidth: 2, fill: "var(--aqx-surface)" }}
              animationDuration={1200}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
