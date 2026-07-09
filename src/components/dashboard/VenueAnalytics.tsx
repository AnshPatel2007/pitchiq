"use client";

import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { VenueStats } from "@/types";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { CHART_COLORS, TOOLTIP_STYLE } from "@/lib/chartTheme";
import { getMatchLabel } from "@/data/matches";
import { useMatchData } from "@/components/data/MatchDataProvider";

const COLORS = [CHART_COLORS.blue, CHART_COLORS.orange];

export function VenueAnalyticsCard({ data }: { data: VenueStats }) {
  const { featured } = useMatchData();
  const donutData = [
    { name: "Bat First Wins", value: data.batFirstWins },
    { name: "Chasing Wins", value: data.chasingWins },
  ];

  const stats = [
    { label: "Avg Score", value: data.averageScore },
    { label: "Highest Chase", value: data.highestChase },
    { label: "Pace Wickets", value: `${data.fastBowlingPct}%` },
    { label: "Spin Wickets", value: `${data.spinPct}%` },
  ];

  return (
    <Card
      title="Venue Analytics"
      subtitle={data.name}
      delay={0.5}
      contextBadge={
        <Badge variant="default" className="text-[10px]">
          {getMatchLabel(featured)}
        </Badge>
      }
    >
      <div className="relative h-[160px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip
              {...TOOLTIP_STYLE}
              formatter={(value: any, name: any) => [`${value}%`, name]}
            />
            <Pie
              data={donutData}
              cx="50%"
              cy="50%"
              innerRadius={45}
              outerRadius={65}
              paddingAngle={4}
              dataKey="value"
              animationDuration={1200}
              stroke="var(--aqx-surface)"
              strokeWidth={2}
            >
              {donutData.map((_, index) => (
                <Cell key={index} fill={COLORS[index]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
          <div className="text-lg font-bold tabular-nums text-aqx-text">
            {data.totalMatches}
          </div>
          <div className="text-[10px] text-aqx-text-muted">T20Is</div>
        </div>
      </div>

      <div className="mb-4 flex justify-center gap-5 text-xs">
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-sm" style={{ background: COLORS[0] }} />
          <span className="tabular-nums text-aqx-text-secondary">
            Bat First ({data.batFirstWins}%)
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-sm" style={{ background: COLORS[1] }} />
          <span className="tabular-nums text-aqx-text-secondary">
            Chasing ({data.chasingWins}%)
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg bg-aqx-bg/50 px-3 py-2">
            <div className="text-[11px] text-aqx-text-muted">{stat.label}</div>
            <div className="text-sm font-semibold tabular-nums text-aqx-text">
              {stat.value}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
