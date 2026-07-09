"use client";

import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { ModelExplanationCard } from "@/components/dashboard/ModelExplanation";
import { AiConfidenceCard } from "@/components/dashboard/AiConfidence";
import { featureImportance } from "@/data/dashboard";
import { useMatchData } from "@/components/data/MatchDataProvider";
import { CheckCircle, XCircle, Clock, CloudRain, Brain } from "lucide-react";

const modelArchitecture = [
  {
    name: "Gradient Boosted Trees (XGBoost)",
    weight: "35%",
    description: "Handles tabular features like rankings, form, venue stats. Best for structured data.",
    accuracy: "89.2%",
  },
  {
    name: "Neural Network (LSTM)",
    weight: "25%",
    description: "Captures temporal patterns in team form and momentum across recent matches.",
    accuracy: "85.8%",
  },
  {
    name: "Random Forest",
    weight: "20%",
    description: "Robust baseline model with good generalization. Handles missing data well.",
    accuracy: "86.4%",
  },
  {
    name: "Logistic Regression",
    weight: "10%",
    description: "Simple baseline for calibrated probability estimation. Used for ensemble calibration.",
    accuracy: "82.1%",
  },
  {
    name: "Elo Rating Model",
    weight: "10%",
    description: "Dynamic rating system tracking team strength over time with venue adjustments.",
    accuracy: "84.5%",
  },
];

export default function ModelPage() {
  const { stats, confidence } = useMatchData();
  const { history, recentAccuracy, recentDecided, rollingAccuracy } = stats;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Model Performance"
        description="PitchIQ Ensemble v3.2 — architecture, accuracy, and prediction history"
      />

      {/* KPI Row — every accuracy figure is computed from results */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Overall Accuracy", value: `${rollingAccuracy}%`, note: "Rolling last 50 predictions", color: "text-aqx-success" },
          { label: "Recent Accuracy", value: `${recentAccuracy}%`, note: `Last ${recentDecided} decided matches`, color: "text-aqx-warning" },
          { label: "Ensemble Models", value: "5", note: "Weighted average", color: "text-aqx-accent-hover" },
          { label: "Training Data", value: "2,847", note: "T20I matches processed", color: "text-aqx-chart-purple" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-aqx-border bg-aqx-surface p-6 transition-[border-color] duration-200 hover:border-aqx-text-muted/40"
          >
            <div className="text-[13px] font-medium text-aqx-text-muted">{kpi.label}</div>
            <div className={`mt-2 text-3xl font-bold tabular-nums tracking-tight ${kpi.color}`}>
              {kpi.value}
            </div>
            <div className="mt-1 text-xs text-aqx-text-muted">{kpi.note}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <AiConfidenceCard model={confidence} />
        <ModelExplanationCard data={featureImportance} />
      </div>

      {/* Model Architecture */}
      <Card
        title="Ensemble Architecture"
        subtitle="PitchIQ blends five models, weighted by validation performance"
        delay={0.2}
      >
        <div className="space-y-3">
          {modelArchitecture.map((model) => {
            const weightPct = parseInt(model.weight, 10);
            return (
              <div
                key={model.name}
                className="rounded-xl border border-aqx-border bg-aqx-bg/50 p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-aqx-accent/10">
                      <Brain className="h-4 w-4 text-aqx-accent-hover" />
                    </span>
                    <div className="min-w-0">
                      <h4 className="font-semibold tracking-tight text-aqx-text">
                        {model.name}
                      </h4>
                      <p className="mt-1 text-sm text-aqx-text-muted">{model.description}</p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-lg font-bold tabular-nums text-aqx-accent-hover">
                      {model.weight}
                    </div>
                    <div className="text-xs tabular-nums text-aqx-success">
                      {model.accuracy} acc
                    </div>
                  </div>
                </div>
                {/* Ensemble weight bar */}
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-aqx-card">
                  <div
                    className="h-full rounded-full bg-aqx-chart-blue"
                    style={{ width: `${(weightPct / 35) * 100}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Prediction History — computed from fixture results, updates as the series continues */}
      <Card
        title="Prediction History"
        subtitle="Auto-updates as each match finishes — pending fixtures show the current published call"
        delay={0.3}
        headerAction={
          recentAccuracy < 60 ? (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-aqx-warning/10 px-2.5 py-1 text-xs font-medium text-aqx-warning ring-1 ring-inset ring-aqx-warning/25">
              <span className="h-1.5 w-1.5 rounded-full bg-aqx-warning" />
              Recalibrating — form weights raised after miss run
            </span>
          ) : undefined
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-aqx-border text-left text-xs font-semibold uppercase tracking-wider text-aqx-text-muted">
                <th className="pb-3 pr-4">Match</th>
                <th className="pb-3 pr-4">Prediction</th>
                <th className="pb-3 pr-4">Actual Result</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {history.map((row, i) => (
                <tr
                  key={i}
                  className="border-b border-aqx-border/50 transition-colors last:border-0 hover:bg-aqx-hover"
                >
                  <td className="py-3 pr-4 text-sm font-medium text-aqx-text">{row.match}</td>
                  <td className="py-3 pr-4 text-sm tabular-nums text-aqx-accent-hover">
                    {row.predicted}
                  </td>
                  <td className="py-3 pr-4 text-sm text-aqx-text-secondary">{row.actual}</td>
                  <td className="py-3">
                    {row.outcome === "correct" && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-aqx-success/10 px-2 py-0.5 text-xs font-medium text-aqx-success ring-1 ring-inset ring-aqx-success/25">
                        <CheckCircle className="h-3.5 w-3.5" />
                        Correct
                      </span>
                    )}
                    {row.outcome === "missed" && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-aqx-danger/10 px-2 py-0.5 text-xs font-medium text-aqx-danger ring-1 ring-inset ring-aqx-danger/25">
                        <XCircle className="h-3.5 w-3.5" />
                        Missed
                      </span>
                    )}
                    {row.outcome === "no-result" && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-aqx-card px-2 py-0.5 text-xs font-medium text-aqx-text-muted ring-1 ring-inset ring-aqx-border">
                        <CloudRain className="h-3.5 w-3.5" />
                        No Result
                      </span>
                    )}
                    {row.outcome === "pending" && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-aqx-accent/10 px-2 py-0.5 text-xs font-medium text-aqx-accent-hover ring-1 ring-inset ring-aqx-accent/25">
                        <Clock className="h-3.5 w-3.5" />
                        Pending
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
