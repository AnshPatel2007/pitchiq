"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Info, Clock, MapPin, Layers, CloudSun, Radio } from "lucide-react";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { useLive, type RealLiveState } from "./LiveMatchProvider";
import { useMatchData } from "@/components/data/MatchDataProvider";
import { formatOvers } from "@/lib/liveMatch";
import { getMatchLabel } from "@/data/matches";
import { getVenueConditions } from "@/data/venues";
import { cn } from "@/lib/utils";

const BALL_STYLES: Record<string, string> = {
  "4": "bg-aqx-chart-blue text-white",
  "6": "bg-aqx-chart-purple text-white",
  W: "bg-aqx-danger text-white",
  wd: "bg-aqx-warning/20 text-aqx-warning",
};

function BallChip({ label }: { label: string }) {
  return (
    <span
      className={cn(
        "flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold tabular-nums",
        BALL_STYLES[label] ?? "bg-aqx-card text-aqx-text-secondary"
      )}
    >
      {label}
    </span>
  );
}

// When nothing is genuinely live, the center is honest about it: the next
// scheduled match, a countdown to the first ball, and the model's current
// three-way view (win / no-result / win).
function NextMatchPanel() {
  const { featured, probsFor } = useMatchData();
  const probs = probsFor(featured);
  const conditions = getVenueConditions(featured.venue);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  let countdown = "—";
  if (now) {
    const ms = new Date(featured.startUtc).getTime() - now.getTime();
    if (ms <= 0) {
      countdown = "starting soon";
    } else {
      const totalMin = Math.floor(ms / 60_000);
      const d = Math.floor(totalMin / 1440);
      const h = Math.floor((totalMin % 1440) / 60);
      const m = totalMin % 60;
      countdown = d > 0 ? `${d}d ${h}h ${m}m` : h > 0 ? `${h}h ${m}m` : `${m}m`;
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-aqx-border bg-aqx-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-aqx-border bg-aqx-accent/5 px-5 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-aqx-accent" />
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-aqx-accent-hover">
            No Match Live — Next Up
          </span>
          <span className="text-xs text-aqx-text-muted">{getMatchLabel(featured)}</span>
        </div>
        <span className="flex items-center gap-1.5 text-xs font-semibold tabular-nums text-aqx-text-secondary">
          <Clock className="h-3.5 w-3.5 text-aqx-text-muted" />
          First ball in {countdown}
        </span>
      </div>

      <div className="grid grid-cols-1 items-center gap-5 p-5 lg:grid-cols-[auto_1fr]">
        {/* Teams */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <CountryFlag team={featured.team1Short} size="md" />
            <span className="text-lg font-bold tracking-tight text-aqx-text">
              {featured.team1Short}
            </span>
          </div>
          <span className="text-sm text-aqx-text-muted">vs</span>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold tracking-tight text-aqx-text">
              {featured.team2Short}
            </span>
            <CountryFlag team={featured.team2Short} size="md" />
          </div>
        </div>

        {/* Model view + conditions */}
        <div>
          {probs && (
            <>
              <div className="mb-2 flex items-center justify-between text-xs font-medium tabular-nums">
                <span className="text-aqx-text">
                  {featured.team1Short} {probs.team1}%
                </span>
                <span className="text-aqx-text-muted">No result {probs.abandoned}%</span>
                <span className="text-aqx-text">
                  {featured.team2Short} {probs.team2}%
                </span>
              </div>
              <div className="flex h-2.5 gap-[2px] overflow-hidden rounded-full bg-aqx-card">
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
            </>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-aqx-text-muted">
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {featured.venue}, {featured.city} · {featured.date}, {featured.time}
            </span>
            <span className="flex items-center gap-1">
              <Layers className="h-3 w-3" />
              {conditions.pitchLabel}
            </span>
            <span className="flex items-center gap-1">
              <CloudSun className="h-3 w-3" />
              {conditions.forecastLabel}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// REAL match mode — actual score from CricketData.org, win probability from
// our own In-Play v1 model. The free feed has no ball-by-ball, so nothing
// invented is shown: no striker/bowler tiles, no ball chips.
function RealLiveCenter({ live }: { live: RealLiveState }) {
  const [infoOpen, setInfoOpen] = useState(false);
  const probT1 = live.winProbTeam1;
  const probT2 = +(100 - probT1).toFixed(1);
  const syncAge = Math.max(
    0,
    Math.round((Date.now() - new Date(live.syncedAt).getTime()) / 60_000)
  );

  return (
    <div className="overflow-hidden rounded-xl border border-aqx-danger/25 bg-aqx-surface">
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-aqx-border bg-aqx-danger/5 px-5 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-aqx-danger opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-aqx-danger" />
          </span>
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-aqx-danger">
            Live Match Center
          </span>
          <span className="text-xs text-aqx-text-muted">
            {live.venue}, {live.city}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-md bg-aqx-success/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-aqx-success ring-1 ring-inset ring-aqx-success/25">
            <Radio className="h-3 w-3" />
            Live · CricketData.org
          </span>
          <span className="text-[10px] tabular-nums text-aqx-text-muted">
            synced {syncAge <= 0 ? "just now" : `${syncAge}m ago`}
          </span>
          <div className="relative">
            <button
              suppressHydrationWarning
              aria-label="About the in-play model"
              onClick={() => setInfoOpen((v) => !v)}
              onBlur={() => setInfoOpen(false)}
              className="rounded-md p-1 text-aqx-text-muted transition-colors hover:bg-aqx-hover hover:text-aqx-text"
            >
              <Info className="h-3.5 w-3.5" />
            </button>
            {infoOpen && (
              <div className="absolute right-0 top-full z-30 mt-1 w-72 rounded-lg border border-aqx-border bg-aqx-surface p-3 text-xs leading-relaxed text-aqx-text-secondary shadow-xl">
                <div className="mb-1 font-semibold text-aqx-text">PitchIQ In-Play v1</div>
                The score is the real match feed (CricketData.org). The win probability is
                computed by our own model from that state — first innings projects vs venue
                par; a chase uses a resources-remaining model. No external prediction feeds.
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-[1fr_minmax(300px,0.9fr)]">
        {/* Real scoreboard */}
        <div>
          <div className="flex items-center gap-3">
            <CountryFlag team={live.battingShort} size="md" />
            <div>
              <div className="text-[26px] font-bold leading-none tabular-nums tracking-tight text-aqx-text">
                {live.battingShort} {live.runs}/{live.wickets}
                <span className="ml-2 text-base font-semibold text-aqx-text-muted">
                  ({formatOvers(live.balls)})
                </span>
              </div>
              <div className="mt-1.5 text-xs tabular-nums text-aqx-text-muted">
                {live.innings === 2 && live.target !== undefined ? (
                  <>
                    Chasing {live.target} · need {live.target - live.runs} off{" "}
                    {live.ballsLeft} · RRR {live.requiredRR ?? "—"}
                  </>
                ) : (
                  <>1st innings · CRR {live.currentRR}</>
                )}
              </div>
            </div>
          </div>

          {/* Real match status from the feed */}
          <div className="mt-4 rounded-lg border border-aqx-border bg-aqx-bg/50 px-4 py-3 text-sm text-aqx-text-secondary">
            {live.statusText}
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-aqx-text-muted">
            Real match feed (score, toss, result) via CricketData.org — batter-level detail
            isn&apos;t part of the free feed, so PitchIQ shows only what&apos;s real.
          </p>
        </div>

        {/* In-play win probability — our model on the real state */}
        <div className="rounded-xl border border-aqx-border bg-aqx-bg/50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-aqx-text-muted">
              In-Play Win Probability
            </span>
            <span className="text-[10px] text-aqx-text-muted">PitchIQ In-Play v1</span>
          </div>
          <div className="mb-2 flex items-end justify-between">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-aqx-chart-blue" />
              <span className="text-sm font-semibold text-aqx-text">{live.team1Short}</span>
              <motion.span
                key={probT1}
                initial={{ opacity: 0.4 }}
                animate={{ opacity: 1 }}
                className="text-xl font-bold tabular-nums tracking-tight text-aqx-text"
              >
                {probT1}%
              </motion.span>
            </span>
            <span className="flex items-center gap-1.5">
              <motion.span
                key={probT2}
                initial={{ opacity: 0.4 }}
                animate={{ opacity: 1 }}
                className="text-xl font-bold tabular-nums tracking-tight text-aqx-text"
              >
                {probT2}%
              </motion.span>
              <span className="text-sm font-semibold text-aqx-text">{live.team2Short}</span>
              <span className="h-2.5 w-2.5 rounded-sm bg-aqx-chart-orange" />
            </span>
          </div>
          <div className="relative">
            <div className="flex h-3 gap-[3px] overflow-hidden rounded-full bg-aqx-card">
              <motion.div
                animate={{ width: `calc(${probT1}% - 1.5px)` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="rounded-full bg-aqx-chart-blue"
              />
              <motion.div
                animate={{ width: `calc(${probT2}% - 1.5px)` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="rounded-full bg-aqx-chart-orange"
              />
            </div>
            <div className="absolute left-1/2 top-1/2 h-[20px] w-px -translate-x-1/2 -translate-y-1/2 bg-aqx-text-muted/50" />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-aqx-text-muted">
            {live.innings === 1
              ? `Projecting the first innings against the ${live.venue} par score, weighted by wickets in hand.`
              : "Resources-remaining chase model: required rate vs deliveries and wickets left."}
          </p>
        </div>
      </div>
    </div>
  );
}

export function LiveMatchCenter() {
  const { sim, real } = useLive();
  const live = sim;
  const [infoOpen, setInfoOpen] = useState(false);

  // The REAL match takes absolute precedence over the simulation
  if (real) {
    return <RealLiveCenter live={real} />;
  }

  // No fixture inside its real match window → honest next-match panel
  if (!live) {
    return <NextMatchPanel />;
  }

  const inn = live.current;
  const striker = inn.batters[inn.strikerIdx];
  const nonStriker = inn.batters[inn.nonStrikerIdx];
  const bowler = inn.bowlers[inn.currentBowlerIdx];
  const finished = live.status === "finished";
  const probT1 = live.winProbTeam1;
  const probT2 = +(100 - probT1).toFixed(1);

  return (
    <div className="overflow-hidden rounded-xl border border-aqx-danger/25 bg-aqx-surface">
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-aqx-border bg-aqx-danger/5 px-5 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-aqx-danger opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-aqx-danger" />
          </span>
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-aqx-danger">
            {finished ? "Just Finished" : "Live Match Center"}
          </span>
          <span className="text-xs text-aqx-text-muted">
            {live.venue}, {live.city}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-aqx-card px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-aqx-text-muted">
            Simulated feed
          </span>
          <div className="relative">
            <button
              suppressHydrationWarning
              aria-label="About the in-play model"
              onClick={() => setInfoOpen((v) => !v)}
              onBlur={() => setInfoOpen(false)}
              className="rounded-md p-1 text-aqx-text-muted transition-colors hover:bg-aqx-hover hover:text-aqx-text"
            >
              <Info className="h-3.5 w-3.5" />
            </button>
            {infoOpen && (
              <div className="absolute right-0 top-full z-30 mt-1 w-72 rounded-lg border border-aqx-border bg-aqx-surface p-3 text-xs leading-relaxed text-aqx-text-secondary shadow-xl">
                <div className="mb-1 font-semibold text-aqx-text">PitchIQ In-Play v1</div>
                Win probability recomputes every ball from match state: score, wickets in
                hand, balls remaining and required rate — first innings projects vs venue
                par; a chase uses a resources-remaining model. Built in-house; no external
                prediction feeds.
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-[1fr_minmax(300px,0.9fr)]">
        {/* Scoreboard */}
        <div>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex items-center gap-3">
              <CountryFlag team={inn.battingShort} size="md" />
              <div>
                <div className="text-[26px] font-bold leading-none tabular-nums tracking-tight text-aqx-text">
                  {inn.battingShort} {inn.runs}/{inn.wickets}
                  <span className="ml-2 text-base font-semibold text-aqx-text-muted">
                    ({formatOvers(inn.balls)})
                  </span>
                </div>
                <div className="mt-1.5 text-xs tabular-nums text-aqx-text-muted">
                  {live.innings === 2 && live.target !== undefined ? (
                    finished ? (
                      <>1st inns: {live.first.battingShort} {live.first.runs}/{live.first.wickets}</>
                    ) : (
                      <>
                        Chasing {live.target} · need {live.target - inn.runs} off{" "}
                        {live.ballsLeft} · RRR {live.requiredRR ?? "—"}
                      </>
                    )
                  ) : (
                    <>1st innings · CRR {live.currentRR}</>
                  )}
                </div>
              </div>
            </div>
            {/* Last 6 balls */}
            {!finished && (
              <div className="flex items-center gap-1.5">
                {inn.recentBalls.map((b, i) => (
                  <BallChip key={`${i}-${b}`} label={b} />
                ))}
              </div>
            )}
          </div>

          {/* Result banner or batters/bowler detail */}
          {finished ? (
            <div className="mt-4 rounded-lg border border-aqx-success/25 bg-aqx-success/5 px-4 py-3 text-sm font-semibold text-aqx-success">
              {live.resultText} — next simulation cycle starting shortly
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div className="rounded-lg bg-aqx-bg/50 px-3 py-2">
                <div className="text-[11px] text-aqx-text-muted">On strike</div>
                <div className="truncate text-sm font-semibold tabular-nums text-aqx-text">
                  {striker?.name} {striker?.runs}
                  <span className="text-aqx-text-muted">({striker?.balls})</span> *
                </div>
              </div>
              <div className="rounded-lg bg-aqx-bg/50 px-3 py-2">
                <div className="text-[11px] text-aqx-text-muted">Non-striker</div>
                <div className="truncate text-sm font-semibold tabular-nums text-aqx-text">
                  {nonStriker?.name} {nonStriker?.runs}
                  <span className="text-aqx-text-muted">({nonStriker?.balls})</span>
                </div>
              </div>
              <div className="rounded-lg bg-aqx-bg/50 px-3 py-2">
                <div className="text-[11px] text-aqx-text-muted">Bowling</div>
                <div className="truncate text-sm font-semibold tabular-nums text-aqx-text">
                  {bowler?.name}{" "}
                  <span className="text-aqx-text-muted">
                    {bowler?.wickets}/{bowler?.runs} ({formatOvers(bowler?.balls ?? 0)})
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* In-play win probability */}
        <div className="rounded-xl border border-aqx-border bg-aqx-bg/50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-aqx-text-muted">
              In-Play Win Probability
            </span>
            <span className="text-[10px] text-aqx-text-muted">updates every ball</span>
          </div>
          <div className="mb-2 flex items-end justify-between">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-aqx-chart-blue" />
              <span className="text-sm font-semibold text-aqx-text">{live.team1Short}</span>
              <motion.span
                key={probT1}
                initial={{ opacity: 0.4 }}
                animate={{ opacity: 1 }}
                className="text-xl font-bold tabular-nums tracking-tight text-aqx-text"
              >
                {probT1}%
              </motion.span>
            </span>
            <span className="flex items-center gap-1.5">
              <motion.span
                key={probT2}
                initial={{ opacity: 0.4 }}
                animate={{ opacity: 1 }}
                className="text-xl font-bold tabular-nums tracking-tight text-aqx-text"
              >
                {probT2}%
              </motion.span>
              <span className="text-sm font-semibold text-aqx-text">{live.team2Short}</span>
              <span className="h-2.5 w-2.5 rounded-sm bg-aqx-chart-orange" />
            </span>
          </div>
          <div className="relative">
            <div className="flex h-3 gap-[3px] overflow-hidden rounded-full bg-aqx-card">
              <motion.div
                animate={{ width: `calc(${probT1}% - 1.5px)` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="rounded-full bg-aqx-chart-blue"
              />
              <motion.div
                animate={{ width: `calc(${probT2}% - 1.5px)` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="rounded-full bg-aqx-chart-orange"
              />
            </div>
            <div className="absolute left-1/2 top-1/2 h-[20px] w-px -translate-x-1/2 -translate-y-1/2 bg-aqx-text-muted/50" />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-aqx-text-muted">
            {finished
              ? "Final — the pre-match model gets a new data point and recalibrates."
              : live.innings === 1
                ? `Projecting the first innings against the ${live.venue} par score, weighted by wickets in hand.`
                : "Resources-remaining chase model: required rate vs deliveries and wickets left."}
          </p>
        </div>
      </div>
    </div>
  );
}
