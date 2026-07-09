"use client";

import { useState, useMemo, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { Select, LockedField } from "@/components/ui/Select";
import type { ScenarioInput } from "@/types";
import { calculateScenario, createMatchContext } from "@/lib/scenarioEngine";
import { getVenueConditions } from "@/data/venues";
import { useMatchData } from "@/components/data/MatchDataProvider";
import { motion, AnimatePresence } from "framer-motion";
import { SlidersHorizontal, ArrowRight } from "lucide-react";

const WEATHER_OPTIONS = [
  { value: "sunny", label: "Sunny" },
  { value: "cloudy", label: "Cloudy" },
  { value: "humid", label: "Humid" },
  { value: "windy", label: "Windy" },
  { value: "rain", label: "Rain" },
];

const TOSS_DECISIONS = [
  { value: "bat", label: "Bat First" },
  { value: "bowl", label: "Bowl First" },
];

function DriverStat({ label, value }: { label: string; value: number }) {
  const color =
    value > 0
      ? "var(--aqx-chart-blue)"
      : value < 0
        ? "var(--aqx-chart-orange)"
        : "var(--aqx-text-muted)";
  return (
    <span className="flex items-center gap-1">
      <span className="text-aqx-text-muted">{label}</span>
      <span className="font-semibold tabular-nums" style={{ color }}>
        {value > 0 ? "+" : ""}
        {value.toFixed(1)}
      </span>
    </span>
  );
}

export function ScenarioSimulatorCard() {
  const { fixtures } = useMatchData();
  // Unplayed T20I fixtures only — the scenario engine models T20 cricket
  const availableMatches = useMemo(
    () =>
      fixtures
        .filter((m) => m.format === "T20I" && !m.result)
        .map((m) => ({
          id: m.id,
          label: `${m.team1Short} vs ${m.team2Short} — ${m.venue}, ${m.date}`,
          team1: m.team1,
          team1Short: m.team1Short,
          team2: m.team2,
          team2Short: m.team2Short,
          venue: m.venue,
        })),
    [fixtures]
  );

  const [selectedMatchId, setSelectedMatchId] = useState(availableMatches[0]?.id ?? "");
  const selectedMatch =
    availableMatches.find((m) => m.id === selectedMatchId) ?? availableMatches[0];

  // Ground truth for the selected venue: pitch is locked, forecast seeds weather
  const conditions = getVenueConditions(selectedMatch?.venue ?? "");

  // Baseline comes straight from the form-first model — no hardcoded numbers
  const context = useMemo(
    () =>
      selectedMatch
        ? createMatchContext(
            selectedMatch.team1,
            selectedMatch.team1Short,
            selectedMatch.team2,
            selectedMatch.team2Short,
          )
        : createMatchContext("Team A", "T1", "Team B", "T2"),
    [selectedMatch],
  );

  const [scenario, setScenario] = useState<ScenarioInput>({
    pitchCondition: conditions.pitchKey,
    weather: conditions.forecastKey,
    tossWinner: "team1",
    tossDecision: "bat",
  });

  // Re-seed pitch (always locked) and weather (forecast default) on match change
  useEffect(() => {
    setScenario((prev) => ({
      ...prev,
      pitchCondition: conditions.pitchKey,
      weather: conditions.forecastKey,
    }));
  }, [conditions.pitchKey, conditions.forecastKey]);

  const result = useMemo(() => calculateScenario(scenario, context), [scenario, context]);

  const update = (field: keyof ScenarioInput) => (value: string) => {
    setScenario((prev) => ({ ...prev, [field]: value }));
  };

  const tossOptions = [
    { value: "team1", label: context.team1 },
    { value: "team2", label: context.team2 },
  ];

  const isForecast = scenario.weather === conditions.forecastKey;

  return (
    <Card
      title="What-If Scenario Simulator"
      subtitle="Pitch comes from the ground report — adjust weather and toss to stress-test the prediction"
      delay={0.6}
      headerAction={
        <Badge variant="blue">
          <SlidersHorizontal className="mr-1 h-3 w-3" />
          Interactive
        </Badge>
      }
    >
      {/* Match Selector */}
      <div className="mb-6">
        <Select
          label="Select Match"
          value={selectedMatchId}
          onChange={setSelectedMatchId}
          options={availableMatches.map((m) => ({ value: m.id, label: m.label }))}
        />
      </div>

      {/* Match header */}
      <div className="mb-6 flex items-center justify-center gap-6">
        <div className="flex items-center gap-2">
          <CountryFlag team={context.team1Short} size="md" />
          <span className="text-lg font-bold tracking-tight text-aqx-text">
            {context.team1Short}
          </span>
        </div>
        <span className="text-sm font-medium text-aqx-text-muted">vs</span>
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold tracking-tight text-aqx-text">
            {context.team2Short}
          </span>
          <CountryFlag team={context.team2Short} size="md" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Controls */}
        <div className="grid grid-cols-2 gap-4">
          <LockedField
            label="Pitch — Ground Report"
            value={conditions.pitchLabel}
            hint={`Fixed by ${selectedMatch?.venue ?? "venue"} surface data`}
          />
          <Select
            label="Weather"
            value={scenario.weather}
            options={WEATHER_OPTIONS.map((o) => ({
              ...o,
              label: o.value === conditions.forecastKey ? `${o.label} — forecast` : o.label,
            }))}
            onChange={update("weather")}
            hint={isForecast ? conditions.forecastLabel : "Deviating from match-day forecast"}
          />
          <Select
            label="Toss Winner"
            value={scenario.tossWinner}
            options={tossOptions}
            onChange={update("tossWinner")}
          />
          <Select
            label="Toss Decision"
            value={scenario.tossDecision}
            options={TOSS_DECISIONS}
            onChange={update("tossDecision")}
          />

          {/* Baseline drivers */}
          <div className="col-span-2 rounded-lg border border-aqx-border bg-aqx-bg/50 px-4 py-3">
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-aqx-text-muted">
              Baseline drivers · {context.team1Short} perspective
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
              <DriverStat label="Rating" value={context.drivers.rating} />
              <DriverStat label="Team form" value={context.drivers.teamForm} />
              <DriverStat label="Player form" value={context.drivers.playerForm} />
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="rounded-xl border border-aqx-border bg-aqx-bg/50 p-5">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-aqx-text-muted">
              Scenario Result
            </span>
            <AnimatePresence mode="wait">
              <motion.div
                key={result.delta}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.2 }}
              >
                {result.delta !== 0 && (
                  <Badge variant={result.delta > 0 ? "success" : "danger"}>
                    {result.delta > 0 ? "+" : ""}
                    {result.delta}% {context.team1Short}
                  </Badge>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Probability bar */}
          <div className="mb-5">
            <div className="mb-2 flex justify-between text-sm font-semibold">
              <span className="flex items-center gap-1.5 text-aqx-text">
                <span className="h-2.5 w-2.5 rounded-sm bg-aqx-chart-blue" />
                {context.team1Short}{" "}
                <span className="tabular-nums">{result.team1WinProb}%</span>
              </span>
              <span className="flex items-center gap-1.5 text-aqx-text">
                <span className="tabular-nums">{result.team2WinProb}%</span>{" "}
                {context.team2Short}
                <span className="h-2.5 w-2.5 rounded-sm bg-aqx-chart-orange" />
              </span>
            </div>
            <div className="relative">
              <div className="flex h-3 gap-[3px] overflow-hidden rounded-full bg-aqx-card">
                <motion.div
                  animate={{ width: `calc(${result.team1WinProb}% - 1.5px)` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className="rounded-full bg-aqx-chart-blue"
                />
                <motion.div
                  animate={{ width: `calc(${result.team2WinProb}% - 1.5px)` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className="rounded-full bg-aqx-chart-orange"
                />
              </div>
              <div className="absolute left-1/2 top-1/2 h-[20px] w-px -translate-x-1/2 -translate-y-1/2 bg-aqx-text-muted/50" />
            </div>
          </div>

          {/* Stats row */}
          <div className="mb-4 grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-aqx-surface px-3 py-2">
              <div className="text-[11px] text-aqx-text-muted">Confidence</div>
              <div className="text-lg font-bold tabular-nums text-aqx-text">
                {result.confidence}%
              </div>
            </div>
            <div className="rounded-lg bg-aqx-surface px-3 py-2">
              <div className="text-[11px] text-aqx-text-muted">Expected 1st Innings</div>
              <div className="text-lg font-bold tabular-nums text-aqx-text">
                {result.expectedFirstInnings}
              </div>
            </div>
          </div>

          {/* Insight */}
          <AnimatePresence mode="wait">
            <motion.div
              key={result.keyInsight}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="rounded-lg bg-aqx-surface p-3"
            >
              <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-aqx-accent-hover">
                <ArrowRight className="h-3 w-3" />
                Key Insight
              </div>
              <p className="text-sm leading-relaxed text-aqx-text-secondary">
                {result.keyInsight}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Card>
  );
}
