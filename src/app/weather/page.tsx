"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { TabBar } from "@/components/ui/TabBar";
import { StatTile } from "@/components/ui/StatTile";
import { WeatherIntelligenceCard } from "@/components/dashboard/WeatherIntelligence";
import {
  getSeriesConditionReports,
  getWeatherDataFor,
  type SeriesConditionReport,
} from "@/data/venues";
import { getOrderedSeries } from "@/data/matches";
import { useMatchData } from "@/components/data/MatchDataProvider";
import { CloudSun, Cloud, Sun, CloudRain, Wind, Droplets, CheckCircle } from "lucide-react";

// Typical readings per forecast character — the label carries the specifics
const FORECAST_PRESETS: Record<
  string,
  { icon: typeof Sun; temp: number; humidity: number; wind: number; cloud: number }
> = {
  sunny: { icon: Sun, temp: 24, humidity: 48, wind: 9, cloud: 15 },
  cloudy: { icon: Cloud, temp: 20, humidity: 64, wind: 13, cloud: 60 },
  humid: { icon: CloudSun, temp: 30, humidity: 78, wind: 8, cloud: 45 },
  windy: { icon: Wind, temp: 27, humidity: 60, wind: 24, cloud: 35 },
  rain: { icon: CloudRain, temp: 18, humidity: 85, wind: 16, cloud: 85 },
};

function swingAdvantage(report: SeriesConditionReport): string {
  if (report.conditions.forecastKey === "cloudy" || report.conditions.pitchKey === "green")
    return "High";
  if (report.conditions.forecastKey === "humid" || report.conditions.pitchKey === "damp")
    return "Medium";
  return "Low";
}

function spinAdvantage(report: SeriesConditionReport): string {
  if (report.conditions.pitchKey === "dusty") return "High";
  if (report.conditions.pitchKey === "dry") return "Medium";
  return "Low";
}

const ADV_COLOR: Record<string, string> = {
  High: "text-aqx-success",
  Medium: "text-aqx-warning",
  Low: "text-aqx-text-muted",
};

export default function WeatherPage() {
  const { fixtures, featured, probsFor } = useMatchData();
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

  const seriesId = tabToSeriesId[tab] ?? tabToSeriesId[seriesTabs[0]];
  const series = orderedSeries.find((s) => s.id === seriesId);
  const reports = getSeriesConditionReports(fixtures, seriesId);
  const featuredProbs = probsFor(featured);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Weather Center"
        description="Match-day forecasts and abandonment risk, scoped to a series — defaults to the ongoing tour"
      />

      {/* Featured next-match conditions — derived from the featured fixture's venue */}
      <WeatherIntelligenceCard data={getWeatherDataFor(featured.venue)} />

      {/* Series selector */}
      <TabBar tabs={seriesTabs} activeTab={tab} onTabChange={setTab} />

      <Card
        title={`${series?.name ?? "Series"} — Venue Forecasts`}
        subtitle="Rain risk feeds the model's no-result probability directly"
        delay={0.15}
      >
        <div className="space-y-4">
          {reports.map((report) => {
            const preset =
              FORECAST_PRESETS[report.conditions.forecastKey] ?? FORECAST_PRESETS.sunny;
            const Icon = preset.icon;
            const swing = swingAdvantage(report);
            const spin = spinAdvantage(report);
            return (
              <div
                key={report.venue}
                className={`rounded-xl border p-5 ${
                  report.isNext
                    ? "border-aqx-accent/30 bg-aqx-accent/5"
                    : "border-aqx-border bg-aqx-bg/50"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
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
                    <div className="mt-1 text-xs text-aqx-text-muted">
                      Hosts: {report.matchLabels.join(" · ")}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Icon className="h-8 w-8 text-aqx-text-muted" />
                    <div>
                      <div className="text-2xl font-bold tabular-nums text-aqx-text">
                        {preset.temp}°C
                      </div>
                      <div className="text-xs text-aqx-text-muted">
                        {report.conditions.forecastLabel}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <StatTile label="Humidity" value={`${preset.humidity}%`} />
                  <StatTile label="Wind" value={`${preset.wind} km/h`} />
                  <StatTile label="Cloud Cover" value={`${preset.cloud}%`} />
                  <StatTile
                    label="Rain Chance"
                    value={
                      <span
                        className={
                          report.conditions.rainChance >= 25
                            ? "text-aqx-danger"
                            : report.conditions.rainChance >= 12
                              ? "text-aqx-warning"
                              : undefined
                        }
                      >
                        {report.conditions.rainChance}%
                      </span>
                    }
                  />
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <StatTile
                    label="Swing Advantage"
                    value={<span className={ADV_COLOR[swing]}>{swing}</span>}
                  />
                  <StatTile
                    label="Spin Advantage"
                    value={<span className={ADV_COLOR[spin]}>{spin}</span>}
                  />
                  <StatTile
                    label="Abandonment Risk"
                    value={
                      <span className="flex items-center gap-1.5">
                        <Droplets className="h-3.5 w-3.5 text-aqx-text-muted" />
                        {Math.max(2, Math.round(report.conditions.rainChance * 0.55))}% of
                        predictions
                      </span>
                    }
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {featuredProbs && (
        <Card
          title="How rain enters the prediction"
          subtitle="Weather is a first-class model input, not a footnote"
          delay={0.2}
        >
          <p className="text-sm leading-relaxed text-aqx-text-secondary">
            Every venue forecast carries a rain probability. The model converts it into a
            no-result share and conditions the win probabilities on a completed match — for
            the next fixture at {featured.venue} that split is currently{" "}
            <span className="font-semibold tabular-nums text-aqx-text">
              {featured.team1Short} {featuredProbs.team1}% · No result{" "}
              {featuredProbs.abandoned}% · {featured.team2Short} {featuredProbs.team2}%
            </span>
            . A worsening forecast raises the gray share and squeezes both teams
            proportionally.
          </p>
        </Card>
      )}
    </div>
  );
}
