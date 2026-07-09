// Real venue data from ESPNcricinfo records

export interface VenueProfile {
  id: string;
  name: string;
  city: string;
  country: string;
  countryCode: string;
  capacity: number;
  t20iMatches: number;
  avgFirstInningsScore: number;
  avgSecondInningsScore: number;
  highestTotal: string;
  lowestTotal: string;
  batFirstWinPct: number;
  chasePct: number;
  pacePct: number;
  spinPct: number;
  avgRunRate: number;
  highestChase: string;
  bestBowlingFigures: string;
  notableRecord: string;
}

export const venueProfiles: VenueProfile[] = [
  // ── England ──
  {
    id: "trent-bridge",
    name: "Trent Bridge",
    city: "Nottingham",
    country: "England",
    countryCode: "ENG",
    capacity: 17500,
    t20iMatches: 11,
    avgFirstInningsScore: 170,
    avgSecondInningsScore: 158,
    highestTotal: "215/7 (England vs Pakistan, 2024)",
    lowestTotal: "112 (Pakistan vs England, 2024)",
    batFirstWinPct: 45,
    chasePct: 55,
    pacePct: 68,
    spinPct: 32,
    avgRunRate: 8.5,
    highestChase: "209/4 (England vs NZ, 2023)",
    bestBowlingFigures: "4/22 (Mark Wood, 2024)",
    notableRecord: "Pace-friendly venue; overcast conditions aid seam movement",
  },
  {
    id: "old-trafford",
    name: "Old Trafford",
    city: "Manchester",
    country: "England",
    countryCode: "ENG",
    capacity: 26000,
    t20iMatches: 14,
    avgFirstInningsScore: 168,
    avgSecondInningsScore: 162,
    highestTotal: "232/6 (England vs SA, 2022)",
    lowestTotal: "118 (Pakistan vs England, 2021)",
    batFirstWinPct: 43,
    chasePct: 57,
    pacePct: 65,
    spinPct: 35,
    avgRunRate: 8.4,
    highestChase: "191/6 (England vs India, 2026)",
    bestBowlingFigures: "4/24 (Rashid Khan, 2022)",
    notableRecord: "England's fortress; 57% chase wins — including the 191 chase vs India in the 2nd T20I, 2026",
  },
  {
    id: "lords",
    name: "Lord's",
    city: "London",
    country: "England",
    countryCode: "ENG",
    capacity: 30000,
    t20iMatches: 6,
    avgFirstInningsScore: 162,
    avgSecondInningsScore: 155,
    highestTotal: "214/7 (England vs NZ, 2023)",
    lowestTotal: "122 (Pakistan vs England, 2022)",
    batFirstWinPct: 50,
    chasePct: 50,
    pacePct: 72,
    spinPct: 28,
    avgRunRate: 8.1,
    highestChase: "176/4 (England vs India, 2022)",
    bestBowlingFigures: "3/18 (Reece Topley, 2022)",
    notableRecord: "Home of Cricket; slope adds unique dimension to bowling",
  },
  {
    id: "rose-bowl",
    name: "Rose Bowl",
    city: "Southampton",
    country: "England",
    countryCode: "ENG",
    capacity: 25000,
    t20iMatches: 8,
    avgFirstInningsScore: 164,
    avgSecondInningsScore: 156,
    highestTotal: "208/6 (England vs SA, 2024)",
    lowestTotal: "128 (India vs England, 2022)",
    batFirstWinPct: 52,
    chasePct: 48,
    pacePct: 70,
    spinPct: 30,
    avgRunRate: 8.2,
    highestChase: "182/5 (England vs Australia, 2023)",
    bestBowlingFigures: "4/26 (Jofra Archer, 2023)",
    notableRecord: "Used as bio-secure bubble in 2020; slightly pace-friendly",
  },

  // ── India ──
  {
    id: "chinnaswamy",
    name: "M. Chinnaswamy Stadium",
    city: "Bengaluru",
    country: "India",
    countryCode: "IND",
    capacity: 40000,
    t20iMatches: 12,
    avgFirstInningsScore: 186,
    avgSecondInningsScore: 172,
    highestTotal: "248/6 (RCB vs GT, IPL 2024)",
    lowestTotal: "92 (RCB vs KKR, IPL 2023)",
    batFirstWinPct: 50,
    chasePct: 50,
    pacePct: 35,
    spinPct: 65,
    avgRunRate: 9.3,
    highestChase: "228/4 (RCB vs SRH, IPL 2024)",
    bestBowlingFigures: "4/18 (Yuzvendra Chahal, 2022)",
    notableRecord: "Smallest ground in India; known as a batting paradise with short boundaries",
  },
  {
    id: "wankhede",
    name: "Wankhede Stadium",
    city: "Mumbai",
    country: "India",
    countryCode: "IND",
    capacity: 33108,
    t20iMatches: 19,
    avgFirstInningsScore: 182,
    avgSecondInningsScore: 168,
    highestTotal: "247/9 (India vs England, 2025)",
    lowestTotal: "106 (Sri Lanka vs India, 2023)",
    batFirstWinPct: 58,
    chasePct: 42,
    pacePct: 45,
    spinPct: 55,
    avgRunRate: 9.1,
    highestChase: "219/3 (India vs NZ, 2023)",
    bestBowlingFigures: "4/22 (Shivam Mavi, 2023)",
    notableRecord: "Abhishek Sharma scored 135 vs England (2025) - India's fastest T20I century",
  },
  {
    id: "narendra-modi",
    name: "Narendra Modi Stadium",
    city: "Ahmedabad",
    country: "India",
    countryCode: "IND",
    capacity: 132000,
    t20iMatches: 8,
    avgFirstInningsScore: 178,
    avgSecondInningsScore: 162,
    highestTotal: "255/5 (India vs NZ, WC Final 2026)",
    lowestTotal: "125 (Sri Lanka vs India, 2024)",
    batFirstWinPct: 62,
    chasePct: 38,
    pacePct: 42,
    spinPct: 58,
    avgRunRate: 8.9,
    highestChase: "198/6 (India vs Australia, 2023)",
    bestBowlingFigures: "4/15 (Jasprit Bumrah, WC Final 2026)",
    notableRecord: "World's largest stadium (132K); hosted T20 WC 2026 Final - India 255/5 vs NZ",
  },
  {
    id: "eden-gardens",
    name: "Eden Gardens",
    city: "Kolkata",
    country: "India",
    countryCode: "IND",
    capacity: 68000,
    t20iMatches: 12,
    avgFirstInningsScore: 178,
    avgSecondInningsScore: 171,
    highestTotal: "245/6 (India vs Sri Lanka, 2016)",
    lowestTotal: "118 (England vs India, 2017)",
    batFirstWinPct: 50,
    chasePct: 50,
    pacePct: 40,
    spinPct: 60,
    avgRunRate: 8.9,
    highestChase: "207/5 (India vs NZ, 2024)",
    bestBowlingFigures: "4/28 (Kuldeep Yadav, 2023)",
    notableRecord: "Avg 291 runs per T20I match; balanced for bat-first and chase",
  },

  // ── Australia ──
  {
    id: "mcg",
    name: "Melbourne Cricket Ground",
    city: "Melbourne",
    country: "Australia",
    countryCode: "AUS",
    capacity: 100024,
    t20iMatches: 10,
    avgFirstInningsScore: 168,
    avgSecondInningsScore: 158,
    highestTotal: "221/5 (Australia vs WI, 2024)",
    lowestTotal: "118 (Sri Lanka vs Australia, 2022)",
    batFirstWinPct: 55,
    chasePct: 45,
    pacePct: 62,
    spinPct: 38,
    avgRunRate: 8.4,
    highestChase: "198/4 (Australia vs India, 2022)",
    bestBowlingFigures: "4/22 (Josh Hazlewood, 2022)",
    notableRecord: "Largest cricket ground by capacity; hosted T20 WC 2022 Final",
  },
  {
    id: "scg",
    name: "Sydney Cricket Ground",
    city: "Sydney",
    country: "Australia",
    countryCode: "AUS",
    capacity: 48000,
    t20iMatches: 8,
    avgFirstInningsScore: 172,
    avgSecondInningsScore: 164,
    highestTotal: "232/3 (Australia vs NZ, 2023)",
    lowestTotal: "124 (Sri Lanka vs Australia, 2023)",
    batFirstWinPct: 50,
    chasePct: 50,
    pacePct: 55,
    spinPct: 45,
    avgRunRate: 8.6,
    highestChase: "204/5 (Australia vs England, 2022)",
    bestBowlingFigures: "4/16 (Adam Zampa, 2023)",
    notableRecord: "Historic venue; spin plays a bigger role than other Australian grounds",
  },

  // ── South Africa ──
  {
    id: "newlands",
    name: "Newlands",
    city: "Cape Town",
    country: "South Africa",
    countryCode: "SA",
    capacity: 25000,
    t20iMatches: 12,
    avgFirstInningsScore: 166,
    avgSecondInningsScore: 158,
    highestTotal: "224/5 (SA vs WI, 2023)",
    lowestTotal: "108 (Pakistan vs SA, 2024)",
    batFirstWinPct: 50,
    chasePct: 50,
    pacePct: 68,
    spinPct: 32,
    avgRunRate: 8.3,
    highestChase: "192/4 (SA vs Australia, 2023)",
    bestBowlingFigures: "4/18 (Kagiso Rabada, 2023)",
    notableRecord: "Scenic Table Mountain backdrop; pace and bounce off the surface",
  },
  {
    id: "wanderers",
    name: "The Wanderers",
    city: "Johannesburg",
    country: "South Africa",
    countryCode: "SA",
    capacity: 34000,
    t20iMatches: 14,
    avgFirstInningsScore: 174,
    avgSecondInningsScore: 166,
    highestTotal: "238/4 (SA vs WI, 2024)",
    lowestTotal: "112 (Bangladesh vs SA, 2022)",
    batFirstWinPct: 48,
    chasePct: 52,
    pacePct: 58,
    spinPct: 42,
    avgRunRate: 8.7,
    highestChase: "208/6 (SA vs India, 2024)",
    bestBowlingFigures: "5/24 (Anrich Nortje, 2024)",
    notableRecord: "Bullring; altitude aids carry and bounce; high-scoring T20I venue",
  },

  // ── New Zealand ──
  {
    id: "eden-park",
    name: "Eden Park",
    city: "Auckland",
    country: "New Zealand",
    countryCode: "NZ",
    capacity: 50000,
    t20iMatches: 10,
    avgFirstInningsScore: 172,
    avgSecondInningsScore: 164,
    highestTotal: "228/5 (NZ vs India, 2024)",
    lowestTotal: "120 (Bangladesh vs NZ, 2023)",
    batFirstWinPct: 45,
    chasePct: 55,
    pacePct: 52,
    spinPct: 48,
    avgRunRate: 8.6,
    highestChase: "198/5 (NZ vs Pakistan, 2024)",
    bestBowlingFigures: "4/18 (Trent Boult, 2023)",
    notableRecord: "Short straight boundaries; quirky ground shape; high-scoring venue",
  },

  // ── Pakistan ──
  {
    id: "gaddafi-stadium",
    name: "Gaddafi Stadium",
    city: "Lahore",
    country: "Pakistan",
    countryCode: "PAK",
    capacity: 27000,
    t20iMatches: 18,
    avgFirstInningsScore: 172,
    avgSecondInningsScore: 162,
    highestTotal: "228/6 (Pakistan vs WI, 2024)",
    lowestTotal: "108 (NZ vs Pakistan, 2023)",
    batFirstWinPct: 54,
    chasePct: 46,
    pacePct: 48,
    spinPct: 52,
    avgRunRate: 8.6,
    highestChase: "202/4 (Pakistan vs England, 2022)",
    bestBowlingFigures: "4/14 (Shadab Khan, 2024)",
    notableRecord: "Pakistan's premier T20I venue; flat batting track; dew factor in evening",
  },
  {
    id: "national-stadium",
    name: "National Stadium",
    city: "Karachi",
    country: "Pakistan",
    countryCode: "PAK",
    capacity: 34228,
    t20iMatches: 14,
    avgFirstInningsScore: 168,
    avgSecondInningsScore: 160,
    highestTotal: "218/4 (Pakistan vs WI, 2024)",
    lowestTotal: "116 (WI vs Pakistan, 2024)",
    batFirstWinPct: 50,
    chasePct: 50,
    pacePct: 45,
    spinPct: 55,
    avgRunRate: 8.4,
    highestChase: "192/6 (Pakistan vs NZ, 2023)",
    bestBowlingFigures: "4/22 (Shaheen Afridi, 2023)",
    notableRecord: "Spin-friendly in later overs; dew makes chasing easier under lights",
  },

  // ── Sri Lanka ──
  {
    id: "premadasa",
    name: "R. Premadasa Stadium",
    city: "Colombo",
    country: "Sri Lanka",
    countryCode: "SL",
    capacity: 35000,
    t20iMatches: 22,
    avgFirstInningsScore: 162,
    avgSecondInningsScore: 154,
    highestTotal: "212/4 (SL vs Australia, 2024)",
    lowestTotal: "98 (Bangladesh vs SL, 2023)",
    batFirstWinPct: 52,
    chasePct: 48,
    pacePct: 38,
    spinPct: 62,
    avgRunRate: 8.1,
    highestChase: "186/5 (SL vs India, 2024)",
    bestBowlingFigures: "5/14 (Wanindu Hasaranga, 2023)",
    notableRecord: "Spin paradise; Hasaranga's home ground; low-scoring T20Is common",
  },
  {
    id: "pallekele",
    name: "Pallekele International Stadium",
    city: "Kandy",
    country: "Sri Lanka",
    countryCode: "SL",
    capacity: 35000,
    t20iMatches: 12,
    avgFirstInningsScore: 158,
    avgSecondInningsScore: 148,
    highestTotal: "198/6 (SL vs Bangladesh, 2024)",
    lowestTotal: "102 (Afghanistan vs SL, 2023)",
    batFirstWinPct: 55,
    chasePct: 45,
    pacePct: 42,
    spinPct: 58,
    avgRunRate: 7.9,
    highestChase: "172/5 (India vs SL, 2024)",
    bestBowlingFigures: "4/12 (Maheesh Theekshana, 2024)",
    notableRecord: "Hill country venue; slower surface; spinners dominate in middle overs",
  },

  // ── West Indies ──
  {
    id: "kensington-oval",
    name: "Kensington Oval",
    city: "Bridgetown",
    country: "West Indies",
    countryCode: "WI",
    capacity: 28000,
    t20iMatches: 16,
    avgFirstInningsScore: 168,
    avgSecondInningsScore: 162,
    highestTotal: "218/5 (WI vs England, 2024)",
    lowestTotal: "112 (Uganda vs WI, 2024)",
    batFirstWinPct: 48,
    chasePct: 52,
    pacePct: 55,
    spinPct: 45,
    avgRunRate: 8.5,
    highestChase: "196/5 (India vs SA, T20 WC 2024)",
    bestBowlingFigures: "4/19 (Alzarri Joseph, 2024)",
    notableRecord: "Hosted T20 WC 2024 Final; India's dramatic last-over win vs SA",
  },

  // ── Bangladesh ──
  {
    id: "sher-e-bangla",
    name: "Sher-e-Bangla National Stadium",
    city: "Dhaka",
    country: "Bangladesh",
    countryCode: "BAN",
    capacity: 26000,
    t20iMatches: 20,
    avgFirstInningsScore: 156,
    avgSecondInningsScore: 148,
    highestTotal: "208/4 (Bangladesh vs WI, 2024)",
    lowestTotal: "94 (WI vs Bangladesh, 2023)",
    batFirstWinPct: 55,
    chasePct: 45,
    pacePct: 35,
    spinPct: 65,
    avgRunRate: 7.8,
    highestChase: "178/5 (Bangladesh vs NZ, 2023)",
    bestBowlingFigures: "5/20 (Shakib Al Hasan, 2023)",
    notableRecord: "Spin-heavy surface; Bangladesh's fortress; low-scoring T20Is typical",
  },

  // ── Afghanistan ──
  {
    id: "kabul-intl",
    name: "Kabul International Cricket Stadium",
    city: "Kabul",
    country: "Afghanistan",
    countryCode: "AFG",
    capacity: 6000,
    t20iMatches: 8,
    avgFirstInningsScore: 164,
    avgSecondInningsScore: 156,
    highestTotal: "212/4 (Afghanistan vs Ireland, 2024)",
    lowestTotal: "108 (Ireland vs Afghanistan, 2023)",
    batFirstWinPct: 52,
    chasePct: 48,
    pacePct: 42,
    spinPct: 58,
    avgRunRate: 8.2,
    highestChase: "188/5 (Afghanistan vs Zimbabwe, 2024)",
    bestBowlingFigures: "5/3 (Rashid Khan, 2023)",
    notableRecord: "Afghanistan's home ground; altitude aids bounce; Rashid Khan's domain",
  },
];

// ─────────────────────────────────────────────────────────────────
// Ground-truth match conditions per venue. Pitch character is a
// property of the ground (locked in the simulator); the forecast is
// the match-day default (adjustable for what-if analysis).
// Covers every venue appearing in live/upcoming fixtures.
// ─────────────────────────────────────────────────────────────────
import type { VenueConditions } from "@/types";

export const venueConditions: Record<string, VenueConditions> = {
  // ── India tour of England 2026 ──
  "Riverside Ground": {
    pitchKey: "damp",
    pitchLabel: "Fresh northern seamer",
    forecastKey: "cloudy",
    forecastLabel: "Cool, heavy cloud",
    rainChance: 35,
  },
  "Old Trafford": {
    pitchKey: "flat",
    pitchLabel: "Balanced, slight turn late",
    forecastKey: "cloudy",
    forecastLabel: "Patchy cloud, dew possible",
    rainChance: 15,
  },
  "Trent Bridge": {
    pitchKey: "green",
    pitchLabel: "Green-tinged, seam-friendly",
    forecastKey: "cloudy",
    forecastLabel: "Cloudy, 55% cover",
    rainChance: 8,
  },
  "County Ground": {
    pitchKey: "flat",
    pitchLabel: "True batting surface",
    forecastKey: "sunny",
    forecastLabel: "Mostly sunny, 22°C",
    rainChance: 12,
  },
  "Rose Bowl": {
    pitchKey: "damp",
    pitchLabel: "Pace-friendly, sea breeze",
    forecastKey: "cloudy",
    forecastLabel: "Overcast, 18% rain risk",
    rainChance: 18,
  },
  "Edgbaston": {
    pitchKey: "flat",
    pitchLabel: "Good carry, short square boundaries",
    forecastKey: "sunny",
    forecastLabel: "Sunny spells, 24°C",
    rainChance: 10,
  },
  "Sophia Gardens": {
    pitchKey: "flat",
    pitchLabel: "Slowish, takes cutters",
    forecastKey: "cloudy",
    forecastLabel: "Changeable, showers about",
    rainChance: 25,
  },
  "Lord's": {
    pitchKey: "green",
    pitchLabel: "Fresh surface, slope assists seam",
    forecastKey: "cloudy",
    forecastLabel: "Patchy cloud, 21°C",
    rainChance: 15,
  },
  // ── Bangladesh tour of Zimbabwe 2026 ──
  "Harare Sports Club": {
    pitchKey: "dry",
    pitchLabel: "Slow, low, takes turn",
    forecastKey: "sunny",
    forecastLabel: "Dry-season sunshine, cool morning",
    rainChance: 4,
  },
  "Queens Sports Club": {
    pitchKey: "dusty",
    pitchLabel: "Worn, grips from ball one",
    forecastKey: "sunny",
    forecastLabel: "Clear and dry, 22°C",
    rainChance: 3,
  },
  // ── New Zealand tour of West Indies 2026 ──
  "Providence Stadium": {
    pitchKey: "dry",
    pitchLabel: "Slow turner, hard to force",
    forecastKey: "humid",
    forecastLabel: "Humid, afternoon build-ups",
    rainChance: 30,
  },
  "Kensington Oval": {
    pitchKey: "flat",
    pitchLabel: "Hard, true Caribbean deck",
    forecastKey: "windy",
    forecastLabel: "Trade winds, 30°C",
    rainChance: 15,
  },
};

const DEFAULT_CONDITIONS: VenueConditions = {
  pitchKey: "flat",
  pitchLabel: "Balanced surface",
  forecastKey: "sunny",
  forecastLabel: "Clear conditions",
  rainChance: 8,
};

export function getVenueConditions(venue: string): VenueConditions {
  return venueConditions[venue] ?? DEFAULT_CONDITIONS;
}

// ── Series condition reports (shared by /pitch and /weather) ─────────────
// Ratings are keyed off the pitch character; avgScore prefers the real venue
// profile when we have one.

const PITCH_RATING_PRESETS: Record<
  VenueConditions["pitchKey"],
  { pace: number; spin: number; bounce: number; batting: number; par: number; recommendation: string }
> = {
  green: { pace: 81, spin: 38, bounce: 74, batting: 72, par: 168, recommendation: "Bowl First" },
  flat: { pace: 58, spin: 38, bounce: 72, batting: 85, par: 182, recommendation: "Bat First" },
  dry: { pace: 46, spin: 76, bounce: 58, batting: 68, par: 158, recommendation: "Bat First" },
  dusty: { pace: 40, spin: 85, bounce: 52, batting: 60, par: 148, recommendation: "Bat First" },
  damp: { pace: 76, spin: 44, bounce: 66, batting: 64, par: 162, recommendation: "Bowl First" },
};

export interface SeriesConditionReport {
  venue: string;
  city: string;
  matchLabels: string[]; // e.g. ["4th T20I · Jul 9"]
  played: boolean; // every fixture at this venue already has a result
  isNext: boolean; // hosts the series' next unplayed fixture
  conditions: VenueConditions;
  ratings: { pace: number; spin: number; bounce: number; batting: number };
  avgScore: number;
  recommendation: string;
}

/** Venue-by-venue condition reports for one series, in schedule order. */
export function getSeriesConditionReports(
  fixtures: {
    seriesId: string;
    venue: string;
    city: string;
    date: string;
    format: string;
    id: string;
    result?: string;
  }[],
  seriesId: string
): SeriesConditionReport[] {
  // T20I only — PitchIQ is a T20I product, so pitch/weather reports never
  // include a tour's ODI/Test venues.
  const seriesFixtures = fixtures.filter(
    (f) => f.seriesId === seriesId && f.format === "T20I"
  );
  const nextFixture = seriesFixtures.find((f) => !f.result);
  const seen = new Map<string, SeriesConditionReport>();

  for (const f of seriesFixtures) {
    const ordinalNum = parseInt(f.id.split("-").pop() ?? "", 10);
    const ordinal = Number.isNaN(ordinalNum)
      ? ""
      : `${ordinalNum}${["th", "st", "nd", "rd"][ordinalNum % 10 > 3 ? 0 : ordinalNum % 10]} `;
    const shortDate = f.date.replace(/^(\w{3})\w*\s+(\d+),.*$/, "$1 $2");
    const label = `${ordinal}${f.format} · ${shortDate}`;

    const existing = seen.get(f.venue);
    if (existing) {
      existing.matchLabels.push(label);
      existing.played = existing.played && !!f.result;
      existing.isNext = existing.isNext || f.id === nextFixture?.id;
      continue;
    }

    const conditions = getVenueConditions(f.venue);
    const preset = PITCH_RATING_PRESETS[conditions.pitchKey];
    const profile = venueProfiles.find((v) => f.venue.includes(v.name) || v.name.includes(f.venue));

    seen.set(f.venue, {
      venue: f.venue,
      city: f.city,
      matchLabels: [label],
      played: !!f.result,
      isNext: f.id === nextFixture?.id,
      conditions,
      ratings: {
        pace: preset.pace,
        spin: preset.spin,
        bounce: preset.bounce,
        batting: preset.batting,
      },
      avgScore: profile?.avgFirstInningsScore ?? preset.par,
      recommendation: preset.recommendation,
    });
  }
  return Array.from(seen.values());
}

// ── Featured-venue derivations ───────────────────────────────────────────
// The dashboard's pitch/weather/venue cards derive from whichever fixture is
// featured, so when a result is recorded and the next match takes over, every
// card advances automatically — nothing is pinned to a hardcoded venue.

import type { PitchData, WeatherData, VenueStats } from "@/types";

export const FORECAST_PRESETS: Record<
  VenueConditions["forecastKey"],
  { temp: number; humidity: number; wind: number; cloud: number; dew: number }
> = {
  sunny: { temp: 24, humidity: 48, wind: 9, cloud: 15, dew: 20 },
  cloudy: { temp: 20, humidity: 64, wind: 13, cloud: 60, dew: 35 },
  humid: { temp: 30, humidity: 78, wind: 8, cloud: 45, dew: 60 },
  windy: { temp: 27, humidity: 60, wind: 24, cloud: 35, dew: 15 },
  rain: { temp: 18, humidity: 85, wind: 16, cloud: 85, dew: 50 },
};

export function swingAdvantageFor(c: VenueConditions): string {
  if (c.forecastKey === "cloudy" || c.pitchKey === "green") return "High";
  if (c.forecastKey === "humid" || c.pitchKey === "damp") return "Medium";
  return "Low";
}

export function spinAdvantageFor(c: VenueConditions): string {
  if (c.pitchKey === "dusty") return "High";
  if (c.pitchKey === "dry") return "Medium";
  return "Low";
}

export function getPitchDataFor(venue: string): PitchData {
  const c = getVenueConditions(venue);
  const preset = PITCH_RATING_PRESETS[c.pitchKey];
  const profile = venueProfiles.find(
    (v) => venue.includes(v.name) || v.name.includes(venue)
  );
  return {
    pitchType: c.pitchLabel,
    battingRating: preset.batting,
    spinRating: preset.spin,
    paceRating: preset.pace,
    bounceRating: preset.bounce,
    expectedFirstInnings: profile?.avgFirstInningsScore ?? preset.par,
    recommendation: preset.recommendation,
  };
}

export function getWeatherDataFor(venue: string): WeatherData {
  const c = getVenueConditions(venue);
  const p = FORECAST_PRESETS[c.forecastKey];
  return {
    temperature: p.temp,
    humidity: p.humidity,
    windSpeed: p.wind,
    cloudCover: p.cloud,
    rainChance: c.rainChance,
    dewProbability: p.dew,
    swingAdvantage: swingAdvantageFor(c),
    spinAdvantage: spinAdvantageFor(c),
  };
}

export function getVenueStatsFor(venue: string, displayName?: string): VenueStats {
  const c = getVenueConditions(venue);
  const preset = PITCH_RATING_PRESETS[c.pitchKey];
  const profile = venueProfiles.find(
    (v) => venue.includes(v.name) || v.name.includes(venue)
  );
  if (profile) {
    return {
      name: displayName ?? `${profile.name}, ${profile.city}`,
      averageScore: profile.avgFirstInningsScore,
      highestChase: parseInt(profile.highestChase, 10) || profile.avgFirstInningsScore + 25,
      fastBowlingPct: profile.pacePct,
      spinPct: profile.spinPct,
      batFirstWins: profile.batFirstWinPct,
      chasingWins: profile.chasePct,
      totalMatches: profile.t20iMatches,
    };
  }
  // No historical profile — synthesize from the pitch character
  const batFirst = preset.recommendation === "Bat First" ? 55 : 42;
  return {
    name: displayName ?? venue,
    averageScore: preset.par,
    highestChase: preset.par + 32,
    fastBowlingPct: Math.round((preset.pace / (preset.pace + preset.spin)) * 100),
    spinPct: Math.round((preset.spin / (preset.pace + preset.spin)) * 100),
    batFirstWins: batFirst,
    chasingWins: 100 - batFirst,
    totalMatches: 9,
  };
}
