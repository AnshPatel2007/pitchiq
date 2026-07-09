export interface KpiData {
  id: string;
  label: string;
  value: number;
  unit: string;
  trend: "up" | "down" | "stable";
  trendValue: number;
  trendLabel: string;
  accentColor: string;
}

export interface TeamInfo {
  name: string;
  shortName: string;
  primaryColor: string;
}

export interface MatchPrediction {
  team1: TeamInfo;
  team2: TeamInfo;
  venue: string;
  date: string;
  competition: string;
  format: string;
  team1WinProb: number;
  team2WinProb: number;
  confidence: number;
  summary: string;
}

export interface KeyFactor {
  factor: string;
  contribution: number;
  direction: "favors_team1" | "favors_team2" | "neutral";
  description: string;
}

export interface MomentumPoint {
  match: number;
  team1Rating: number;
  team2Rating: number;
  label: string;
}

export interface PlayerMatchup {
  batter: string;
  bowler: string;
  innings: number;
  runs: number;
  balls: number;
  strikeRate: number;
  average: number;
  dismissals: number;
  threat: "high" | "medium" | "low";
}

export interface PitchData {
  pitchType: string;
  battingRating: number;
  spinRating: number;
  paceRating: number;
  bounceRating: number;
  expectedFirstInnings: number;
  recommendation: string;
}

export interface WeatherData {
  temperature: number;
  humidity: number;
  windSpeed: number;
  cloudCover: number;
  rainChance: number;
  dewProbability: number;
  swingAdvantage: string;
  spinAdvantage: string;
}

export interface VenueStats {
  name: string;
  averageScore: number;
  highestChase: number;
  fastBowlingPct: number;
  spinPct: number;
  batFirstWins: number;
  chasingWins: number;
  totalMatches: number;
}

export interface FeatureImportance {
  feature: string;
  importance: number;
}

export interface ScenarioInput {
  pitchCondition: string;
  weather: string;
  tossWinner: string;
  tossDecision: string;
}

/** Ground-truth conditions for a venue: pitch is a property of the ground,
 *  weather is the match-day forecast (adjustable in what-if analysis). */
export interface VenueConditions {
  pitchKey: "dry" | "green" | "flat" | "dusty" | "damp";
  pitchLabel: string;
  forecastKey: "sunny" | "cloudy" | "humid" | "windy" | "rain";
  forecastLabel: string;
  /** Forecast rain probability (%) — drives the no-result share of predictions */
  rainChance: number;
}

/** How the baseline win probability decomposes — shown to users so the
 *  prediction isn't a black box. Positive favors team1. */
export interface BaselineDrivers {
  rating: number;
  teamForm: number;
  playerForm: number;
}

export interface ScenarioResult {
  team1WinProb: number;
  team2WinProb: number;
  confidence: number;
  expectedFirstInnings: number;
  keyInsight: string;
  delta: number;
}
