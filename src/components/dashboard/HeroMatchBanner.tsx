"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { CountryFlag } from "@/components/ui/CountryFlag";
import type { MatchPrediction } from "@/types";
import { getMatchLabel } from "@/data/matches";
import { teamRankings } from "@/data/teams";
import { motion } from "framer-motion";
import { useSettings } from "@/lib/SettingsContext";
import { useLive } from "@/components/live/LiveMatchProvider";
import { useMatchData } from "@/components/data/MatchDataProvider";
import { getVenueConditions } from "@/data/venues";
import { SlidersHorizontal } from "lucide-react";

// The Bristol (4th T20I) summary is analyst-curated; any other featured match
// gets a generated narrative so the hero never shows stale editorial.
const CURATED_SUMMARY_FIXTURE = "eng-ind-t20i-4";

function generatedSummary(
  featured: { team1: string; team2: string; venue: string },
  probs: { team1: number; team2: number; abandoned: number } | undefined,
  drivers: { rating: number; teamForm: number; playerForm: number }
): string {
  const conditions = getVenueConditions(featured.venue);
  if (!probs) return `${featured.team1} vs ${featured.team2} at ${featured.venue}.`;
  const favored = probs.team1 >= probs.team2 ? featured.team1 : featured.team2;
  const other = favored === featured.team1 ? featured.team2 : featured.team1;
  const formSide = drivers.teamForm >= 0 ? featured.team1 : featured.team2;
  return `${favored} start favorites at ${featured.venue}. The form-first model has ${formSide}'s recent results as the dominant signal, with the ICC ranking gap capped as a minor input. Conditions read "${conditions.pitchLabel.toLowerCase()}" with a ${probs.abandoned}% no-result risk priced into the split — ${other}'s route back starts with winning the powerplay.`;
}

function teamMeta(shortName: string): string {
  const t = teamRankings.find((r) => r.shortName === shortName);
  return t ? `ICC #${t.rank} · Rating ${t.rating}` : "";
}

function DriverChip({ label, value }: { label: string; value: number }) {
  const color =
    value > 0 ? "var(--aqx-team-ind)" : value < 0 ? "var(--aqx-team-eng)" : "var(--aqx-text-muted)";
  return (
    <span className="flex items-center gap-1.5 text-xs">
      <span className="text-aqx-text-muted">{label}</span>
      <span className="font-semibold tabular-nums" style={{ color }}>
        {value > 0 ? "+" : ""}
        {value.toFixed(1)}
      </span>
    </span>
  );
}

// The product's core promise, front and center: who wins, by how much, and why.
export function HeroMatchBanner({ data }: { data: MatchPrediction }) {
  const { animationsEnabled } = useSettings();
  const { featured, probsFor, contextFor, confidence } = useMatchData();
  const { sim: live, real } = useLive();
  const featuredIsLive =
    real?.fixtureId === featured.id || live?.fixtureId === featured.id;
  const sameOrder = featured.team1Short === data.team1.shortName;
  // Three-way split: win probabilities conditioned on a result + the
  // no-result share from the venue's rain risk. Fixture team order (host
  // first) may differ from this card's display order — remap to match.
  const fixtureProbs = probsFor(featured);
  const probs =
    fixtureProbs &&
    (sameOrder
      ? fixtureProbs
      : {
          team1: fixtureProbs.team2,
          team2: fixtureProbs.team1,
          abandoned: fixtureProbs.abandoned,
        });
  // Engine context with the recorded-results form overlay; drivers remapped
  // to this card's team order (positive = favors data.team1)
  const fixtureContext = contextFor(featured);
  const context = {
    ...fixtureContext,
    drivers: sameOrder
      ? fixtureContext.drivers
      : {
          rating: -fixtureContext.drivers.rating,
          teamForm: -fixtureContext.drivers.teamForm,
          playerForm: -fixtureContext.drivers.playerForm,
        },
  };
  const team1Leads = (probs?.team1 ?? data.team1WinProb) >= (probs?.team2 ?? data.team2WinProb);

  const Wrapper = animationsEnabled ? motion.div : "div";
  const wrapperProps = animationsEnabled
    ? {
        initial: { opacity: 0, y: 14 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.5, ease: "easeOut" },
      }
    : {};

  return (
    <Wrapper
      {...(wrapperProps as any)}
      className="relative overflow-hidden rounded-xl border border-aqx-border bg-aqx-surface"
    >
      {/* Subtle sheen anchoring the hero */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-aqx-accent/[0.05] to-transparent" />

      <div className="relative p-6 md:p-8">
        {/* Eyebrow — honest about match state (live only inside the real window) */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {featuredIsLive ? (
              <>
                <span className="h-2 w-2 animate-pulse rounded-full bg-aqx-danger" />
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-aqx-danger">
                  Live Prediction
                </span>
              </>
            ) : (
              <>
                <span className="h-2 w-2 rounded-full bg-aqx-accent" />
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-aqx-accent-hover">
                  Next Match · {featured.date}
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="blue">{data.format}</Badge>
            <Badge variant="default">{getMatchLabel(featured)}</Badge>
          </div>
        </div>

        {/* Teams + probability */}
        <div className="mt-6 grid grid-cols-1 items-center gap-6 md:grid-cols-[1fr_auto_1fr]">
          <div className="flex items-center gap-4">
            <CountryFlag team={data.team1.shortName} size="lg" />
            <div>
              <div className="text-xl font-bold tracking-tight text-aqx-text">
                {data.team1.name}
              </div>
              <div className="text-xs text-aqx-text-muted">
                {teamMeta(data.team1.shortName)}
              </div>
            </div>
          </div>

          <div className="text-center text-sm font-medium text-aqx-text-muted">vs</div>

          <div className="flex items-center justify-end gap-4">
            <div className="text-right">
              <div className="text-xl font-bold tracking-tight text-aqx-text">
                {data.team2.name}
              </div>
              <div className="text-xs text-aqx-text-muted">
                {teamMeta(data.team2.shortName)}
              </div>
            </div>
            <CountryFlag team={data.team2.shortName} size="lg" />
          </div>
        </div>

        {/* Probability bar — three-way: win / no-result (rain) / win */}
        <div className="mt-6">
          <div className="relative mb-2.5 flex items-end justify-between">
            <div className="flex items-baseline gap-2">
              <span
                className={`text-3xl font-bold tabular-nums tracking-tight ${
                  team1Leads ? "text-aqx-text" : "text-aqx-text-muted"
                }`}
              >
                {(probs?.team1 ?? data.team1WinProb).toFixed(1)}%
              </span>
              <span className="text-xs text-aqx-text-muted">win probability</span>
            </div>
            {probs && (
              <span className="absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-medium tabular-nums text-aqx-text-muted">
                No result {probs.abandoned}%
              </span>
            )}
            <span
              className={`text-3xl font-bold tabular-nums tracking-tight ${
                team1Leads ? "text-aqx-text-muted" : "text-aqx-text"
              }`}
            >
              {(probs?.team2 ?? data.team2WinProb).toFixed(1)}%
            </span>
          </div>
          <div className="relative">
            <div className="flex h-3.5 gap-[3px] overflow-hidden rounded-full bg-aqx-card">
              <motion.div
                initial={animationsEnabled ? { width: 0 } : false}
                animate={{ width: `calc(${probs?.team1 ?? data.team1WinProb}% - 2px)` }}
                transition={{ duration: 1, ease: "easeOut", delay: 0.25 }}
                className="rounded-full"
                style={{ background: data.team1.primaryColor }}
              />
              {probs && (
                <motion.div
                  initial={animationsEnabled ? { width: 0 } : false}
                  animate={{ width: `calc(${probs.abandoned}% - 2px)` }}
                  transition={{ duration: 1, ease: "easeOut", delay: 0.25 }}
                  className="rounded-full bg-aqx-text-muted/40"
                />
              )}
              <motion.div
                initial={animationsEnabled ? { width: 0 } : false}
                animate={{ width: `calc(${probs?.team2 ?? data.team2WinProb}% - 2px)` }}
                transition={{ duration: 1, ease: "easeOut", delay: 0.25 }}
                className="rounded-full"
                style={{ background: data.team2.primaryColor }}
              />
            </div>
            <div className="absolute left-1/2 top-1/2 h-[22px] w-px -translate-x-1/2 -translate-y-1/2 bg-aqx-text-muted/50" />
            <div className="absolute left-1/2 top-full mt-1 -translate-x-1/2 text-[10px] font-medium tabular-nums text-aqx-text-muted">
              50%
            </div>
          </div>
        </div>

        {/* Meta chips — always the featured fixture, never stale editorial */}
        <div className="mt-7 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-aqx-text-muted">
          <span>{featured.date}, {featured.time}</span>
          <span aria-hidden className="text-aqx-text-muted/40">·</span>
          <span>{featured.venue}, {featured.city}</span>
          <span aria-hidden className="text-aqx-text-muted/40">·</span>
          <span>{featured.series}</span>
        </div>

        {/* Summary */}
        <div className="mt-4 rounded-lg border border-aqx-border bg-aqx-bg/50 p-4">
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-aqx-text-muted">
            Prediction Summary
          </div>
          <p className="text-sm leading-relaxed text-aqx-text-secondary">
            {featured.id === CURATED_SUMMARY_FIXTURE
              ? data.summary
              : generatedSummary(featured, fixtureProbs, fixtureContext.drivers)}
          </p>
        </div>

        {/* Confidence + drivers + model */}
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          <Badge variant="success">Confidence {confidence.value}%</Badge>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-l border-aqx-border pl-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-aqx-text-muted">
              Drivers
            </span>
            <DriverChip label="Rating" value={context.drivers.rating} />
            <DriverChip label="Team form" value={context.drivers.teamForm} />
            <DriverChip label="Player form" value={context.drivers.playerForm} />
            <Link
              href="/simulator"
              className="flex items-center gap-1 text-xs font-medium text-aqx-accent-hover transition-colors hover:text-aqx-accent"
            >
              <SlidersHorizontal className="h-3 w-3" />
              Open simulator
            </Link>
          </div>
          <span className="ml-auto text-xs text-aqx-text-muted">
            PitchIQ Ensemble v3.2 · 2,847 matches
          </span>
        </div>
      </div>
    </Wrapper>
  );
}
