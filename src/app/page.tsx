"use client";

import { HeroMatchBanner } from "@/components/dashboard/HeroMatchBanner";
import { LiveMatchCenter } from "@/components/live/LiveMatchCenter";
import { KpiCardRow } from "@/components/dashboard/KpiCard";
import { KeyFactorsCard } from "@/components/dashboard/KeyFactors";
import { MomentumChart } from "@/components/dashboard/MomentumChart";
import { PlayerMatchupsTable } from "@/components/dashboard/PlayerMatchups";
import { PitchIntelligenceCard } from "@/components/dashboard/PitchIntelligence";
import { WeatherIntelligenceCard } from "@/components/dashboard/WeatherIntelligence";
import { VenueAnalyticsCard } from "@/components/dashboard/VenueAnalytics";
import { AiConfidenceCard } from "@/components/dashboard/AiConfidence";
import { useMatchData } from "@/components/data/MatchDataProvider";
import {
  getPitchDataFor,
  getWeatherDataFor,
  getVenueStatsFor,
} from "@/data/venues";
import type { KpiData } from "@/types";

import {
  matchPrediction,
  keyFactors,
  momentumData,
  playerMatchups,
} from "@/data/dashboard";

export default function Dashboard() {
  const { featured, probsFor, confidence, stats } = useMatchData();

  // Featured-fixture view (host listed first in fixture data — India is team2
  // in this series). Every value recomputes as results are recorded.
  const probs = probsFor(featured);
  const indiaConditioned = probs?.team2 ?? 44;
  const pitchData = getPitchDataFor(featured.venue);
  const weatherData = getWeatherDataFor(featured.venue);
  const venueStats = getVenueStatsFor(featured.venue, `${featured.venue}, ${featured.city}`);

  const kpiData: KpiData[] = [
    {
      id: "win-prob",
      label: "Win Probability (IND)",
      value: indiaConditioned,
      unit: "%",
      trend: "down",
      trendValue: +(54.2 - indiaConditioned).toFixed(1),
      trendLabel: "form-first model, incl. rain risk",
      accentColor: "var(--aqx-chart-blue)",
    },
    {
      id: "confidence",
      label: "Model Confidence",
      value: confidence.value,
      unit: "%",
      trend: "down",
      trendValue: +(78.5 - confidence.value).toFixed(1),
      trendLabel: "recalibrated after recent misses",
      accentColor: "var(--aqx-chart-green)",
    },
    {
      id: "expected-score",
      label: "Expected 1st Innings",
      value: pitchData.expectedFirstInnings,
      unit: " runs",
      trend: "up",
      trendValue: 12,
      trendLabel: `${featured.venue} surface projection`,
      accentColor: "var(--aqx-chart-orange)",
    },
    {
      id: "accuracy",
      label: "Model Accuracy",
      value: stats.rollingAccuracy,
      unit: "%",
      trend: "down",
      trendValue: +(88.0 - stats.rollingAccuracy).toFixed(1),
      trendLabel: `last 50 predictions (${stats.tourMisses} series misses)`,
      accentColor: "var(--aqx-chart-purple)",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero — the product's core promise, first */}
      <HeroMatchBanner data={matchPrediction} />

      {/* In-play engine when live; honest next-match panel otherwise */}
      <LiveMatchCenter />

      {/* KPI strip */}
      <KpiCardRow data={kpiData} />

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[7fr_3fr]">
        {/* Left Column */}
        <div className="space-y-6">
          <KeyFactorsCard data={keyFactors} />
          <MomentumChart data={momentumData} />
          <PlayerMatchupsTable data={playerMatchups} />
        </div>

        {/* Right Column — compact previews derived from the featured fixture */}
        <div className="space-y-6">
          <PitchIntelligenceCard data={pitchData} />
          <WeatherIntelligenceCard data={weatherData} />
          <VenueAnalyticsCard data={venueStats} />
          <AiConfidenceCard model={confidence} />
        </div>
      </div>
    </div>
  );
}
