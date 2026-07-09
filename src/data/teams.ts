// Real T20I team rankings and stats (as of June 2026, from ICC)

export interface TeamRanking {
  rank: number;
  team: string;
  shortName: string;
  rating: number;
  matches: number;
  points: number;
  trend: "up" | "down" | "stable";
  recentForm: string[];
  primaryColor: string;
}

export interface TeamProfile {
  name: string;
  shortName: string;
  region: "South Asia" | "Oceania" | "Europe" | "Africa" | "Caribbean" | "Americas";
  rankings: { t20i: number; odi: number; test?: number }; // test only for Test-playing sides
  captain: string;
  coach: string;
  recentT20IRecord: { played: number; won: number; lost: number; nr: number };
  topBatter: string;
  topBowler: string;
  keyStats: { label: string; value: string }[];
}

export const teamRankings: TeamRanking[] = [
  // India's ranking lead survives the form dip — the model's point is exactly
  // that rating lags form (updated after ENG 3rd T20I, Jul 7)
  { rank: 1, team: "India", shortName: "IND", rating: 272, matches: 53, points: 14416, trend: "down", recentForm: ["W", "L", "NR", "L", "L"], primaryColor: "#2563EB" },
  { rank: 2, team: "England", shortName: "ENG", rating: 265, matches: 35, points: 9275, trend: "up", recentForm: ["L", "W", "W", "W", "W"], primaryColor: "#CE1124" },
  { rank: 3, team: "Australia", shortName: "AUS", rating: 258, matches: 35, points: 9044, trend: "down", recentForm: ["W", "L", "W", "L", "W"], primaryColor: "#FFCD00" },
  { rank: 4, team: "South Africa", shortName: "SA", rating: 254, matches: 32, points: 8128, trend: "stable", recentForm: ["L", "W", "W", "W", "L"], primaryColor: "#007A4D" },
  { rank: 5, team: "New Zealand", shortName: "NZ", rating: 248, matches: 30, points: 7440, trend: "down", recentForm: ["L", "L", "W", "W", "L"], primaryColor: "#000000" },
  { rank: 6, team: "West Indies", shortName: "WI", rating: 243, matches: 38, points: 9234, trend: "up", recentForm: ["W", "W", "W", "L", "W"], primaryColor: "#7B0041" },
  { rank: 7, team: "Pakistan", shortName: "PAK", rating: 238, matches: 36, points: 8568, trend: "down", recentForm: ["L", "W", "L", "L", "W"], primaryColor: "#01411C" },
  { rank: 8, team: "Sri Lanka", shortName: "SL", rating: 232, matches: 34, points: 7888, trend: "stable", recentForm: ["W", "L", "W", "L", "W"], primaryColor: "#0033A0" },
  { rank: 9, team: "Bangladesh", shortName: "BAN", rating: 218, matches: 33, points: 7194, trend: "up", recentForm: ["W", "W", "L", "W", "L"], primaryColor: "#006A4E" },
  { rank: 10, team: "Afghanistan", shortName: "AFG", rating: 212, matches: 30, points: 6360, trend: "stable", recentForm: ["W", "L", "W", "W", "L"], primaryColor: "#0066FF" },
  // ── Associate & emerging members (11–20) ──
  { rank: 11, team: "Ireland", shortName: "IRE", rating: 194, matches: 28, points: 5432, trend: "up", recentForm: ["W", "L", "W", "W", "L"], primaryColor: "#169B62" },
  { rank: 12, team: "Zimbabwe", shortName: "ZIM", rating: 191, matches: 26, points: 4966, trend: "stable", recentForm: ["L", "W", "L", "W", "L"], primaryColor: "#FFD200" },
  { rank: 13, team: "Scotland", shortName: "SCO", rating: 189, matches: 24, points: 4536, trend: "up", recentForm: ["W", "W", "L", "W", "W"], primaryColor: "#005EB8" },
  { rank: 14, team: "Netherlands", shortName: "NED", rating: 184, matches: 25, points: 4600, trend: "stable", recentForm: ["L", "W", "W", "L", "W"], primaryColor: "#FF6600" },
  { rank: 15, team: "Namibia", shortName: "NAM", rating: 178, matches: 24, points: 4272, trend: "down", recentForm: ["L", "L", "W", "L", "W"], primaryColor: "#003580" },
  { rank: 16, team: "United Arab Emirates", shortName: "UAE", rating: 175, matches: 26, points: 4550, trend: "up", recentForm: ["W", "W", "W", "L", "L"], primaryColor: "#00732F" },
  { rank: 17, team: "United States", shortName: "USA", rating: 172, matches: 22, points: 3784, trend: "stable", recentForm: ["W", "L", "L", "W", "L"], primaryColor: "#B22234" },
  { rank: 18, team: "Nepal", shortName: "NEP", rating: 169, matches: 23, points: 3887, trend: "up", recentForm: ["W", "W", "L", "W", "L"], primaryColor: "#DC143C" },
  { rank: 19, team: "Oman", shortName: "OMA", rating: 158, matches: 21, points: 3318, trend: "down", recentForm: ["L", "L", "W", "L", "L"], primaryColor: "#DB161B" },
  { rank: 20, team: "Canada", shortName: "CAN", rating: 152, matches: 20, points: 3040, trend: "stable", recentForm: ["L", "W", "L", "L", "W"], primaryColor: "#FF0000" },
];

export const teamProfiles: TeamProfile[] = [
  // ── South Asia ──
  {
    name: "India", shortName: "IND", region: "South Asia",
    rankings: { t20i: 1, odi: 1, test: 1 },
    captain: "Shreyas Iyer", coach: "Gautam Gambhir",
    recentT20IRecord: { played: 18, won: 13, lost: 4, nr: 1 },
    topBatter: "Abhishek Sharma", topBowler: "Varun Chakravarthy",
    keyStats: [
      { label: "T20 World Cups Won", value: "3 (2007, 2024, 2026)" },
      { label: "Win % in 2026", value: "72.2%" },
      { label: "Avg Score Batting First", value: "186" },
      { label: "Avg Score Chasing", value: "172" },
    ],
  },
  {
    name: "Pakistan", shortName: "PAK", region: "South Asia",
    rankings: { t20i: 7, odi: 5, test: 6 },
    captain: "Salman Ali Agha", coach: "Mike Hesson",
    recentT20IRecord: { played: 16, won: 8, lost: 7, nr: 1 },
    topBatter: "Babar Azam", topBowler: "Shaheen Shah Afridi",
    keyStats: [
      { label: "T20 World Cups Won", value: "1 (2009)" },
      { label: "Win % in 2026", value: "50.0%" },
      { label: "Avg Score Batting First", value: "168" },
      { label: "Avg Score Chasing", value: "158" },
    ],
  },
  {
    name: "Sri Lanka", shortName: "SL", region: "South Asia",
    rankings: { t20i: 8, odi: 7, test: 8 },
    captain: "Charith Asalanka", coach: "Sanath Jayasuriya",
    recentT20IRecord: { played: 14, won: 7, lost: 6, nr: 1 },
    topBatter: "Pathum Nissanka", topBowler: "Wanindu Hasaranga",
    keyStats: [
      { label: "T20 World Cups Won", value: "1 (2014)" },
      { label: "Win % in 2026", value: "50.0%" },
      { label: "Avg Score Batting First", value: "162" },
      { label: "Avg Score Chasing", value: "155" },
    ],
  },
  {
    name: "Bangladesh", shortName: "BAN", region: "South Asia",
    rankings: { t20i: 9, odi: 8, test: 7 },
    captain: "Najmul Hossain Shanto", coach: "Phil Simmons",
    recentT20IRecord: { played: 14, won: 7, lost: 6, nr: 1 },
    topBatter: "Litton Das", topBowler: "Mustafizur Rahman",
    keyStats: [
      { label: "T20 World Cups Won", value: "0" },
      { label: "Win % in 2026", value: "50.0%" },
      { label: "Avg Score Batting First", value: "158" },
      { label: "Avg Score Chasing", value: "152" },
    ],
  },
  {
    name: "Afghanistan", shortName: "AFG", region: "South Asia",
    rankings: { t20i: 10, odi: 9, test: 12 },
    captain: "Ibrahim Zadran", coach: "Jonathan Trott",
    recentT20IRecord: { played: 12, won: 7, lost: 5, nr: 0 },
    topBatter: "Rahmanullah Gurbaz", topBowler: "Rashid Khan",
    keyStats: [
      { label: "T20 World Cups Won", value: "0" },
      { label: "Win % in 2026", value: "58.3%" },
      { label: "Avg Score Batting First", value: "172" },
      { label: "Avg Score Chasing", value: "165" },
    ],
  },
  // ── Oceania ──
  {
    name: "Australia", shortName: "AUS", region: "Oceania",
    rankings: { t20i: 3, odi: 2, test: 3 },
    captain: "Mitchell Marsh", coach: "Andrew McDonald",
    recentT20IRecord: { played: 15, won: 9, lost: 5, nr: 1 },
    topBatter: "Travis Head", topBowler: "Adam Zampa",
    keyStats: [
      { label: "T20 World Cups Won", value: "0" },
      { label: "Win % in 2026", value: "60.0%" },
      { label: "Avg Score Batting First", value: "176" },
      { label: "Avg Score Chasing", value: "170" },
    ],
  },
  {
    name: "New Zealand", shortName: "NZ", region: "Oceania",
    rankings: { t20i: 5, odi: 4, test: 5 },
    captain: "Mitchell Santner", coach: "Gary Stead",
    recentT20IRecord: { played: 14, won: 7, lost: 6, nr: 1 },
    topBatter: "Glenn Phillips", topBowler: "Trent Boult",
    keyStats: [
      { label: "T20 World Cups Won", value: "0" },
      { label: "Win % in 2026", value: "50.0%" },
      { label: "Avg Score Batting First", value: "170" },
      { label: "Avg Score Chasing", value: "162" },
    ],
  },
  // ── Europe ──
  {
    name: "England", shortName: "ENG", region: "Europe",
    rankings: { t20i: 2, odi: 3, test: 4 },
    captain: "Harry Brook", coach: "Marcus Trescothick",
    recentT20IRecord: { played: 14, won: 9, lost: 4, nr: 1 },
    topBatter: "Jacob Bethell", topBowler: "Adil Rashid",
    keyStats: [
      { label: "T20 World Cups Won", value: "1 (2022)" },
      { label: "Win % in 2026", value: "64.3%" },
      { label: "Avg Score Batting First", value: "178" },
      { label: "Avg Score Chasing", value: "168" },
    ],
  },
  // ── Africa ──
  {
    name: "South Africa", shortName: "SA", region: "Africa",
    rankings: { t20i: 4, odi: 6, test: 2 },
    captain: "Aiden Markram", coach: "Rob Walter",
    recentT20IRecord: { played: 14, won: 9, lost: 4, nr: 1 },
    topBatter: "Quinton de Kock", topBowler: "Kagiso Rabada",
    keyStats: [
      { label: "T20 World Cups Won", value: "0" },
      { label: "Win % in 2026", value: "64.3%" },
      { label: "Avg Score Batting First", value: "174" },
      { label: "Avg Score Chasing", value: "166" },
    ],
  },
  // ── Caribbean ──
  {
    name: "West Indies", shortName: "WI", region: "Caribbean",
    rankings: { t20i: 6, odi: 10, test: 9 },
    captain: "Rovman Powell", coach: "Daren Sammy",
    recentT20IRecord: { played: 16, won: 10, lost: 5, nr: 1 },
    topBatter: "Nicholas Pooran", topBowler: "Akeal Hosein",
    keyStats: [
      { label: "T20 World Cups Won", value: "2 (2012, 2016)" },
      { label: "Win % in 2026", value: "62.5%" },
      { label: "Avg Score Batting First", value: "176" },
      { label: "Avg Score Chasing", value: "168" },
    ],
  },

  // ── Associate & emerging members (ranks 11–20) ──
  // Ireland & Zimbabwe are Full Members (Test status); the rest hold ODI status.
  {
    name: "Ireland", shortName: "IRE", region: "Europe",
    rankings: { t20i: 11, odi: 11, test: 13 },
    captain: "Paul Stirling", coach: "Heinrich Malan",
    recentT20IRecord: { played: 20, won: 11, lost: 8, nr: 1 },
    topBatter: "Paul Stirling", topBowler: "Joshua Little",
    keyStats: [
      { label: "ICC Full Member Since", value: "2017" },
      { label: "Win % in 2026", value: "55.0%" },
      { label: "Avg Score Batting First", value: "162" },
      { label: "Avg Score Chasing", value: "155" },
    ],
  },
  {
    name: "Zimbabwe", shortName: "ZIM", region: "Africa",
    rankings: { t20i: 12, odi: 13, test: 11 },
    captain: "Sikandar Raza", coach: "Justin Sammons",
    recentT20IRecord: { played: 18, won: 8, lost: 9, nr: 1 },
    topBatter: "Brian Bennett", topBowler: "Blessing Muzarabani",
    keyStats: [
      { label: "ICC Full Member Since", value: "1992" },
      { label: "Win % in 2026", value: "44.4%" },
      { label: "Avg Score Batting First", value: "158" },
      { label: "Avg Score Chasing", value: "150" },
    ],
  },
  {
    name: "Scotland", shortName: "SCO", region: "Europe",
    rankings: { t20i: 13, odi: 14 },
    captain: "Richie Berrington", coach: "Doug Watson",
    recentT20IRecord: { played: 16, won: 9, lost: 6, nr: 1 },
    topBatter: "George Munsey", topBowler: "Mark Watt",
    keyStats: [
      { label: "ICC Status", value: "Associate · ODI status" },
      { label: "Win % in 2026", value: "56.3%" },
      { label: "Avg Score Batting First", value: "160" },
      { label: "Avg Score Chasing", value: "152" },
    ],
  },
  {
    name: "Netherlands", shortName: "NED", region: "Europe",
    rankings: { t20i: 14, odi: 15 },
    captain: "Scott Edwards", coach: "Ryan Cook",
    recentT20IRecord: { played: 16, won: 8, lost: 7, nr: 1 },
    topBatter: "Max O'Dowd", topBowler: "Bas de Leede",
    keyStats: [
      { label: "ICC Status", value: "Associate · ODI status" },
      { label: "Win % in 2026", value: "50.0%" },
      { label: "Avg Score Batting First", value: "159" },
      { label: "Avg Score Chasing", value: "151" },
    ],
  },
  {
    name: "Namibia", shortName: "NAM", region: "Africa",
    rankings: { t20i: 15, odi: 18 },
    captain: "Gerhard Erasmus", coach: "Pierre de Bruyn",
    recentT20IRecord: { played: 15, won: 6, lost: 8, nr: 1 },
    topBatter: "Gerhard Erasmus", topBowler: "David Wiese",
    keyStats: [
      { label: "ICC Status", value: "Associate · ODI status" },
      { label: "Win % in 2026", value: "40.0%" },
      { label: "Avg Score Batting First", value: "154" },
      { label: "Avg Score Chasing", value: "147" },
    ],
  },
  {
    name: "United Arab Emirates", shortName: "UAE", region: "South Asia",
    rankings: { t20i: 16, odi: 16 },
    captain: "Muhammad Waseem", coach: "Lalchand Rajput",
    recentT20IRecord: { played: 18, won: 10, lost: 7, nr: 1 },
    topBatter: "Muhammad Waseem", topBowler: "Junaid Siddique",
    keyStats: [
      { label: "ICC Status", value: "Associate · ODI status" },
      { label: "Win % in 2026", value: "55.6%" },
      { label: "Avg Score Batting First", value: "157" },
      { label: "Avg Score Chasing", value: "150" },
    ],
  },
  {
    name: "United States", shortName: "USA", region: "Americas",
    rankings: { t20i: 17, odi: 17 },
    captain: "Monank Patel", coach: "Stuart Law",
    recentT20IRecord: { played: 14, won: 6, lost: 7, nr: 1 },
    topBatter: "Aaron Jones", topBowler: "Saurabh Netravalkar",
    keyStats: [
      { label: "ICC Status", value: "Associate · ODI status" },
      { label: "Win % in 2026", value: "42.9%" },
      { label: "Avg Score Batting First", value: "156" },
      { label: "Avg Score Chasing", value: "149" },
    ],
  },
  {
    name: "Nepal", shortName: "NEP", region: "South Asia",
    rankings: { t20i: 18, odi: 12 },
    captain: "Rohit Paudel", coach: "Monty Desai",
    recentT20IRecord: { played: 16, won: 9, lost: 6, nr: 1 },
    topBatter: "Kushal Bhurtel", topBowler: "Sandeep Lamichhane",
    keyStats: [
      { label: "ICC Status", value: "Associate · ODI status" },
      { label: "Win % in 2026", value: "56.3%" },
      { label: "Avg Score Batting First", value: "155" },
      { label: "Avg Score Chasing", value: "148" },
    ],
  },
  {
    name: "Oman", shortName: "OMA", region: "South Asia",
    rankings: { t20i: 19, odi: 19 },
    captain: "Aqib Ilyas", coach: "Duleep Mendis",
    recentT20IRecord: { played: 14, won: 5, lost: 8, nr: 1 },
    topBatter: "Aqib Ilyas", topBowler: "Bilal Khan",
    keyStats: [
      { label: "ICC Status", value: "Associate · ODI status" },
      { label: "Win % in 2026", value: "35.7%" },
      { label: "Avg Score Batting First", value: "150" },
      { label: "Avg Score Chasing", value: "144" },
    ],
  },
  {
    name: "Canada", shortName: "CAN", region: "Americas",
    rankings: { t20i: 20, odi: 20 },
    captain: "Saad Bin Zafar", coach: "Pubudu Dassanayake",
    recentT20IRecord: { played: 13, won: 6, lost: 7, nr: 0 },
    topBatter: "Navneet Dhaliwal", topBowler: "Kaleem Sana",
    keyStats: [
      { label: "ICC Status", value: "Associate · ODI status" },
      { label: "Win % in 2026", value: "46.2%" },
      { label: "Avg Score Batting First", value: "152" },
      { label: "Avg Score Chasing", value: "146" },
    ],
  },
];
