"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { CountryFlag } from "@/components/ui/CountryFlag";
import {
  recentResults,
  seriesList,
  getEffectiveStatus,
  type MatchFixture,
  type EffectiveStatus,
} from "@/data/matches";
import { useMatchData } from "@/components/data/MatchDataProvider";
import { Calendar, MapPin, Trophy, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLive } from "@/components/live/LiveMatchProvider";
import { formatOvers } from "@/lib/liveMatch";

function SectionHeading({
  label,
  count,
  live,
}: {
  label: string;
  count: number;
  live?: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5">
      {live && (
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-aqx-danger opacity-60" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-aqx-danger" />
        </span>
      )}
      <h2 className="text-[15px] font-semibold tracking-tight text-aqx-text">{label}</h2>
      <span className="rounded-md bg-aqx-card px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-aqx-text-muted">
        {count}
      </span>
    </div>
  );
}

function TeamCell({
  short,
  name,
  score,
  align = "left",
}: {
  short: string;
  name: string;
  score?: string;
  align?: "left" | "right";
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-2.5",
        align === "right" && "flex-row-reverse text-right"
      )}
    >
      <CountryFlag team={short} size="sm" />
      <div className="min-w-0">
        <div className="truncate text-sm font-semibold text-aqx-text">{name}</div>
        {score && (
          <div className="text-xs tabular-nums text-aqx-text-secondary">{score}</div>
        )}
      </div>
    </div>
  );
}

function FixtureRow({ match, status }: { match: MatchFixture; status: EffectiveStatus }) {
  const { sim: live, real } = useLive();
  // The REAL feed can be live even slightly outside our scheduled window
  const realHere = real && real.fixtureId === match.id ? real : null;
  const isLive = status === "live" || !!realHere;
  const isDone = status === "completed";
  const isPending = status === "result-pending" && !realHere;
  const { probsFor } = useMatchData();
  const liveHere = isLive && live?.fixtureId === match.id ? live : null;
  // Always model-derived (incl. recorded-result form overlay) — moves
  // automatically as results land. undefined for ODIs: T20I-only model.
  const probs = isDone || isPending ? undefined : probsFor(match);
  const favored =
    probs &&
    (probs.team1 >= probs.team2
      ? { short: match.team1Short, pct: probs.team1, nr: probs.abandoned }
      : { short: match.team2Short, pct: probs.team2, nr: probs.abandoned });

  return (
    <div
      className={cn(
        "grid grid-cols-1 items-center gap-3 rounded-xl border p-4 transition-colors sm:grid-cols-[1fr_auto_1fr_minmax(180px,auto)]",
        isLive
          ? "border-aqx-danger/30 bg-aqx-danger/5"
          : "border-aqx-border bg-aqx-bg/50 hover:border-aqx-text-muted/35"
      )}
    >
      {/* Home team (team1 hosts in this dataset) */}
      <TeamCell short={match.team1Short} name={match.team1} score={match.team1Score} />

      <div className="text-center text-xs font-medium text-aqx-text-muted">vs</div>

      <TeamCell
        short={match.team2Short}
        name={match.team2}
        score={match.team2Score}
        align="right"
      />

      {/* Meta / status */}
      <div className="border-t border-aqx-border/60 pt-3 text-left sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
        <div className="flex items-center gap-2">
          {isLive ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-aqx-danger/15 px-2 py-0.5 text-[10px] font-bold tracking-wider text-aqx-danger ring-1 ring-inset ring-aqx-danger/25">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-aqx-danger" />
              LIVE
            </span>
          ) : (
            <Badge variant="default" className="text-[10px]">
              {match.format}
            </Badge>
          )}
          {realHere ? (
            <span className="text-xs font-bold tabular-nums text-aqx-text">
              {realHere.battingShort} {realHere.runs}/{realHere.wickets}{" "}
              <span className="font-medium text-aqx-text-muted">
                ({formatOvers(realHere.balls)})
              </span>
            </span>
          ) : liveHere && liveHere.status === "in-progress" ? (
            <span className="text-xs font-bold tabular-nums text-aqx-text">
              {liveHere.current.battingShort} {liveHere.current.runs}/
              {liveHere.current.wickets}{" "}
              <span className="font-medium text-aqx-text-muted">
                ({formatOvers(liveHere.current.balls)})
              </span>
            </span>
          ) : favored ? (
            <span className="text-xs font-semibold tabular-nums text-aqx-accent-hover">
              {favored.short} {favored.pct}%
              {favored.nr >= 8 && (
                <span className="ml-1.5 font-medium text-aqx-text-muted">
                  NR {favored.nr}%
                </span>
              )}
            </span>
          ) : (
            !isDone &&
            !isPending &&
            match.format !== "T20I" && (
              <span className="text-[11px] text-aqx-text-muted">
                outside T20I model
              </span>
            )
          )}
          {isPending && (
            <span className="rounded-md bg-aqx-warning/10 px-2 py-0.5 text-[10px] font-semibold text-aqx-warning ring-1 ring-inset ring-aqx-warning/25">
              RESULT PENDING
            </span>
          )}
        </div>
        {realHere ? (
          <div className="mt-1 text-[11px] font-medium tabular-nums text-aqx-accent-hover">
            {realHere.innings === 2 && realHere.target !== undefined
              ? `Need ${realHere.target - realHere.runs} off ${realHere.ballsLeft} · `
              : ""}
            {realHere.winProbTeam1 >= 50
              ? `${realHere.team1Short} ${realHere.winProbTeam1}%`
              : `${realHere.team2Short} ${(100 - realHere.winProbTeam1).toFixed(1)}%`}{" "}
            in-play
          </div>
        ) : (
          liveHere &&
          liveHere.status === "in-progress" && (
            <div className="mt-1 text-[11px] font-medium tabular-nums text-aqx-accent-hover">
              {liveHere.innings === 2 && liveHere.target !== undefined
                ? `Need ${liveHere.target - liveHere.current.runs} off ${liveHere.ballsLeft} · `
                : ""}
              {liveHere.winProbTeam1 >= 50
                ? `${liveHere.team1Short} ${liveHere.winProbTeam1}%`
                : `${liveHere.team2Short} ${(100 - liveHere.winProbTeam1).toFixed(1)}%`}{" "}
              in-play
            </div>
          )
        )}
        {isDone && match.result && (
          <div className="mt-1 text-xs font-medium text-aqx-warning">{match.result}</div>
        )}
        <div className="mt-1 flex items-center gap-1 text-[11px] text-aqx-text-muted">
          <Calendar className="h-3 w-3" />
          {match.date}
        </div>
        <div className="mt-0.5 flex items-center gap-1 text-[11px] text-aqx-text-muted">
          <MapPin className="h-3 w-3" />
          {match.venue}, {match.city}
        </div>
        {isDone && match.highlightPlayer && (
          <div className="mt-1 flex items-center gap-1 text-[11px] text-aqx-text-muted">
            <Zap className="h-3 w-3 text-aqx-warning" />
            {match.highlightPlayer}: {match.highlightStat}
          </div>
        )}
      </div>
    </div>
  );
}

export default function MatchesPage() {
  const { fixtures } = useMatchData();
  const [seriesFilter, setSeriesFilter] = useState("all");
  // Effective status needs the real clock — set after mount so SSR markup is
  // stable (everything renders as scheduled until the client hydrates).
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  // PitchIQ is a T20I model — the schedule shows T20Is only, never ODIs/Tests.
  const t20iFixtures = fixtures.filter((m) => m.format === "T20I");
  const availableSeries = seriesList.filter((s) =>
    t20iFixtures.some((m) => m.seriesId === s.id)
  );

  const filtered =
    seriesFilter === "all"
      ? t20iFixtures
      : t20iFixtures.filter((m) => m.seriesId === seriesFilter);

  const statusOf = (m: MatchFixture): EffectiveStatus =>
    getEffectiveStatus(m, now ?? new Date(0));

  const liveMatches = filtered.filter((m) => statusOf(m) === "live");
  const pendingMatches = filtered.filter((m) => statusOf(m) === "result-pending");
  const upcomingMatches = filtered.filter((m) => statusOf(m) === "upcoming");
  const completedMatches = filtered.filter((m) => statusOf(m) === "completed");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Matches"
        description="T20I schedule, results, and predictions across current series"
      />

      {/* Series Filter */}
      <div className="inline-flex max-w-full flex-wrap gap-1 rounded-lg border border-aqx-border bg-aqx-surface p-1">
        <button
          suppressHydrationWarning
          onClick={() => setSeriesFilter("all")}
          className={cn(
            "rounded-md px-3.5 py-1.5 text-[13px] font-medium transition-colors",
            seriesFilter === "all"
              ? "bg-aqx-accent text-white shadow-sm"
              : "text-aqx-text-muted hover:bg-aqx-hover hover:text-aqx-text-secondary"
          )}
        >
          All Series
        </button>
        {availableSeries.map((s) => (
          <button
            key={s.id}
            suppressHydrationWarning
            onClick={() => setSeriesFilter(s.id)}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-[13px] font-medium transition-colors",
              seriesFilter === s.id
                ? "bg-aqx-accent text-white shadow-sm"
                : "text-aqx-text-muted hover:bg-aqx-hover hover:text-aqx-text-secondary"
            )}
          >
            <CountryFlag team={s.team1Short} size="xs" />
            <span>
              {s.team1Short} vs {s.team2Short}
            </span>
            <CountryFlag team={s.team2Short} size="xs" />
          </button>
        ))}
      </div>

      {/* Live — only when a real match window is open */}
      {liveMatches.length > 0 && (
        <section className="space-y-3">
          <SectionHeading label="Live Now" count={liveMatches.length} live />
          {liveMatches.map((m) => (
            <FixtureRow key={m.id} match={m} status="live" />
          ))}
        </section>
      )}

      {/* Result pending — window closed, scorecard not yet entered */}
      {pendingMatches.length > 0 && (
        <section className="space-y-3">
          <SectionHeading label="Awaiting Result" count={pendingMatches.length} />
          {pendingMatches.map((m) => (
            <FixtureRow key={m.id} match={m} status="result-pending" />
          ))}
        </section>
      )}

      {/* Upcoming */}
      {upcomingMatches.length > 0 && (
        <section className="space-y-3">
          <SectionHeading label="Upcoming Fixtures" count={upcomingMatches.length} />
          {upcomingMatches.map((m) => (
            <FixtureRow key={m.id} match={m} status="upcoming" />
          ))}
        </section>
      )}

      {/* Results */}
      {completedMatches.length > 0 && (
        <section className="space-y-3">
          <SectionHeading label="Recent Results" count={completedMatches.length} />
          {completedMatches.map((m) => (
            <FixtureRow key={m.id} match={m} status="completed" />
          ))}
        </section>
      )}

      {/* T20 World Cup 2026 */}
      <Card title="T20 World Cup 2026" subtitle="India's historic third title" delay={0.2}>
        <div className="space-y-3">
          {recentResults.map((match) => (
            <div
              key={match.id}
              className="rounded-xl border border-aqx-accent/20 bg-aqx-accent/5 p-4"
            >
              <div className="mb-2 flex items-center gap-2">
                <Trophy className="h-4 w-4 text-aqx-warning" />
                <span className="text-sm font-medium text-aqx-warning">{match.series}</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-semibold tabular-nums text-aqx-text">
                    {match.team1} {match.team1Score} vs {match.team2} {match.team2Score}
                  </div>
                  <div className="mt-1 text-sm text-aqx-success">{match.result}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-aqx-text-muted">{match.venue}</div>
                  <div className="text-xs text-aqx-text-muted">{match.date}</div>
                  <div className="mt-1 text-xs font-medium text-aqx-accent-hover">
                    POTM: {match.potm}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
