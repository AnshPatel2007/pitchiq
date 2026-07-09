"use client";

import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { PitchData } from "@/types";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TOOLTIP_STYLE } from "@/lib/chartTheme";
import { getMatchLabel } from "@/data/matches";
import { useMatchData } from "@/components/data/MatchDataProvider";

export function PitchIntelligenceCard({
  data,
  venue,
}: {
  data: PitchData;
  venue?: string;
}) {
  const { featured } = useMatchData();
  const venueLabel = venue ?? `${featured.venue}, ${featured.city}`;
  const radarData = [
    { axis: "Batting", value: data.battingRating },
    { axis: "Spin", value: data.spinRating },
    { axis: "Pace", value: data.paceRating },
    { axis: "Bounce", value: data.bounceRating },
    { axis: "Consistency", value: 75 },
    { axis: "Wear", value: 68 },
  ];

  const stats = [
    { label: "Pitch Type", value: data.pitchType },
    { label: "Expected 1st Inn", value: `${data.expectedFirstInnings}` },
    { label: "Pace", value: `${data.paceRating}/100` },
    { label: "Spin", value: `${data.spinRating}/100` },
    { label: "Batting", value: `${data.battingRating}/100` },
    { label: "Bounce", value: `${data.bounceRating}/100` },
  ];

  return (
    <Card
      title="Pitch Intelligence"
      subtitle={venueLabel}
      delay={0.3}
      contextBadge={
        <Badge variant="default" className="text-[10px]">
          {getMatchLabel(featured)}
        </Badge>
      }
    >
      <div className="h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
            <PolarGrid stroke="var(--aqx-border)" />
            <PolarAngleAxis
              dataKey="axis"
              tick={{ fill: "var(--aqx-text-muted)", fontSize: 11 }}
            />
            <Tooltip
              {...TOOLTIP_STYLE}
              cursor={false}
              formatter={(value: any) => [`${value}/100`, "Rating"]}
            />
            <Radar
              dataKey="value"
              stroke="var(--aqx-chart-blue)"
              fill="var(--aqx-chart-blue)"
              fillOpacity={0.15}
              strokeWidth={2}
              animationDuration={1200}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg bg-aqx-bg/50 px-3 py-2">
            <div className="text-[11px] text-aqx-text-muted">{stat.label}</div>
            <div className="text-sm font-semibold tabular-nums text-aqx-text">
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-aqx-border pt-3.5">
        <span className="text-xs text-aqx-text-muted">Toss recommendation</span>
        <Badge variant="blue">{data.recommendation}</Badge>
      </div>
    </Card>
  );
}
