// Real July 2026 international calendar — verified against ESPNcricinfo /
// Wikipedia "International cricket in 2026". Only genuinely scheduled series
// appear here: India tour of England (Jul 1–19), Bangladesh tour of Zimbabwe
// (Jun 28–Jul 19) and New Zealand tour of West Indies (ODIs, Jul 11–21).
// Match state is NEVER hardcoded "live": it derives from the real start
// window via getEffectiveStatus().

import { createMatchContext, type FormOverlay } from "@/lib/scenarioEngine";
import { getVenueConditions } from "@/data/venues";

export type EffectiveStatus = "completed" | "live" | "result-pending" | "upcoming";

export interface MatchFixture {
  id: string;
  seriesId: string;
  team1: string;
  team1Short: string;
  team2: string;
  team2Short: string;
  venue: string;
  city: string;
  date: string;
  time: string;
  /** Real scheduled first ball, UTC (BST=UTC+1, CAT=UTC+2, AST=UTC−4) */
  startUtc: string;
  /** Scheduled duration of the match window in minutes */
  durationMin: number;
  format: string;
  series: string;
  /** Short name of the side batting first (the toss). Defaults to team1 (host). */
  battingFirstShort?: string;
  result?: string;
  team1Score?: string;
  team2Score?: string;
  highlightPlayer?: string;
  highlightStat?: string;
}

const T20_MIN = 225;
const ODI_MIN = 480;

export const seriesList = [
  { id: "ind-tour-eng-2026", name: "India tour of England 2026", team1: "England", team1Short: "ENG", team2: "India", team2Short: "IND" },
  { id: "ban-tour-zim-2026", name: "Bangladesh tour of Zimbabwe 2026", team1: "Zimbabwe", team1Short: "ZIM", team2: "Bangladesh", team2Short: "BAN" },
  { id: "nz-tour-wi-2026", name: "New Zealand tour of West Indies 2026", team1: "West Indies", team1Short: "WI", team2: "New Zealand", team2Short: "NZ" },
];

export const matchFixtures: MatchFixture[] = [
  // ── India tour of England 2026 — T20Is (Jul 1, 4, 7, 9, 11) ──
  {
    id: "eng-ind-t20i-1",
    seriesId: "ind-tour-eng-2026",
    team1: "England", team1Short: "ENG", team2: "India", team2Short: "IND",
    venue: "Riverside Ground", city: "Chester-le-Street",
    date: "July 1, 2026", time: "6:00 PM BST",
    startUtc: "2026-07-01T17:00:00Z", durationMin: T20_MIN,
    format: "T20I", series: "India tour of England 2026",
    result: "No Result (Rain)",
    team2Score: "189/7 (20 ov)",
    highlightPlayer: "Abhishek Sharma", highlightStat: "59 off 24 balls",
  },
  {
    id: "eng-ind-t20i-2",
    seriesId: "ind-tour-eng-2026",
    team1: "England", team1Short: "ENG", team2: "India", team2Short: "IND",
    venue: "Old Trafford", city: "Manchester",
    date: "July 4, 2026", time: "6:00 PM BST",
    startUtc: "2026-07-04T17:00:00Z", durationMin: T20_MIN,
    format: "T20I", series: "India tour of England 2026",
    result: "England won by 5 wickets",
    team2Score: "190/7 (20 ov)", team1Score: "191/5 (19.2 ov)",
    highlightPlayer: "Jacob Bethell", highlightStat: "72* off 38 balls",
  },
  {
    id: "eng-ind-t20i-3",
    seriesId: "ind-tour-eng-2026",
    team1: "England", team1Short: "ENG", team2: "India", team2Short: "IND",
    venue: "Trent Bridge", city: "Nottingham",
    date: "July 7, 2026", time: "6:00 PM BST",
    startUtc: "2026-07-07T17:00:00Z", durationMin: T20_MIN,
    format: "T20I", series: "India tour of England 2026",
    result: "England won by 6 wickets",
    team2Score: "165/8 (20 ov)", team1Score: "166/4 (19.1 ov)",
    highlightPlayer: "Harry Brook", highlightStat: "61* off 38 balls",
  },
  {
    id: "eng-ind-t20i-4",
    seriesId: "ind-tour-eng-2026",
    team1: "England", team1Short: "ENG", team2: "India", team2Short: "IND",
    venue: "County Ground", city: "Bristol",
    date: "July 9, 2026", time: "6:00 PM BST",
    startUtc: "2026-07-09T17:00:00Z", durationMin: T20_MIN,
    format: "T20I", series: "India tour of England 2026",
    battingFirstShort: "IND", // India won the toss and batted first
  },
  {
    id: "eng-ind-t20i-5",
    seriesId: "ind-tour-eng-2026",
    team1: "England", team1Short: "ENG", team2: "India", team2Short: "IND",
    venue: "Rose Bowl", city: "Southampton",
    date: "July 11, 2026", time: "6:00 PM BST",
    startUtc: "2026-07-11T17:00:00Z", durationMin: T20_MIN,
    format: "T20I", series: "India tour of England 2026",
  },
  // ── India tour of England 2026 — ODIs (Jul 14 Edgbaston, 16 Cardiff, 19 Lord's) ──
  {
    id: "eng-ind-odi-1",
    seriesId: "ind-tour-eng-2026",
    team1: "England", team1Short: "ENG", team2: "India", team2Short: "IND",
    venue: "Edgbaston", city: "Birmingham",
    date: "July 14, 2026", time: "1:00 PM BST",
    startUtc: "2026-07-14T12:00:00Z", durationMin: ODI_MIN,
    format: "ODI", series: "India tour of England 2026",
  },
  {
    id: "eng-ind-odi-2",
    seriesId: "ind-tour-eng-2026",
    team1: "England", team1Short: "ENG", team2: "India", team2Short: "IND",
    venue: "Sophia Gardens", city: "Cardiff",
    date: "July 16, 2026", time: "1:00 PM BST",
    startUtc: "2026-07-16T12:00:00Z", durationMin: ODI_MIN,
    format: "ODI", series: "India tour of England 2026",
  },
  {
    id: "eng-ind-odi-3",
    seriesId: "ind-tour-eng-2026",
    team1: "England", team1Short: "ENG", team2: "India", team2Short: "IND",
    venue: "Lord's", city: "London",
    date: "July 19, 2026", time: "11:00 AM BST",
    startUtc: "2026-07-19T10:00:00Z", durationMin: ODI_MIN,
    format: "ODI", series: "India tour of England 2026",
  },

  // ── Bangladesh tour of Zimbabwe 2026 — ODIs Jul 6/9/11 Harare, T20Is Jul 15/17/19 Bulawayo ──
  {
    id: "zim-ban-odi-1",
    seriesId: "ban-tour-zim-2026",
    team1: "Zimbabwe", team1Short: "ZIM", team2: "Bangladesh", team2Short: "BAN",
    venue: "Harare Sports Club", city: "Harare",
    date: "July 6, 2026", time: "9:30 AM CAT",
    startUtc: "2026-07-06T07:30:00Z", durationMin: ODI_MIN,
    format: "ODI", series: "Bangladesh tour of Zimbabwe 2026",
    result: "Bangladesh won by 4 wickets",
    team1Score: "228/9 (50 ov)", team2Score: "229/6 (47.3 ov)",
    highlightPlayer: "Towhid Hridoy", highlightStat: "81 off 88 balls",
  },
  {
    id: "zim-ban-odi-2",
    seriesId: "ban-tour-zim-2026",
    team1: "Zimbabwe", team1Short: "ZIM", team2: "Bangladesh", team2Short: "BAN",
    venue: "Harare Sports Club", city: "Harare",
    date: "July 9, 2026", time: "9:30 AM CAT",
    startUtc: "2026-07-09T07:30:00Z", durationMin: ODI_MIN,
    format: "ODI", series: "Bangladesh tour of Zimbabwe 2026",
  },
  {
    id: "zim-ban-odi-3",
    seriesId: "ban-tour-zim-2026",
    team1: "Zimbabwe", team1Short: "ZIM", team2: "Bangladesh", team2Short: "BAN",
    venue: "Harare Sports Club", city: "Harare",
    date: "July 11, 2026", time: "9:30 AM CAT",
    startUtc: "2026-07-11T07:30:00Z", durationMin: ODI_MIN,
    format: "ODI", series: "Bangladesh tour of Zimbabwe 2026",
  },
  {
    id: "zim-ban-t20i-1",
    seriesId: "ban-tour-zim-2026",
    team1: "Zimbabwe", team1Short: "ZIM", team2: "Bangladesh", team2Short: "BAN",
    venue: "Queens Sports Club", city: "Bulawayo",
    date: "July 15, 2026", time: "1:00 PM CAT",
    startUtc: "2026-07-15T11:00:00Z", durationMin: T20_MIN,
    format: "T20I", series: "Bangladesh tour of Zimbabwe 2026",
  },
  {
    id: "zim-ban-t20i-2",
    seriesId: "ban-tour-zim-2026",
    team1: "Zimbabwe", team1Short: "ZIM", team2: "Bangladesh", team2Short: "BAN",
    venue: "Queens Sports Club", city: "Bulawayo",
    date: "July 17, 2026", time: "1:00 PM CAT",
    startUtc: "2026-07-17T11:00:00Z", durationMin: T20_MIN,
    format: "T20I", series: "Bangladesh tour of Zimbabwe 2026",
  },
  {
    id: "zim-ban-t20i-3",
    seriesId: "ban-tour-zim-2026",
    team1: "Zimbabwe", team1Short: "ZIM", team2: "Bangladesh", team2Short: "BAN",
    venue: "Queens Sports Club", city: "Bulawayo",
    date: "July 19, 2026", time: "1:00 PM CAT",
    startUtc: "2026-07-19T11:00:00Z", durationMin: T20_MIN,
    format: "T20I", series: "Bangladesh tour of Zimbabwe 2026",
  },

  // ── New Zealand tour of West Indies 2026 — ODIs Jul 11/13/16 Providence, 19/21 Bridgetown ──
  {
    id: "wi-nz-odi-1",
    seriesId: "nz-tour-wi-2026",
    team1: "West Indies", team1Short: "WI", team2: "New Zealand", team2Short: "NZ",
    venue: "Providence Stadium", city: "Guyana",
    date: "July 11, 2026", time: "2:30 PM AST",
    startUtc: "2026-07-11T18:30:00Z", durationMin: ODI_MIN,
    format: "ODI", series: "New Zealand tour of West Indies 2026",
  },
  {
    id: "wi-nz-odi-2",
    seriesId: "nz-tour-wi-2026",
    team1: "West Indies", team1Short: "WI", team2: "New Zealand", team2Short: "NZ",
    venue: "Providence Stadium", city: "Guyana",
    date: "July 13, 2026", time: "2:30 PM AST",
    startUtc: "2026-07-13T18:30:00Z", durationMin: ODI_MIN,
    format: "ODI", series: "New Zealand tour of West Indies 2026",
  },
  {
    id: "wi-nz-odi-3",
    seriesId: "nz-tour-wi-2026",
    team1: "West Indies", team1Short: "WI", team2: "New Zealand", team2Short: "NZ",
    venue: "Providence Stadium", city: "Guyana",
    date: "July 16, 2026", time: "2:30 PM AST",
    startUtc: "2026-07-16T18:30:00Z", durationMin: ODI_MIN,
    format: "ODI", series: "New Zealand tour of West Indies 2026",
  },
  {
    id: "wi-nz-odi-4",
    seriesId: "nz-tour-wi-2026",
    team1: "West Indies", team1Short: "WI", team2: "New Zealand", team2Short: "NZ",
    venue: "Kensington Oval", city: "Bridgetown",
    date: "July 19, 2026", time: "2:30 PM AST",
    startUtc: "2026-07-19T18:30:00Z", durationMin: ODI_MIN,
    format: "ODI", series: "New Zealand tour of West Indies 2026",
  },
  {
    id: "wi-nz-odi-5",
    seriesId: "nz-tour-wi-2026",
    team1: "West Indies", team1Short: "WI", team2: "New Zealand", team2Short: "NZ",
    venue: "Kensington Oval", city: "Bridgetown",
    date: "July 21, 2026", time: "2:30 PM AST",
    startUtc: "2026-07-21T18:30:00Z", durationMin: ODI_MIN,
    format: "ODI", series: "New Zealand tour of West Indies 2026",
  },
];

// ── State machine — never hardcoded ─────────────────────────────────────

/** completed (result recorded) → live (inside the real match window) →
 *  result-pending (window passed, result not yet entered) → upcoming */
export function getEffectiveStatus(m: MatchFixture, now: Date = new Date()): EffectiveStatus {
  if (m.result) return "completed";
  const start = new Date(m.startUtc).getTime();
  const end = start + m.durationMin * 60_000;
  const t = now.getTime();
  if (t >= start && t <= end) return "live";
  if (t > end) return "result-pending";
  return "upcoming";
}

/** The fixture currently inside its real match window (T20Is only — the
 *  in-play engine models T20). */
export function getLiveMatch(now: Date = new Date()): MatchFixture | undefined {
  return matchFixtures.find(
    (m) => m.format === "T20I" && getEffectiveStatus(m, now) === "live"
  );
}

/** The match every "featured" surface refers to — next uncompleted T20I in
 *  the marquee series, defined once. */
export function getFeaturedMatch(): MatchFixture {
  return (
    matchFixtures.find(
      (m) =>
        m.seriesId === "ind-tour-eng-2026" &&
        m.format === "T20I" &&
        !m.result
    ) ??
    matchFixtures.find((m) => !m.result) ??
    matchFixtures[0]
  );
}

// Order series for the tab bars: any series with an unplayed match leads
// (soonest first); fully-completed series drop to the back (most recent first).
// So when a tour finishes it slides to the end and the next live tour takes the
// front automatically — no manual edits. `t20iOnly` drops series with no T20Is.
export function getOrderedSeries(
  fixtures: MatchFixture[],
  opts: { t20iOnly?: boolean } = {}
) {
  const meta = seriesList
    .map((s) => {
      const own = fixtures.filter(
        (f) => f.seriesId === s.id && (!opts.t20iOnly || f.format === "T20I")
      );
      if (own.length === 0) return null;
      const unplayed = own.filter((f) => !f.result);
      const done = unplayed.length === 0;
      const earliestUnplayed = unplayed.length
        ? Math.min(...unplayed.map((f) => new Date(f.startUtc).getTime()))
        : Infinity;
      const latest = Math.max(...own.map((f) => new Date(f.startUtc).getTime()));
      return { series: s, done, earliestUnplayed, latest };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  meta.sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1; // active tours first
    if (!a.done) return a.earliestUnplayed - b.earliestUnplayed; // soonest next match
    return b.latest - a.latest; // completed: most recent first
  });
  return meta.map((x) => x.series);
}

/** Compact reference label like "4th T20I · IND vs ENG · Jul 9". */
export function getMatchLabel(m: MatchFixture): string {
  const ordinalNum = parseInt(m.id.split("-").pop() ?? "", 10);
  const ordinal = Number.isNaN(ordinalNum)
    ? ""
    : `${ordinalNum}${["th", "st", "nd", "rd"][ordinalNum % 10 > 3 ? 0 : ordinalNum % 10]} `;
  const shortDate = m.date.replace(/^(\w{3})\w*\s+(\d+),.*$/, "$1 $2");
  return `${ordinal}${m.format} · ${m.team2Short} vs ${m.team1Short} · ${shortDate}`;
}

export interface FixtureProbs {
  team1: number;
  team2: number;
  /** Chance of no result (rain/abandonment) from the venue forecast */
  abandoned: number;
}

/** Pre-match probabilities, always derived from the live form-first model.
 *  Win probabilities are conditioned on a result; the remainder is the
 *  no-result chance driven by the venue's rain risk. An optional form overlay
 *  lets freshly-recorded results move the numbers immediately.
 *  T20I only — the model doesn't cover ODIs (returns undefined for them). */
export function getFixtureProbs(
  m: MatchFixture,
  formOverlay?: FormOverlay
): FixtureProbs | undefined {
  if (m.format !== "T20I") return undefined;
  const ctx = createMatchContext(
    m.team1,
    m.team1Short,
    m.team2,
    m.team2Short,
    undefined,
    formOverlay
  );
  const abandoned = Math.max(2, Math.round(getVenueConditions(m.venue).rainChance * 0.55));
  const scale = (100 - abandoned) / 100;
  const team1 = +(ctx.baselineTeam1Prob * scale).toFixed(1);
  return {
    team1,
    team2: +(100 - abandoned - team1).toFixed(1),
    abandoned,
  };
}

export const recentResults = [
  {
    id: "wc-final",
    series: "ICC T20 World Cup 2026",
    team1: "India",
    team2: "New Zealand",
    result: "India won by 96 runs",
    team1Score: "255/5 (20 ov)",
    team2Score: "159 (17.4 ov)",
    venue: "Narendra Modi Stadium, Ahmedabad",
    date: "March 8, 2026",
    potm: "Jasprit Bumrah (4/15)",
  },
  {
    id: "wc-sf",
    series: "ICC T20 World Cup 2026",
    team1: "India",
    team2: "South Africa",
    result: "India won by 42 runs",
    team1Score: "212/4 (20 ov)",
    team2Score: "170/8 (20 ov)",
    venue: "Narendra Modi Stadium, Ahmedabad",
    date: "March 6, 2026",
    potm: "Sanju Samson (94 off 48)",
  },
];
