"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { getEffectiveStatus, type MatchFixture } from "@/data/matches";
import {
  simulateToBall,
  ballIndexFor,
  buildResultPayload,
  inPlayProbFromState,
  venueParScore,
  BALLS_PER_INNINGS,
  type LiveMatchState,
} from "@/lib/liveMatch";
import { useMatchData } from "@/components/data/MatchDataProvider";

// Two live layers, real first:
//  · REAL — CricketData.org /cricScore via /api/cricket/live. Actual score,
//    actual toss, actual result; our own In-Play v1 model prices the win
//    probability from the real state. Recorded with source "live-api".
//  · SIM — deterministic fallback (clearly labeled) when there is no key, the
//    feed is down, or it doesn't carry the match. Never runs for a fixture
//    the real feed covers.
//
// When either layer sees a finished match, the result is recorded
// AUTOMATICALLY via MatchDataProvider.recordResult — real results override
// simulated ones.

interface FeedMatch {
  externalId: string;
  team1: string;
  team1Short: string;
  team2: string;
  team2Short: string;
  t1Score?: { runs: number; wickets: number; balls: number };
  t2Score?: { runs: number; wickets: number; balls: number };
  t1ScoreText?: string;
  t2ScoreText?: string;
  statusText: string;
  series: string;
  dateTimeGMT: string;
  phase: "live" | "finished" | "upcoming";
}

export interface RealLiveState {
  fixtureId: string;
  venue: string;
  city: string;
  team1Short: string; // fixture (host-first) order
  team2Short: string;
  battingShort: string;
  innings: 1 | 2;
  runs: number;
  wickets: number;
  balls: number;
  target?: number;
  currentRR: number;
  requiredRR?: number;
  ballsLeft: number;
  statusText: string;
  /** In-play probability that fixture team1 wins, from PitchIQ In-Play v1 */
  winProbTeam1: number;
  finished: boolean;
  syncedAt: string;
}

export type RealFeedStatus = "idle" | "connected" | "unconfigured" | "error";

interface LiveValue {
  sim: LiveMatchState | null;
  real: RealLiveState | null;
  realFeed: RealFeedStatus;
  realSyncedAt?: string;
}

const LiveMatchContext = createContext<LiveValue>({
  sim: null,
  real: null,
  realFeed: "idle",
});

/** "England won by 8 runs" with a short-code winner → full fixture name. */
function normalizeResultText(text: string, fixture: MatchFixture): string {
  const winner = text.split(" won")[0].trim();
  if (winner === fixture.team1Short) return text.replace(winner, fixture.team1);
  if (winner === fixture.team2Short) return text.replace(winner, fixture.team2);
  return text;
}

/** Who bats first: parse the toss from the status, else the fixture hint. */
function batsFirstShort(entry: FeedMatch, fixture: MatchFixture): string {
  const m = entry.statusText.match(/^(.*?)\s+(?:opt|elected|chose)\s+to\s+(bat|bowl|field)/i);
  if (m) {
    const side = m[1].trim().toLowerCase();
    const choseBat = m[2].toLowerCase() === "bat";
    const isTeam1 =
      side === fixture.team1.toLowerCase() || side === fixture.team1Short.toLowerCase();
    const tossWinnerShort = isTeam1 ? fixture.team1Short : fixture.team2Short;
    const otherShort = isTeam1 ? fixture.team2Short : fixture.team1Short;
    return choseBat ? tossWinnerShort : otherShort;
  }
  return fixture.battingFirstShort ?? fixture.team1Short;
}

/** Build the real live state for a fixture from a feed entry. */
function buildRealState(
  entry: FeedMatch,
  fixture: MatchFixture,
  prematchTeam1: number,
  syncedAt: string
): RealLiveState | null {
  // Map feed team order onto fixture team order by short name
  const feedT1IsFixtureT1 = entry.team1Short === fixture.team1Short;
  const score1 = feedT1IsFixtureT1 ? entry.t1Score : entry.t2Score; // fixture team1's innings
  const score2 = feedT1IsFixtureT1 ? entry.t2Score : entry.t1Score; // fixture team2's innings
  if (!score1 && !score2) return null; // nothing on the board yet

  const firstShort = batsFirstShort(entry, fixture);
  const team1BatsFirst = firstShort === fixture.team1Short;
  const batFirstScore = team1BatsFirst ? score1 : score2;
  const batSecondScore = team1BatsFirst ? score2 : score1;

  // Exactly one innings on the board → 1st innings; both → the chase.
  const innings: 1 | 2 = batFirstScore && batSecondScore ? 2 : 1;
  const current =
    innings === 2 ? batSecondScore! : (batFirstScore ?? batSecondScore)!;
  const battingShort =
    innings === 2
      ? team1BatsFirst
        ? fixture.team2Short
        : fixture.team1Short
      : firstShort;
  const target = innings === 2 && batFirstScore ? batFirstScore.runs + 1 : undefined;

  const ballsLeft = Math.max(0, BALLS_PER_INNINGS - current.balls);
  const pBatFirst = inPlayProbFromState(
    { innings, runs: current.runs, wickets: current.wickets, balls: current.balls, target },
    venueParScore(fixture.venue),
    team1BatsFirst ? prematchTeam1 : 100 - prematchTeam1
  );

  return {
    fixtureId: fixture.id,
    venue: fixture.venue,
    city: fixture.city,
    team1Short: fixture.team1Short,
    team2Short: fixture.team2Short,
    battingShort,
    innings,
    runs: current.runs,
    wickets: current.wickets,
    balls: current.balls,
    target,
    currentRR: current.balls ? +((current.runs / current.balls) * 6).toFixed(2) : 0,
    requiredRR:
      target !== undefined && ballsLeft > 0
        ? +(((target - current.runs) / ballsLeft) * 6).toFixed(2)
        : undefined,
    ballsLeft,
    statusText: entry.statusText,
    winProbTeam1: team1BatsFirst ? pBatFirst : +(100 - pBatFirst).toFixed(1),
    finished: entry.phase === "finished",
    syncedAt,
  };
}

export function LiveMatchProvider({ children }: { children: React.ReactNode }) {
  const { fixtures, recordResult, contextFor } = useMatchData();
  const [sim, setSim] = useState<LiveMatchState | null>(null);
  const [real, setReal] = useState<RealLiveState | null>(null);
  const [realFeed, setRealFeed] = useState<RealFeedStatus>("idle");
  const [realSyncedAt, setRealSyncedAt] = useState<string | undefined>();
  const recordedRef = useRef<Set<string>>(new Set());
  // Fixture ids the real feed covers (live or finished) — sim never touches these
  const realCoveredRef = useRef<Set<string>>(new Set());

  // ── REAL layer: poll /api/cricket/live around T20I windows ─────────────
  useEffect(() => {
    let cancelled = false;

    const matchFixtureFor = (entry: FeedMatch): MatchFixture | undefined => {
      const pair = new Set([entry.team1Short, entry.team2Short]);
      const entryDate = entry.dateTimeGMT.slice(0, 10);
      return fixtures.find(
        (f) =>
          f.format === "T20I" &&
          pair.has(f.team1Short) &&
          pair.has(f.team2Short) &&
          f.startUtc.slice(0, 10) === entryDate
      );
    };

    const relevantNow = () => {
      const now = Date.now();
      return fixtures.some((f) => {
        if (f.format !== "T20I") return false;
        const start = new Date(f.startUtc).getTime();
        // generous window: real starts drift from the scheduled slot
        return now >= start - 2 * 3600_000 && now <= start + 7 * 3600_000;
      });
    };

    const poll = async () => {
      if (!relevantNow() && realCoveredRef.current.size === 0) {
        if (!cancelled) setReal(null);
        return;
      }
      try {
        const res = await fetch("/api/cricket/live");
        if (res.status === 503) {
          if (!cancelled) setRealFeed("unconfigured");
          return;
        }
        if (!res.ok) throw new Error(`${res.status}`);
        const payload = await res.json();
        if (cancelled || payload.source !== "cricapi") return;
        setRealFeed("connected");
        setRealSyncedAt(payload.syncedAt);

        let liveState: RealLiveState | null = null;
        for (const entry of payload.matches as FeedMatch[]) {
          const fixture = matchFixtureFor(entry);
          if (!fixture) continue;

          if (entry.phase === "live" || entry.phase === "finished") {
            realCoveredRef.current.add(fixture.id);
          }

          // Record REAL results (they override simulated ones upstream)
          if (
            entry.phase === "finished" &&
            !fixture.result &&
            !recordedRef.current.has(`real-${fixture.id}`)
          ) {
            recordedRef.current.add(`real-${fixture.id}`);
            const feedT1IsFixtureT1 = entry.team1Short === fixture.team1Short;
            recordResult(fixture.id, {
              result: normalizeResultText(entry.statusText, fixture),
              team1Score: feedT1IsFixtureT1 ? entry.t1ScoreText : entry.t2ScoreText,
              team2Score: feedT1IsFixtureT1 ? entry.t2ScoreText : entry.t1ScoreText,
              source: "live-api",
            });
          }

          if (entry.phase === "live" && !liveState) {
            liveState = buildRealState(
              entry,
              fixture,
              contextFor(fixture).baselineTeam1Prob,
              payload.syncedAt
            );
          }
        }
        if (!cancelled) setReal(liveState);
      } catch {
        if (!cancelled) setRealFeed((s) => (s === "connected" ? s : "error"));
      }
    };

    poll();
    const id = setInterval(poll, 60_000); // server cache (180s) bounds upstream calls
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [fixtures, recordResult, contextFor]);

  // ── SIM layer: fallback only, never for fixtures the real feed covers ──
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const fixture = fixtures.find(
        (m) =>
          m.format === "T20I" &&
          getEffectiveStatus(m, now) === "live" &&
          !realCoveredRef.current.has(m.id)
      );
      // Sweep T20Is whose window closed without a recorded result — the sim
      // knows how they ended, so record and move on (self-healing). Skipped
      // for real-feed-covered fixtures: their real result arrives from the API.
      const pendingT20 = fixtures.filter(
        (m) =>
          m.format === "T20I" &&
          !m.result &&
          getEffectiveStatus(m, now) === "result-pending" &&
          !recordedRef.current.has(m.id) &&
          !realCoveredRef.current.has(m.id)
      );
      for (const m of pendingT20) {
        const finished = simulateToBall(m, 240);
        const payload = buildResultPayload(finished);
        if (payload) {
          recordedRef.current.add(m.id);
          recordResult(m.id, { ...payload, source: "simulated-feed" });
        }
      }

      if (!fixture) {
        setSim(null);
        return;
      }

      const next = simulateToBall(fixture, ballIndexFor(fixture, now));
      setSim(next);

      // The moment the simulated match ends, record its result
      if (next.status === "finished" && !recordedRef.current.has(fixture.id)) {
        const payload = buildResultPayload(next);
        if (payload) {
          recordedRef.current.add(fixture.id);
          recordResult(fixture.id, { ...payload, source: "simulated-feed" });
        }
      }
    };

    tick();
    const id = setInterval(tick, 10_000);
    return () => clearInterval(id);
  }, [fixtures, recordResult]);

  return (
    <LiveMatchContext.Provider value={{ sim, real, realFeed, realSyncedAt }}>
      {children}
    </LiveMatchContext.Provider>
  );
}

/** Full live value: real feed (preferred), sim fallback, feed status. */
export function useLive(): LiveValue {
  return useContext(LiveMatchContext);
}

/** Back-compat: the simulated state only (null when the sim isn't running). */
export function useLiveMatch(): LiveMatchState | null {
  return useContext(LiveMatchContext).sim;
}
