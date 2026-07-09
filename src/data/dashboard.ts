import type {
  MatchPrediction,
  KeyFactor,
  MomentumPoint,
  PlayerMatchup,
  FeatureImportance,
} from "@/types";
import { createMatchContext } from "@/lib/scenarioEngine";
import { modelStats, computeConfidence } from "@/data/modelStats";

// ── Curated editorial content for the featured series. All live numbers
// (KPIs, probabilities, confidence, featured pitch/weather/venue data) are
// computed in MatchDataProvider — this file carries only the analyst-written
// narrative and reference datasets.

const featuredContext = createMatchContext("India", "IND", "England", "ENG");
const indiaWinProb = featuredContext.baselineTeam1Prob;
const englandWinProb = +(100 - indiaWinProb).toFixed(1);
const confidenceModel = computeConfidence(modelStats);

export const matchPrediction: MatchPrediction = {
  team1: {
    name: "India",
    shortName: "IND",
    primaryColor: "var(--aqx-team-ind)",
  },
  team2: {
    name: "England",
    shortName: "ENG",
    primaryColor: "var(--aqx-team-eng)",
  },
  venue: "County Ground, Bristol",
  date: "July 9, 2026",
  competition: "India tour of England 2026 - T20I Series",
  format: "T20I",
  team1WinProb: indiaWinProb,
  team2WinProb: englandWinProb,
  confidence: confidenceModel.value,
  summary:
    "England are favorites for the first time this series. India remain ICC #1, but the form-first model now weighs England's surge — a tight chase at Old Trafford and a 125-run demolition at Trent Bridge — above the ranking gap. India are winless in their last four T20Is, and Bristol's flat deck rewards the in-form batting side. India's path back runs through Abhishek Sharma's powerplay and winning the Salt–Arshdeep duel.",
};

export const keyFactors: KeyFactor[] = [
  {
    factor: "Series Momentum",
    contribution: 28,
    direction: "favors_team2",
    description: "England lead 2-0; India winless in their last four T20Is",
  },
  {
    factor: "Home Advantage",
    contribution: 18,
    direction: "favors_team2",
    description: "England unbeaten at home in 2026; crowd and conditions familiar",
  },
  {
    factor: "Batting Form",
    contribution: 16,
    direction: "favors_team2",
    description: "England 201/7 then bowled India out for 76 at Trent Bridge; Abhishek quiet since the 1st T20I",
  },
  {
    factor: "Venue & Pitch",
    contribution: 15,
    direction: "favors_team1",
    description: "Bristol's flat deck and short boundaries suit India's six-hitting depth",
  },
  {
    factor: "Team Rankings",
    contribution: 14,
    direction: "favors_team1",
    description: "India still #1 (272) vs England #2 (265) — but ranking lags form",
  },
  {
    factor: "Weather Conditions",
    contribution: 9,
    direction: "neutral",
    description: "Mostly sunny in Bristol, 12% rain risk — minimal swing on offer",
  },
];

export const momentumData: MomentumPoint[] = [
  { match: 1, team1Rating: 268, team2Rating: 255, label: "vs NZ WC SF" },
  { match: 2, team1Rating: 271, team2Rating: 253, label: "vs NZ WC Final (W)" },
  { match: 3, team1Rating: 275, team2Rating: 256, label: "vs IRE 1st T20I (W)" },
  { match: 4, team1Rating: 274, team2Rating: 258, label: "vs IRE 2nd T20I (W)" },
  { match: 5, team1Rating: 276, team2Rating: 257, label: "vs IRE 3rd T20I (L)" },
  { match: 6, team1Rating: 275, team2Rating: 259, label: "vs ENG 1st T20I (NR)" },
  { match: 7, team1Rating: 273, team2Rating: 262, label: "vs ENG 2nd T20I (L)" },
  { match: 8, team1Rating: 272, team2Rating: 265, label: "vs ENG 3rd T20I (L)" },
];

export const playerMatchups: PlayerMatchup[] = [
  {
    batter: "Abhishek Sharma",
    bowler: "Jofra Archer",
    innings: 3,
    runs: 48,
    balls: 22,
    strikeRate: 218.2,
    average: 48.0,
    dismissals: 1,
    threat: "low",
  },
  {
    batter: "Ishan Kishan",
    bowler: "Adil Rashid",
    innings: 5,
    runs: 62,
    balls: 48,
    strikeRate: 129.2,
    average: 15.5,
    dismissals: 4,
    threat: "high",
  },
  {
    batter: "Shreyas Iyer",
    bowler: "Josh Tongue",
    innings: 2,
    runs: 71,
    balls: 52,
    strikeRate: 136.5,
    average: 71.0,
    dismissals: 0,
    threat: "low",
  },
  {
    batter: "Tilak Varma",
    bowler: "Sam Curran",
    innings: 4,
    runs: 56,
    balls: 42,
    strikeRate: 133.3,
    average: 18.7,
    dismissals: 3,
    threat: "medium",
  },
  {
    batter: "Phil Salt",
    bowler: "Arshdeep Singh",
    innings: 4,
    runs: 34,
    balls: 28,
    strikeRate: 121.4,
    average: 11.3,
    dismissals: 3,
    threat: "high",
  },
  {
    batter: "Jacob Bethell",
    bowler: "Varun Chakravarthy",
    innings: 3,
    runs: 89,
    balls: 52,
    strikeRate: 171.2,
    average: 89.0,
    dismissals: 0,
    threat: "low",
  },
  {
    batter: "Harry Brook",
    bowler: "Axar Patel",
    innings: 6,
    runs: 78,
    balls: 64,
    strikeRate: 121.9,
    average: 15.6,
    dismissals: 5,
    threat: "high",
  },
  {
    batter: "Jos Buttler",
    bowler: "Harshit Rana",
    innings: 2,
    runs: 42,
    balls: 28,
    strikeRate: 150.0,
    average: 42.0,
    dismissals: 0,
    threat: "medium",
  },
];

export const featureImportance: FeatureImportance[] = [
  { feature: "Team Ranking & Elo", importance: 24 },
  { feature: "Recent Form (L5)", importance: 21 },
  { feature: "Batting Strength", importance: 18 },
  { feature: "Bowling Strength", importance: 15 },
  { feature: "Venue & Conditions", importance: 12 },
  { feature: "Head-to-Head", importance: 6 },
  { feature: "Travel & Fatigue", importance: 4 },
];

