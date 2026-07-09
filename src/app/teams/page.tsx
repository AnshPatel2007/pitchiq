"use client";

import { PageHeader } from "@/components/layout/PageHeader";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { TabBar } from "@/components/ui/TabBar";
import { teamRankings, teamProfiles } from "@/data/teams";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

type RegionTab = "All" | "South Asia" | "Oceania" | "Europe" | "Africa" | "Caribbean" | "Americas";
const regionTabs: RegionTab[] = ["All", "South Asia", "Oceania", "Europe", "Africa", "Caribbean", "Americas"];

function TrendIcon({ trend }: { trend: "up" | "down" | "stable" }) {
  if (trend === "up") return <TrendingUp className="h-4 w-4 text-aqx-success" />;
  if (trend === "down") return <TrendingDown className="h-4 w-4 text-aqx-danger" />;
  return <Minus className="h-4 w-4 text-aqx-text-muted" />;
}

function FormIndicator({ results }: { results: string[] }) {
  return (
    <div className="flex gap-1">
      {results.map((r, i) => (
        <span
          key={i}
          className={`flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-bold ${
            r === "W"
              ? "bg-aqx-success/20 text-aqx-success"
              : r === "L"
                ? "bg-aqx-danger/20 text-aqx-danger"
                : "bg-aqx-text-muted/20 text-aqx-text-muted"
          }`}
        >
          {r}
        </span>
      ))}
    </div>
  );
}

export default function TeamsPage() {
  const [regionFilter, setRegionFilter] = useState<RegionTab>("All");

  const filteredProfiles = regionFilter === "All"
    ? teamProfiles
    : teamProfiles.filter((t) => t.region === regionFilter);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Team Analytics"
        description="ICC T20I team rankings and performance analytics (as of June 2026)"
      />

      {/* Rankings Table */}
      <Card
        title="ICC Men's T20I Team Rankings — Top 20"
        subtitle="Source: ICC Rankings, updated after every completed T20I · full profiles below for all 20 ranked teams"
        delay={0.1}
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-aqx-border text-left text-xs font-semibold uppercase tracking-wider text-aqx-text-muted">
                <th className="pb-3 pr-4">#</th>
                <th className="pb-3 pr-4">Team</th>
                <th className="pb-3 pr-4">Rating</th>
                <th className="pb-3 pr-4">Matches</th>
                <th className="pb-3 pr-4">Points</th>
                <th className="pb-3 pr-4">Trend</th>
                <th className="pb-3">Recent Form</th>
              </tr>
            </thead>
            <tbody>
              {teamRankings.map((team) => (
                <tr
                  key={team.shortName}
                  className="border-b border-aqx-border/50 transition-colors hover:bg-aqx-hover"
                >
                  <td className="py-3 pr-4">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold ${
                        team.rank <= 3
                          ? "bg-aqx-accent/20 text-aqx-accent"
                          : "bg-aqx-border text-aqx-text-muted"
                      }`}
                    >
                      {team.rank}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <CountryFlag team={team.shortName} size="sm" />
                      <span className="font-medium text-aqx-text">{team.team}</span>
                      <span className="text-xs text-aqx-text-muted">({team.shortName})</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="text-lg font-bold tabular-nums text-aqx-text">{team.rating}</span>
                  </td>
                  <td className="py-3 pr-4 text-sm tabular-nums text-aqx-text-secondary">{team.matches}</td>
                  <td className="py-3 pr-4 text-sm text-aqx-text-secondary">
                    {team.points.toLocaleString()}
                  </td>
                  <td className="py-3 pr-4">
                    <TrendIcon trend={team.trend} />
                  </td>
                  <td className="py-3">
                    <FormIndicator results={team.recentForm} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Region Filter */}
      <TabBar
        tabs={regionTabs}
        activeTab={regionFilter}
        onTabChange={(tab) => setRegionFilter(tab as RegionTab)}
      />

      {/* Team Profiles */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {filteredProfiles.map((team, i) => (
          <Card key={team.shortName} delay={0.1 + i * 0.05}>
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-center gap-3">
                <CountryFlag team={team.shortName} size="lg" />
                <div>
                  <h3 className="text-xl font-bold text-aqx-text">{team.name}</h3>
                  <span className="text-xs text-aqx-text-muted">{team.region}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg bg-aqx-bg/50 p-3">
                  <div className="text-xs text-aqx-text-muted">Captain</div>
                  <div className="text-sm font-semibold text-aqx-text">{team.captain}</div>
                </div>
                <div className="rounded-lg bg-aqx-bg/50 p-3">
                  <div className="text-xs text-aqx-text-muted">Coach</div>
                  <div className="text-sm font-semibold text-aqx-text">{team.coach}</div>
                </div>
                <div className="rounded-lg bg-aqx-bg/50 p-3">
                  <div className="text-xs text-aqx-text-muted">Top Batter</div>
                  <div className="text-sm font-semibold text-aqx-text">{team.topBatter}</div>
                </div>
                <div className="rounded-lg bg-aqx-bg/50 p-3">
                  <div className="text-xs text-aqx-text-muted">Top Bowler</div>
                  <div className="text-sm font-semibold text-aqx-text">{team.topBowler}</div>
                </div>
              </div>

              {/* Rankings */}
              <div className="flex gap-3">
                <Badge variant="info">T20I #{team.rankings.t20i}</Badge>
                <Badge variant="success">ODI #{team.rankings.odi}</Badge>
                {team.rankings.test !== undefined && (
                  <Badge variant="warning">Test #{team.rankings.test}</Badge>
                )}
              </div>

              {/* T20I Record */}
              <div className="rounded-lg border border-aqx-border bg-aqx-bg/30 p-3">
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-aqx-text-muted">
                  2026 T20I Record
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-aqx-text">
                    P: <span className="font-bold">{team.recentT20IRecord.played}</span>
                  </span>
                  <span className="text-aqx-success">
                    W: <span className="font-bold">{team.recentT20IRecord.won}</span>
                  </span>
                  <span className="text-aqx-danger">
                    L: <span className="font-bold">{team.recentT20IRecord.lost}</span>
                  </span>
                  <span className="text-aqx-text-muted">
                    NR: <span className="font-bold">{team.recentT20IRecord.nr}</span>
                  </span>
                </div>
              </div>

              {/* Key Stats */}
              <div className="space-y-2">
                {team.keyStats.map((stat) => (
                  <div key={stat.label} className="flex items-center justify-between text-sm">
                    <span className="text-aqx-text-muted">{stat.label}</span>
                    <span className="font-medium text-aqx-text">{stat.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
