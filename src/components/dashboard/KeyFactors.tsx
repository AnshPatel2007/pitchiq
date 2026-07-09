"use client";

import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { MeterRow } from "@/components/ui/MeterRow";
import type { KeyFactor } from "@/types";
import { getMatchLabel } from "@/data/matches";
import { useMatchData } from "@/components/data/MatchDataProvider";

// Direction is encoded with the same team colors used everywhere else,
// so "blue favors India" reads without a second thought.
const DIRECTION = {
  favors_team1: { color: "var(--aqx-team-ind)", label: "India" },
  favors_team2: { color: "var(--aqx-team-eng)", label: "England" },
  neutral: { color: "var(--aqx-text-muted)", label: "Neutral" },
};

function LegendSwatch({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-[11px] text-aqx-text-muted">
      <span className="h-2 w-2 rounded-sm" style={{ background: color }} />
      {label}
    </span>
  );
}

export function KeyFactorsCard({ data }: { data: KeyFactor[] }) {
  const { featured } = useMatchData();
  const maxContribution = Math.max(...data.map((f) => f.contribution));

  return (
    <Card
      title="Key Factors"
      subtitle="Feature contribution to prediction"
      delay={0.3}
      contextBadge={
        <Badge variant="default" className="text-[10px]">
          {getMatchLabel(featured)}
        </Badge>
      }
      headerAction={
        <div className="flex items-center gap-3">
          <LegendSwatch color="var(--aqx-team-ind)" label="Favors India" />
          <LegendSwatch color="var(--aqx-team-eng)" label="Favors England" />
          <LegendSwatch color="var(--aqx-text-muted)" label="Neutral" />
        </div>
      }
    >
      {data.map((factor, i) => {
        const dir = DIRECTION[factor.direction];
        return (
          <MeterRow
            key={factor.factor}
            label={factor.factor}
            value={factor.contribution}
            max={maxContribution}
            display={`${factor.contribution}%`}
            tag={factor.direction !== "neutral" ? { label: dir.label, color: dir.color } : undefined}
            color={dir.color}
            description={factor.description}
            delay={0.35 + i * 0.07}
          />
        );
      })}
    </Card>
  );
}
