"use client";

import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { PlayerMatchup } from "@/types";

const threatVariant = {
  high: "danger" as const,
  medium: "warning" as const,
  low: "success" as const,
};

export function PlayerMatchupsTable({ data }: { data: PlayerMatchup[] }) {
  return (
    <Card title="Player Matchups" subtitle="Historical batter vs bowler analysis" delay={0.5}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-aqx-border text-left text-[11px] font-semibold uppercase tracking-wider text-aqx-text-muted">
              <th className="pb-3 pr-4">Batter</th>
              <th className="pb-3 pr-4">Bowler</th>
              <th className="pb-3 pr-4 text-right">Inn</th>
              <th className="pb-3 pr-4 text-right">Runs</th>
              <th className="pb-3 pr-4 text-right">SR</th>
              <th className="pb-3 pr-4 text-right">Avg</th>
              <th className="pb-3 pr-4 text-right">Dis</th>
              <th className="pb-3 text-right">Threat</th>
            </tr>
          </thead>
          <tbody>
            {data.map((matchup) => (
              <tr
                key={`${matchup.batter}-${matchup.bowler}`}
                className="border-b border-aqx-border/50 transition-colors last:border-0 hover:bg-aqx-hover"
              >
                <td className="py-3 pr-4 font-medium text-aqx-text">
                  {matchup.batter}
                </td>
                <td className="py-3 pr-4 text-aqx-text-secondary">
                  {matchup.bowler}
                </td>
                <td className="py-3 pr-4 text-right tabular-nums text-aqx-text-secondary">
                  {matchup.innings}
                </td>
                <td className="py-3 pr-4 text-right font-medium tabular-nums text-aqx-text">
                  {matchup.runs}
                </td>
                <td className="py-3 pr-4 text-right tabular-nums text-aqx-text-secondary">
                  {matchup.strikeRate.toFixed(1)}
                </td>
                <td className="py-3 pr-4 text-right tabular-nums text-aqx-text-secondary">
                  {matchup.average.toFixed(1)}
                </td>
                <td className="py-3 pr-4 text-right tabular-nums text-aqx-text-secondary">
                  {matchup.dismissals}
                </td>
                <td className="py-3 text-right">
                  <Badge variant={threatVariant[matchup.threat]}>
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    {matchup.threat.charAt(0).toUpperCase() + matchup.threat.slice(1)}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
