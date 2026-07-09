import type { ScenarioInput, ScenarioResult, BaselineDrivers } from "@/types";
import { teamRankings } from "@/data/teams";
import { playerProfiles } from "@/data/players";
import { parseFormSeries } from "@/data/playerInsights";

export interface MatchContext {
  team1: string;
  team1Short: string;
  team2: string;
  team2Short: string;
  baselineTeam1Prob: number;
  baselineConfidence: number;
  baselineExpectedScore: number;
  /** Transparent decomposition of the baseline (positive favors team1) */
  drivers: BaselineDrivers;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Extra results recorded after the bundled dataset was authored (e.g. by the
 *  live engine finishing a match) — appended to each team's recent form. */
export type FormOverlay = Record<string, ("W" | "L")[]>;

/** Recent-form score from W/L/NR strings: +1 per win, −1 per loss, in [-1, 1].
 *  Overlay results are the newest — they enter the window and push the oldest
 *  bundled results out. */
function teamFormScore(shortName: string, overlay?: FormOverlay): number {
  const team = teamRankings.find((t) => t.shortName === shortName);
  const base = team?.recentForm ?? [];
  const extra = overlay?.[shortName] ?? [];
  const windowed = [...base, ...extra].slice(-Math.max(5, base.length));
  if (!windowed.length) return 0;
  const sum = windowed.reduce(
    (acc, r) => acc + (r === "W" ? 1 : r === "L" ? -1 : 0),
    0
  );
  return sum / windowed.length;
}

/** Aggregate current form of a team's top-ranked players, in [-1, 1].
 *  Batters: recent runs vs a 35-run par. Bowlers: recent wickets vs 1.5 par. */
function playerFormScore(shortName: string): number {
  const squad = playerProfiles
    .filter((p) => p.teamShortName === shortName)
    .sort((a, b) => a.iccRanking - b.iccRanking)
    .slice(0, 5);
  if (!squad.length) return 0;

  const scores = squad.map((p) => {
    const { values, kind } = parseFormSeries(p.recentForm);
    if (!values.length) return 0;
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    return kind === "wickets"
      ? clamp((avg - 1.5) / 1.5, -1, 1)
      : clamp((avg - 35) / 35, -1, 1);
  });
  return scores.reduce((a, b) => a + b, 0) / scores.length;
}

// Baseline is FORM-FIRST: recent results dominate, rankings are the minor,
// slow-moving signal (capped so a big rating gap can't drown out a form swing).
//   ~teamForm 50% · playerForm 25% · rating 25% of typical spread.
export function createMatchContext(
  team1Name: string,
  team1Short: string,
  team2Name: string,
  team2Short: string,
  overrideProb?: number,
  formOverlay?: FormOverlay,
): MatchContext {
  const t1 = teamRankings.find((t) => t.shortName === team1Short);
  const t2 = teamRankings.find((t) => t.shortName === team2Short);

  const diff = (t1?.rating ?? 240) - (t2?.rating ?? 240);

  // Raw components (percentage-point shifts from 50)
  let rating = clamp(diff * 0.25, -6, 6); // ranking lags reality — minor, capped
  let teamForm =
    (teamFormScore(team1Short, formOverlay) - teamFormScore(team2Short, formOverlay)) * 7;
  let playerForm = (playerFormScore(team1Short) - playerFormScore(team2Short)) * 4.5;

  const rawSum = rating + teamForm + playerForm;

  if (overrideProb !== undefined) {
    // A published probability exists (e.g. live fixture): rescale the
    // components so they explain that number — but only when the raw model
    // agrees in direction, otherwise keep the honest raw attribution.
    const target = overrideProb - 50;
    const k = Math.abs(rawSum) > 0.01 ? target / rawSum : 0;
    if (k > 0 && k <= 2.5) {
      rating *= k;
      teamForm *= k;
      playerForm *= k;
    }
  }

  const baseProb = overrideProb ?? clamp(50 + rawSum, 20, 80);

  return {
    team1: team1Name,
    team1Short,
    team2: team2Name,
    team2Short,
    baselineTeam1Prob: +baseProb.toFixed(1),
    baselineConfidence: 78.5,
    baselineExpectedScore: 175,
    drivers: {
      rating: +rating.toFixed(1),
      teamForm: +teamForm.toFixed(1),
      playerForm: +playerForm.toFixed(1),
    },
  };
}

const PITCH_MODIFIERS: Record<string, { delta: number; score: number; insightTemplate: string }> = {
  dry: { delta: 4, score: 182, insightTemplate: "Dry conditions favor spin bowling — spinners could be decisive" },
  green: { delta: -4, score: 168, insightTemplate: "Green-tinged pitch aids pace bowlers; seam movement expected" },
  flat: { delta: 0, score: 192, insightTemplate: "Flat pitch neutralizes bowling advantage, high-scoring match likely" },
  dusty: { delta: 6, score: 166, insightTemplate: "Dusty conditions give significant turn for spinners" },
  damp: { delta: -3, score: 162, insightTemplate: "Damp surface offers seam movement; pace attack will be key" },
};

const WEATHER_MODIFIERS: Record<string, { delta: number; score: number; insightTemplate: string }> = {
  sunny: { delta: 1, score: 6, insightTemplate: "Clear skies favor batting; high-scoring match expected" },
  cloudy: { delta: -3, score: -8, insightTemplate: "Overcast conditions enhance swing bowling; bowler-friendly" },
  humid: { delta: -2, score: -4, insightTemplate: "High humidity aids lateral movement for pace bowlers" },
  windy: { delta: 0, score: -6, insightTemplate: "Wind disrupts bowling trajectories and flight for spinners" },
  rain: { delta: -1, score: -14, insightTemplate: "Rain risk increases variance; shorter game possible" },
};

// Positive delta favors team1, negative favors team2
function getTossModifier(tossWinner: string, tossDecision: string, team1Short: string): { delta: number; insightTemplate: string } {
  const isTeam1Toss = tossWinner === "team1";
  if (tossDecision === "bat") {
    return isTeam1Toss
      ? { delta: 2, insightTemplate: `{team1} batting first sets the scoreboard pressure` }
      : { delta: -2, insightTemplate: `{team2} batting first applies pressure at home` };
  }
  // bowl
  return isTeam1Toss
    ? { delta: 3, insightTemplate: `{team1} bowling first exploits conditions early` }
    : { delta: -3, insightTemplate: `{team2} bowling first to exploit favorable conditions` };
}

export function calculateScenario(input: ScenarioInput, context: MatchContext): ScenarioResult {
  const pitch = PITCH_MODIFIERS[input.pitchCondition] || PITCH_MODIFIERS.flat;
  const weather = WEATHER_MODIFIERS[input.weather] || WEATHER_MODIFIERS.sunny;
  const toss = getTossModifier(input.tossWinner, input.tossDecision, context.team1Short);

  const totalDelta = pitch.delta + weather.delta + toss.delta;
  const rawProb = context.baselineTeam1Prob + totalDelta;
  const team1WinProb = Math.max(5, Math.min(95, rawProb));
  const team2WinProb = 100 - team1WinProb;

  const expectedFirstInnings = context.baselineExpectedScore + (pitch.score - context.baselineExpectedScore) + weather.score;
  const confidence = Math.max(60, context.baselineConfidence - Math.abs(totalDelta) * 0.5);

  // Pick the insight from the factor with the largest absolute delta
  const factors = [
    { abs: Math.abs(pitch.delta), insight: pitch.insightTemplate },
    { abs: Math.abs(weather.delta), insight: weather.insightTemplate },
    { abs: Math.abs(toss.delta), insight: toss.insightTemplate },
  ].sort((a, b) => b.abs - a.abs);

  const keyInsight = (factors[0].insight || "Baseline prediction maintained with current conditions.")
    .replace("{team1}", context.team1)
    .replace("{team2}", context.team2);

  const delta = +(team1WinProb - context.baselineTeam1Prob).toFixed(1);

  return {
    team1WinProb: +team1WinProb.toFixed(1),
    team2WinProb: +team2WinProb.toFixed(1),
    confidence: +confidence.toFixed(1),
    expectedFirstInnings,
    keyInsight,
    delta,
  };
}
