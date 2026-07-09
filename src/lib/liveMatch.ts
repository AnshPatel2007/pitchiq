// ─────────────────────────────────────────────────────────────────────────
// PitchIQ live engine — two parts:
//
// 1. A deterministic ball-by-ball T20 simulation. It runs ONLY inside a
//    fixture's real scheduled match window (this demo has no live data feed,
//    and the UI labels the feed as simulated). The ball number is anchored to
//    the real start time at ~40s per delivery — genuine T20 pace — and the
//    match never loops: when it ends, it ends.
//
// 2. "PitchIQ In-Play v1" — our own win-probability model, no external APIs:
//    · 1st innings: project the final score by blending current run rate with
//      venue par, weighted by wickets in hand → logistic vs par, mixed with
//      the pre-match probability (which decays as evidence accumulates).
//    · 2nd innings: resources-remaining model (DLS-style) — expected runs the
//      chasing side can still score vs runs required → logistic.
// ─────────────────────────────────────────────────────────────────────────

import { playerProfiles } from "@/data/players";
import { getVenueConditions } from "@/data/venues";
import { createMatchContext } from "@/lib/scenarioEngine";
import type { MatchFixture } from "@/data/matches";

export const BALL_SECONDS = 40; // real-world T20 over rate ≈ one ball / 40s
export const BALLS_PER_INNINGS = 120;

/** Ball index for a fixture anchored to its REAL start time. */
export function ballIndexFor(fixture: MatchFixture, now: Date = new Date()): number {
  const elapsed = (now.getTime() - new Date(fixture.startUtc).getTime()) / 1000;
  return Math.max(0, Math.min(BALLS_PER_INNINGS * 2, Math.floor(elapsed / BALL_SECONDS)));
}

export interface BatterState {
  name: string;
  runs: number;
  balls: number;
  out: boolean;
}

export interface BowlerState {
  name: string;
  balls: number;
  runs: number;
  wickets: number;
}

export interface InningsState {
  battingShort: string;
  runs: number;
  wickets: number;
  balls: number; // legal deliveries bowled
  batters: BatterState[];
  strikerIdx: number;
  nonStrikerIdx: number;
  bowlers: BowlerState[];
  currentBowlerIdx: number;
  recentBalls: string[]; // last 6 outcomes: "•","1","2","4","6","W","wd"
}

export interface LiveMatchState {
  fixtureId: string;
  venue: string;
  city: string;
  team1Short: string; // fixture team order (host first); may bat first or second
  team2Short: string;
  team1Name: string; // full names — result text uses these
  team2Name: string;
  innings: 1 | 2;
  current: InningsState;
  first: InningsState;
  target?: number;
  status: "in-progress" | "finished";
  resultText?: string;
  /** In-play probability that team1 wins, 0–100 */
  winProbTeam1: number;
  currentRR: number;
  requiredRR?: number;
  ballsLeft: number;
}

// ── Deterministic PRNG ──────────────────────────────────────────────────
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// ── Squads ──────────────────────────────────────────────────────────────
// The dataset carries ~5 marquee players per team; pad to a realistic XI.
const EXTRA_SQUADS: Record<string, { batters: string[]; bowlers: string[] }> = {
  SA: {
    batters: ["Tristan Stubbs", "Dewald Brevis", "Ryan Rickelton", "Marco Jansen"],
    bowlers: ["Keshav Maharaj", "Lungi Ngidi", "Marco Jansen"],
  },
  AUS: {
    batters: ["Mitchell Marsh", "Tim David", "Cameron Green", "Matthew Short"],
    bowlers: ["Pat Cummins", "Nathan Ellis", "Cameron Green"],
  },
};

function buildSquad(shortName: string): { order: string[]; attack: string[] } {
  const squad = playerProfiles.filter((p) => p.teamShortName === shortName);
  const batters = squad
    .filter((p) => p.role !== "Bowler")
    .sort((a, b) => a.iccRanking - b.iccRanking)
    .map((p) => p.name);
  const bowlers = squad
    .filter((p) => p.role === "Bowler" || p.role === "All-Rounder")
    .sort((a, b) => a.iccRanking - b.iccRanking)
    .map((p) => p.name);
  const extra = EXTRA_SQUADS[shortName] ?? { batters: [], bowlers: [] };

  const order = [...batters, ...extra.batters, ...bowlers.filter((b) => !batters.includes(b))]
    .filter((v, i, a) => a.indexOf(v) === i)
    .slice(0, 11);
  while (order.length < 11) order.push(`${shortName} Player ${order.length + 1}`);

  const attack = [...bowlers, ...extra.bowlers]
    .filter((v, i, a) => a.indexOf(v) === i)
    .slice(0, 5);
  while (attack.length < 5) attack.push(`${shortName} Bowler ${attack.length + 1}`);

  return { order, attack };
}

// ── Ball outcome tables (weights) per phase ─────────────────────────────
type Outcome = { runs: number; wicket?: boolean; wide?: boolean; label: string };
const OUTCOMES: Outcome[] = [
  { runs: 0, label: "•" },
  { runs: 1, label: "1" },
  { runs: 2, label: "2" },
  { runs: 3, label: "3" },
  { runs: 4, label: "4" },
  { runs: 6, label: "6" },
  { runs: 0, wicket: true, label: "W" },
  { runs: 1, wide: true, label: "wd" },
];

// [dot, 1, 2, 3, 4, 6, W, wd]
const PHASE_WEIGHTS = {
  powerplay: [0.30, 0.30, 0.07, 0.01, 0.17, 0.06, 0.05, 0.04],
  middle: [0.33, 0.36, 0.09, 0.01, 0.10, 0.04, 0.045, 0.025],
  death: [0.24, 0.30, 0.09, 0.01, 0.14, 0.11, 0.08, 0.03],
};

function pickOutcome(rng: () => number, over: number, battingBoost: number): Outcome {
  const phase = over < 6 ? "powerplay" : over < 16 ? "middle" : "death";
  const w = [...PHASE_WEIGHTS[phase]];
  // Flat decks nudge boundaries up and wickets down (and vice versa)
  w[4] *= 1 + battingBoost;
  w[5] *= 1 + battingBoost;
  w[6] *= 1 - battingBoost;
  const total = w.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < OUTCOMES.length; i++) {
    r -= w[i];
    if (r <= 0) return OUTCOMES[i];
  }
  return OUTCOMES[0];
}

function newInnings(battingShort: string, order: string[], attack: string[]): InningsState {
  return {
    battingShort,
    runs: 0,
    wickets: 0,
    balls: 0,
    batters: order.map((name) => ({ name, runs: 0, balls: 0, out: false })),
    strikerIdx: 0,
    nonStrikerIdx: 1,
    bowlers: attack.map((name) => ({ name, balls: 0, runs: 0, wickets: 0 })),
    currentBowlerIdx: 0,
    recentBalls: [],
  };
}

function playInnings(
  innings: InningsState,
  rng: () => number,
  ballBudget: number,
  battingBoost: number,
  target?: number
): number {
  let ballsUsed = 0;
  let nextBatter = 2;

  while (
    ballsUsed < ballBudget &&
    innings.balls < BALLS_PER_INNINGS &&
    innings.wickets < 10 &&
    (target === undefined || innings.runs < target)
  ) {
    const over = Math.floor(innings.balls / 6);
    const outcome = pickOutcome(rng, over, battingBoost);
    const striker = innings.batters[innings.strikerIdx];
    const bowler = innings.bowlers[innings.currentBowlerIdx];

    if (outcome.wide) {
      innings.runs += 1;
      bowler.runs += 1;
    } else if (outcome.wicket) {
      striker.out = true;
      striker.balls += 1;
      bowler.balls += 1;
      bowler.wickets += 1;
      innings.wickets += 1;
      innings.balls += 1;
      if (nextBatter < innings.batters.length) {
        innings.strikerIdx = nextBatter;
        nextBatter += 1;
      }
    } else {
      striker.runs += outcome.runs;
      striker.balls += 1;
      bowler.runs += outcome.runs;
      bowler.balls += 1;
      innings.runs += outcome.runs;
      innings.balls += 1;
      if (outcome.runs % 2 === 1) {
        [innings.strikerIdx, innings.nonStrikerIdx] = [
          innings.nonStrikerIdx,
          innings.strikerIdx,
        ];
      }
    }

    innings.recentBalls = [...innings.recentBalls.slice(-5), outcome.label];

    // End of over: swap strike, rotate to the next bowler with overs left
    if (!outcome.wide && innings.balls % 6 === 0) {
      [innings.strikerIdx, innings.nonStrikerIdx] = [
        innings.nonStrikerIdx,
        innings.strikerIdx,
      ];
      const next = innings.bowlers.findIndex(
        (b, i) => i !== innings.currentBowlerIdx && b.balls < 24
      );
      if (next !== -1) innings.currentBowlerIdx = next;
    }

    // Wides consume a tick too — keeps the wall-clock mapping loop-safe
    ballsUsed += 1;
  }
  return ballsUsed;
}

// ── PitchIQ In-Play v1 ──────────────────────────────────────────────────
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

/** DLS-style resources remaining, in [0,1]. */
function resources(ballsLeft: number, wicketsLeft: number): number {
  return Math.pow(ballsLeft / BALLS_PER_INNINGS, 0.82) * Math.pow(wicketsLeft / 10, 0.62);
}

/** Minimal in-play state — works for both the sim and REAL live-API scores. */
export interface InPlaySnapshot {
  innings: 1 | 2;
  runs: number;
  wickets: number;
  balls: number;
  /** Required in the 2nd innings (first-innings total + 1). */
  target?: number;
}

// Probability that the side batting FIRST wins, from a bare score snapshot.
// Pure math (PitchIQ In-Play v1) — the caller maps back to team1/team2 order.
export function inPlayProbFromState(
  snap: InPlaySnapshot,
  par: number,
  prematchBatFirst: number
): number {
  if (snap.innings === 1) {
    const ballsLeft = BALLS_PER_INNINGS - snap.balls;
    const currentRR = snap.balls > 0 ? (snap.runs / snap.balls) * 6 : par / 20;
    const parRR = par / 20;
    // Confidence in the current rate grows with balls faced & wickets in hand
    const trust = Math.min(1, snap.balls / 48) * ((10 - snap.wickets) / 10);
    const projected = snap.runs + (ballsLeft / 6) * (trust * currentRR + (1 - trust) * parRR);
    const batting = sigmoid((projected - par) / 14);
    // Pre-match view decays as real evidence accumulates
    const evidence = Math.min(0.75, snap.balls / 90);
    const p = (1 - evidence) * (prematchBatFirst / 100) + evidence * batting;
    return +(p * 100).toFixed(1);
  }

  // 2nd innings: the side batting second is chasing; this returns P(bats-first wins)
  const runsNeeded = (snap.target ?? par + 1) - snap.runs;
  const ballsLeft = BALLS_PER_INNINGS - snap.balls;
  if (runsNeeded <= 0) return 0;
  if (ballsLeft <= 0 || snap.wickets >= 10) return 100;
  const expectedRemaining = resources(ballsLeft, 10 - snap.wickets) * (par * 1.05);
  const spread = 7 + ballsLeft * 0.12;
  const chase = sigmoid((expectedRemaining - runsNeeded) / spread);
  return +((1 - chase) * 100).toFixed(1);
}

/** Venue par score — shared by the sim and the real-live probability. */
export function venueParScore(venue: string): number {
  const conditions = getVenueConditions(venue);
  return conditions.pitchKey === "flat" ? 182 : conditions.pitchKey === "green" ? 168 : 175;
}

function inPlayProbBatFirst(
  state: LiveMatchState,
  par: number,
  prematchBatFirst: number
): number {
  if (state.status === "finished") {
    const batFirstName =
      state.first.battingShort === state.team1Short ? state.team1Name : state.team2Name;
    return state.resultText?.startsWith(batFirstName) ? 100 : 0;
  }
  const inn = state.current;
  return inPlayProbFromState(
    { innings: state.innings, runs: inn.runs, wickets: inn.wickets, balls: inn.balls, target: state.target },
    par,
    prematchBatFirst
  );
}

// ── Public API ──────────────────────────────────────────────────────────
export function simulateToBall(fixture: MatchFixture, ballsElapsed: number): LiveMatchState {
  const rng = mulberry32(hashString(fixture.id));
  const conditions = getVenueConditions(fixture.venue);
  const battingBoost =
    conditions.pitchKey === "flat" ? 0.18 : conditions.pitchKey === "green" ? -0.1 : 0.04;
  const par = venueParScore(fixture.venue);

  // Toss: which side bats first. Defaults to the home side (team1); a fixture
  // can override it (e.g. India won the toss and chose to bat).
  const team1BatsFirst =
    (fixture.battingFirstShort ?? fixture.team1Short) === fixture.team1Short;
  const batFirstShort = team1BatsFirst ? fixture.team1Short : fixture.team2Short;
  const batSecondShort = team1BatsFirst ? fixture.team2Short : fixture.team1Short;
  const batFirstName = team1BatsFirst ? fixture.team1 : fixture.team2;
  const batSecondName = team1BatsFirst ? fixture.team2 : fixture.team1;

  const squadFirst = buildSquad(batFirstShort);
  const squadSecond = buildSquad(batSecondShort);
  // Pre-match probability is P(team1); convert to P(bats-first side) for the
  // in-play blend, then map the result back to team1 at the end.
  const prematchTeam1 = createMatchContext(
    fixture.team1,
    fixture.team1Short,
    fixture.team2,
    fixture.team2Short
  ).baselineTeam1Prob;
  const prematchBatFirst = team1BatsFirst ? prematchTeam1 : 100 - prematchTeam1;

  const capped = Math.min(ballsElapsed, BALLS_PER_INNINGS * 2);
  // Batting side faces the OPPONENT's bowling attack.
  const first = newInnings(batFirstShort, squadFirst.order, squadSecond.attack);
  const usedFirst = playInnings(first, rng, Math.min(capped, BALLS_PER_INNINGS), battingBoost);

  const state: LiveMatchState = {
    fixtureId: fixture.id,
    venue: fixture.venue,
    city: fixture.city,
    team1Short: fixture.team1Short, // labels stay in fixture (host-first) order
    team2Short: fixture.team2Short,
    team1Name: fixture.team1,
    team2Name: fixture.team2,
    innings: 1,
    current: first,
    first,
    status: "in-progress",
    winProbTeam1: 50,
    currentRR: first.balls ? +((first.runs / first.balls) * 6).toFixed(2) : 0,
    ballsLeft: BALLS_PER_INNINGS - first.balls,
  };

  const firstDone = first.balls >= BALLS_PER_INNINGS || first.wickets >= 10;

  if (firstDone && capped > usedFirst) {
    const target = first.runs + 1;
    const second = newInnings(batSecondShort, squadSecond.order, squadFirst.attack);
    playInnings(second, rng, capped - usedFirst, battingBoost, target);

    state.innings = 2;
    state.current = second;
    state.target = target;
    state.currentRR = second.balls ? +((second.runs / second.balls) * 6).toFixed(2) : 0;
    state.ballsLeft = BALLS_PER_INNINGS - second.balls;
    state.requiredRR =
      state.ballsLeft > 0
        ? +(((target - second.runs) / state.ballsLeft) * 6).toFixed(2)
        : undefined;

    const chased = second.runs >= target;
    const secondDone =
      chased || second.balls >= BALLS_PER_INNINGS || second.wickets >= 10;
    if (secondDone) {
      state.status = "finished";
      // Full team names — matches real-API result text and the accuracy grader
      if (chased) {
        state.resultText = `${batSecondName} won by ${10 - second.wickets} wicket${
          10 - second.wickets === 1 ? "" : "s"
        }`;
      } else if (second.runs === target - 1) {
        state.resultText = "Match tied";
      } else {
        state.resultText = `${batFirstName} won by ${target - 1 - second.runs} runs`;
      }
    }
  }

  const pBatFirst = inPlayProbBatFirst(state, par, prematchBatFirst);
  state.winProbTeam1 = team1BatsFirst ? pBatFirst : +(100 - pBatFirst).toFixed(1);
  return state;
}

export function formatOvers(balls: number): string {
  return `${Math.floor(balls / 6)}.${balls % 6}`;
}

/** Full result payload from a finished simulation — used to auto-record the
 *  match so history, accuracy, form and the next prediction update themselves. */
export function buildResultPayload(state: LiveMatchState): {
  result: string;
  team1Score: string;
  team2Score: string;
  highlightPlayer?: string;
  highlightStat?: string;
} | null {
  if (state.status !== "finished" || !state.resultText) return null;

  const scoreOf = (inn: InningsState) =>
    `${inn.runs}/${inn.wickets} (${formatOvers(inn.balls)} ov)`;

  // Top scorer across both innings as the highlight
  const allBatters = [
    ...state.first.batters,
    ...(state.innings === 2 ? state.current.batters : []),
  ].filter((b) => b.balls > 0);
  const top = allBatters.sort((a, b) => b.runs - a.runs)[0];

  // Scores are keyed to fixture team order (team1 = host). The bats-first side
  // may be team1 or team2, so map the two innings accordingly.
  const firstScore = scoreOf(state.first);
  const secondScore = state.innings === 2 ? scoreOf(state.current) : "";
  const team1BatsFirst = state.first.battingShort === state.team1Short;

  return {
    result: state.resultText,
    team1Score: team1BatsFirst ? firstScore : secondScore,
    team2Score: team1BatsFirst ? secondScore : firstScore,
    highlightPlayer: top?.name,
    highlightStat: top ? `${top.runs}${top.out ? "" : "*"} off ${top.balls} balls` : undefined,
  };
}
