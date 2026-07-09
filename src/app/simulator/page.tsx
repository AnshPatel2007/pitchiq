"use client";

import { PageHeader } from "@/components/layout/PageHeader";
import { ScenarioSimulatorCard } from "@/components/dashboard/ScenarioSimulator";
import { Card } from "@/components/ui/Card";
import { Lightbulb } from "lucide-react";

export default function SimulatorPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Scenario Simulator"
        description="Run what-if simulations for any upcoming or live match"
      />

      <ScenarioSimulatorCard />

      <Card title="How It Works" subtitle="Understanding the scenario simulation engine" delay={0.3}>
        <div className="space-y-4">
          {[
            {
              scenario: "Pitch Conditions",
              prediction: "Dry / Green / Flat / Dusty / Damp",
              insight: "Pitch type directly impacts the balance between batting and bowling. Dry and dusty pitches favor spinners, while green and damp surfaces assist pace bowlers. Flat pitches are batting paradises.",
            },
            {
              scenario: "Weather Impact",
              prediction: "Sunny / Cloudy / Humid / Windy / Rain",
              insight: "Overcast and humid conditions aid swing bowling, reducing scoring rates. Clear skies favor batters. Rain risk can shorten the match, increasing variance and favoring aggressive teams.",
            },
            {
              scenario: "Toss & Decision",
              prediction: "Bat First / Bowl First",
              insight: "The toss winner gains a strategic advantage by choosing conditions. Bowling first in overcast conditions or batting first on flat pitches can shift probabilities by 3-5%.",
            },
            {
              scenario: "Team Rating Differential",
              prediction: "Based on ICC T20I Rankings",
              insight: "The baseline probability is computed from the rating gap between teams. Each rating point translates to approximately 0.8% probability shift, anchored at 50-50 for equally rated teams.",
            },
          ].map((s, i) => (
            <div key={i} className="rounded-xl border border-aqx-border bg-aqx-bg/50 p-4">
              <div className="flex items-start gap-3">
                <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-aqx-warning" />
                <div>
                  <h4 className="font-semibold text-aqx-text">{s.scenario}</h4>
                  <div className="mt-1 text-sm font-medium text-aqx-accent">{s.prediction}</div>
                  <p className="mt-2 text-sm text-aqx-text-muted">{s.insight}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
