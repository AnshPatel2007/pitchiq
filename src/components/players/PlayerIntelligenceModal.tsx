"use client";

import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { StatTile } from "@/components/ui/StatTile";
import { MeterRow } from "@/components/ui/MeterRow";
import type { PlayerProfile } from "@/data/players";
import { getPlayerInsights, parseFormSeries } from "@/data/playerInsights";
import { getFeaturedMatch, getMatchLabel } from "@/data/matches";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import { TOOLTIP_STYLE } from "@/lib/chartTheme";
import { Zap, ShieldAlert, Target, MapPin } from "lucide-react";

const roleVariant = {
  Bowler: "danger" as const,
  "All-Rounder": "warning" as const,
  Batter: "info" as const,
  "WK-Batter": "info" as const,
};

const KIND_LABEL = {
  runs: "Runs",
  wickets: "Wickets",
  impact: "Impact pts",
};

function FormSparkline({ recentForm }: { recentForm: string }) {
  const { values, kind } = parseFormSeries(recentForm);
  const data = values.map((v, i) => ({ idx: i + 1, value: v }));

  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-aqx-text-muted">
          Form Trend — last {values.length} innings
        </span>
        <span className="text-[11px] tabular-nums text-aqx-text-muted">
          {kind === "impact" ? "batting + bowling" : kind}: {recentForm}
        </span>
      </div>
      <div className="h-16">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
            <defs>
              <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" style={{ stopColor: "var(--aqx-chart-blue)", stopOpacity: 0.25 }} />
                <stop offset="95%" style={{ stopColor: "var(--aqx-chart-blue)", stopOpacity: 0 }} />
              </linearGradient>
            </defs>
            <XAxis dataKey="idx" hide />
            <Tooltip
              {...TOOLTIP_STYLE}
              formatter={(value: any) => [value, KIND_LABEL[kind]]}
              labelFormatter={(label) => `Innings ${label}`}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="var(--aqx-chart-blue)"
              strokeWidth={2}
              fill="url(#sparkFill)"
              dot={{ fill: "var(--aqx-chart-blue)", strokeWidth: 0, r: 2.5 }}
              activeDot={{ r: 4, stroke: "var(--aqx-chart-blue)", strokeWidth: 2, fill: "var(--aqx-surface)" }}
              animationDuration={700}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function PlayerIntelligenceModal({
  player,
  onClose,
}: {
  player: PlayerProfile | null;
  onClose: () => void;
}) {
  const insights = player ? getPlayerInsights(player) : null;
  const featured = getFeaturedMatch();
  const inFeaturedMatch =
    player &&
    (player.teamShortName === featured.team1Short ||
      player.teamShortName === featured.team2Short);

  return (
    <Modal open={!!player} onClose={onClose}>
      {player && insights && (
        <div>
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pr-8">
            <div>
              <div className="flex items-center gap-2.5">
                <CountryFlag team={player.teamShortName} size="md" />
                <h2 className="text-xl font-bold tracking-tight text-aqx-text">
                  {player.name}
                </h2>
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <Badge variant={roleVariant[player.role]}>{player.role}</Badge>
                <Badge variant="blue">ICC #{player.iccRanking}</Badge>
                <span className="text-xs text-aqx-text-muted">
                  {player.team} · {player.battingStyle}
                  {player.role !== "Batter" && ` · ${player.bowlingStyle}`}
                </span>
              </div>
            </div>
            {/* Impact rating */}
            <div className="shrink-0 text-right">
              <div className="text-[32px] font-bold leading-none tabular-nums tracking-tight text-aqx-accent-hover">
                {insights.impact}
              </div>
              <div className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-aqx-text-muted">
                Projected Impact
              </div>
            </div>
          </div>

          {/* Impact meter + source tag */}
          <div className="mt-4">
            <MeterRow
              label="Match impact given current form"
              value={insights.impact}
              display={`${insights.impact}/100`}
              color="var(--aqx-chart-blue)"
            />
            <div className="-mt-2 text-right">
              <span className="text-[10px] text-aqx-text-muted">
                {insights.curated
                  ? "Curated series scouting report"
                  : "Generated from career splits"}
              </span>
            </div>
          </div>

          {/* Form sparkline */}
          <div className="mt-5 rounded-lg border border-aqx-border bg-aqx-bg/50 p-4">
            <FormSparkline recentForm={player.recentForm} />
          </div>

          {/* Strengths / Vulnerabilities */}
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-aqx-success/20 bg-aqx-success/5 p-4">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-aqx-success">
                <Zap className="h-3.5 w-3.5" />
                Strengths
              </div>
              <ul className="space-y-2">
                {insights.strengths.map((s) => (
                  <li key={s} className="flex gap-2 text-[13px] leading-snug text-aqx-text-secondary">
                    <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-aqx-success" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-aqx-danger/20 bg-aqx-danger/5 p-4">
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-aqx-danger">
                <ShieldAlert className="h-3.5 w-3.5" />
                Vulnerabilities
              </div>
              <ul className="space-y-2">
                {insights.vulnerabilities.map((v) => (
                  <li key={v} className="flex gap-2 text-[13px] leading-snug text-aqx-text-secondary">
                    <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-aqx-danger" />
                    {v}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Preferences */}
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <StatTile
              label="Pitch Preference"
              value={
                <span className="flex items-start gap-1.5 whitespace-normal text-[13px]">
                  <Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-aqx-text-muted" />
                  {insights.pitchPreference}
                </span>
              }
            />
            <StatTile
              label="Best Venue"
              value={
                <span className="flex items-start gap-1.5 whitespace-normal text-[13px]">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-aqx-text-muted" />
                  {insights.bestVenue}
                </span>
              }
            />
          </div>

          {/* Upcoming-match fit */}
          <div className="mt-4 rounded-lg border border-aqx-accent/20 bg-aqx-accent/5 p-4">
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-aqx-accent-hover">
                {inFeaturedMatch ? "Upcoming Match Fit" : "Projection"}
              </span>
              {inFeaturedMatch && (
                <Badge variant="default" className="text-[10px]">
                  {getMatchLabel(featured)}
                </Badge>
              )}
            </div>
            <p className="text-[13px] leading-relaxed text-aqx-text-secondary">
              {insights.upcomingFit}
            </p>
          </div>
        </div>
      )}
    </Modal>
  );
}
