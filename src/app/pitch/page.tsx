"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { MeterRow } from "@/components/ui/MeterRow";
import { TabBar } from "@/components/ui/TabBar";
import { PitchIntelligenceCard } from "@/components/dashboard/PitchIntelligence";
import { getSeriesConditionReports, getPitchDataFor } from "@/data/venues";
import { getOrderedSeries } from "@/data/matches";
import { useMatchData } from "@/components/data/MatchDataProvider";
import { Layers, CheckCircle } from "lucide-react";

export default function PitchPage() {
  const { fixtures, featured } = useMatchData();
  // Series with T20Is, active tours first, finished ones at the back — reorders
  // itself as results land (see getOrderedSeries).
  const orderedSeries = getOrderedSeries(fixtures, { t20iOnly: true });
  const seriesTabs = orderedSeries.map((s) => `${s.team1Short} vs ${s.team2Short}`);
  const tabToSeriesId = Object.fromEntries(
    orderedSeries.map((s) => [`${s.team1Short} vs ${s.team2Short}`, s.id])
  );
  const defaultTab =
    seriesTabs[orderedSeries.findIndex((s) => s.id === featured.seriesId)] ?? seriesTabs[0];
  const [tab, setTab] = useState(defaultTab);

  // Keep the shown series valid if the active tour changes under a stale tab.
  const seriesId = tabToSeriesId[tab] ?? tabToSeriesId[seriesTabs[0]];
  const series = orderedSeries.find((s) => s.id === seriesId);
  const reports = getSeriesConditionReports(fixtures, seriesId);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pitch Intelligence"
        description="Venue-by-venue surface reports, scoped to a series — defaults to the ongoing tour"
      />

      {/* Featured next-match pitch — derived from the featured fixture's venue */}
      <PitchIntelligenceCard data={getPitchDataFor(featured.venue)} />

      {/* Series selector */}
      <TabBar tabs={seriesTabs} activeTab={tab} onTabChange={setTab} />

      <Card
        title={`${series?.name ?? "Series"} — Pitch Reports`}
        subtitle="Every venue on the schedule, in match order"
        delay={0.15}
      >
        <div className="space-y-6">
          {reports.map((report) => (
            <div
              key={report.venue}
              className={`rounded-xl border p-5 ${
                report.isNext
                  ? "border-aqx-accent/30 bg-aqx-accent/5"
                  : "border-aqx-border bg-aqx-bg/50"
              }`}
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-semibold text-aqx-text">
                      {report.venue}, {report.city}
                    </h4>
                    {report.isNext && (
                      <span className="rounded-full bg-aqx-accent/15 px-2 py-0.5 text-[10px] font-semibold text-aqx-accent-hover">
                        NEXT MATCH
                      </span>
                    )}
                    {report.played && (
                      <span className="flex items-center gap-1 rounded-full bg-aqx-card px-2 py-0.5 text-[10px] font-semibold text-aqx-text-muted">
                        <CheckCircle className="h-3 w-3" />
                        PLAYED
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <Layers className="h-3.5 w-3.5 text-aqx-text-muted" />
                    <span className="text-sm text-aqx-text-secondary">
                      {report.conditions.pitchLabel}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-aqx-text-muted">
                    Hosts: {report.matchLabels.join(" · ")}
                  </div>
                </div>
                <div className="shrink-0 rounded-lg bg-aqx-warning/10 px-3 py-1 text-center">
                  <div className="text-xs text-aqx-warning">Avg Score</div>
                  <div className="text-lg font-bold tabular-nums text-aqx-warning">
                    {report.avgScore}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                <MeterRow label="Pace" value={report.ratings.pace} display={`${report.ratings.pace}/100`} color="var(--aqx-chart-blue)" />
                <MeterRow label="Bounce" value={report.ratings.bounce} display={`${report.ratings.bounce}/100`} color="var(--aqx-chart-orange)" />
                <MeterRow label="Spin" value={report.ratings.spin} display={`${report.ratings.spin}/100`} color="var(--aqx-chart-purple)" />
                <MeterRow label="Batting" value={report.ratings.batting} display={`${report.ratings.batting}/100`} color="var(--aqx-chart-green)" />
              </div>

              <div className="mt-4 flex items-center justify-between rounded-lg bg-aqx-surface px-4 py-2">
                <span className="text-xs text-aqx-text-muted">Toss Recommendation</span>
                <span className="text-sm font-bold text-aqx-accent-hover">
                  {report.recommendation}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
