"use client";

import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { HeroMatchBanner } from "@/components/dashboard/HeroMatchBanner";
import { KeyFactorsCard } from "@/components/dashboard/KeyFactors";
import { AiConfidenceCard } from "@/components/dashboard/AiConfidence";
import { ModelExplanationCard } from "@/components/dashboard/ModelExplanation";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { matchPrediction, keyFactors, featureImportance } from "@/data/dashboard";
import { useMatchData } from "@/components/data/MatchDataProvider";
import { TrendingUp, TrendingDown, CloudRain } from "lucide-react";

export default function PredictionsPage() {
  const { fixtures, probsFor, confidence } = useMatchData();
  // T20I only (PitchIQ's model coverage), unplayed, soonest first
  const upcomingMatches = fixtures
    .filter((m) => !m.result && m.format === "T20I")
    .sort((a, b) => new Date(a.startUtc).getTime() - new Date(b.startUtc).getTime());

  return (
    <div className="space-y-6">
      <PageHeader
        title="Match Predictions"
        description="Form-first model predictions — every number updates as results land"
      />

      {/* Featured Prediction */}
      <HeroMatchBanner data={matchPrediction} />

      {/* Key Factors */}
      <KeyFactorsCard data={keyFactors} />

      {/* Quick Predictions for Upcoming */}
      <Card
        title="All Predictions"
        subtitle="Model-derived win probabilities for upcoming and live T20Is across current series"
        delay={0.3}
      >
        <div className="space-y-3">
          {upcomingMatches.map((match) => {
            const probs = probsFor(match); // undefined for ODIs
            return (
              <div
                key={match.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-aqx-border bg-aqx-bg/50 p-4"
              >
                <div className="flex items-center gap-3">
                  <CountryFlag team={match.team1Short} size="sm" />
                  <div>
                    <div className="font-medium text-aqx-text">
                      {match.team1} vs {match.team2}{" "}
                      <span className="text-xs font-normal text-aqx-text-muted">
                        · {match.format}
                      </span>
                    </div>
                    <div className="text-xs text-aqx-text-muted">
                      {match.date} · {match.venue}, {match.city}
                    </div>
                  </div>
                </div>

                {probs ? (
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <div className="text-sm font-semibold tabular-nums text-aqx-text">
                        {match.team1Short} {probs.team1}%
                      </div>
                      <div className="flex items-center justify-end gap-1 text-xs text-aqx-text-muted">
                        {probs.team1 >= probs.team2 ? (
                          <TrendingUp className="h-3 w-3 text-aqx-success" />
                        ) : (
                          <TrendingDown className="h-3 w-3 text-aqx-danger" />
                        )}
                        {probs.team1 >= probs.team2 ? "Favored" : "Underdog"}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold tabular-nums text-aqx-text-muted">
                        <CloudRain className="mr-1 inline h-3.5 w-3.5" />
                        {probs.abandoned}%
                      </div>
                      <div className="text-xs text-aqx-text-muted">No result</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold tabular-nums text-aqx-text">
                        {match.team2Short} {probs.team2}%
                      </div>
                      <div className="flex items-center justify-end gap-1 text-xs text-aqx-text-muted">
                        {probs.team2 > probs.team1 ? (
                          <TrendingUp className="h-3 w-3 text-aqx-success" />
                        ) : (
                          <TrendingDown className="h-3 w-3 text-aqx-danger" />
                        )}
                        {probs.team2 > probs.team1 ? "Favored" : "Underdog"}
                      </div>
                    </div>
                    {/* Three-way probability bar */}
                    <div className="w-36">
                      <div className="flex h-2 gap-[2px] overflow-hidden rounded-full bg-aqx-card">
                        <div
                          className="rounded-full bg-aqx-chart-blue"
                          style={{ width: `calc(${probs.team1}% - 1.33px)` }}
                        />
                        <div
                          className="rounded-full bg-aqx-text-muted/40"
                          style={{ width: `calc(${probs.abandoned}% - 1.33px)` }}
                        />
                        <div
                          className="rounded-full bg-aqx-chart-orange"
                          style={{ width: `calc(${probs.team2}% - 1.33px)` }}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <span className="rounded-md bg-aqx-card px-2.5 py-1 text-xs font-medium text-aqx-text-muted ring-1 ring-inset ring-aqx-border">
                    {match.format} — outside T20I model coverage
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Model Details */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <AiConfidenceCard model={confidence} />
        <ModelExplanationCard data={featureImportance} />
      </div>
    </div>
  );
}
