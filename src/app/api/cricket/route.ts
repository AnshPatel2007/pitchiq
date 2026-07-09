// Server-side bridge to CricketData.org (CricAPI) — the API key stays on the
// server and never reaches the browser. Free tier: 100 requests/day, so
// responses are cached for 15 minutes.
//
// Without a key (or on any failure) this returns 503 and the app continues on
// the bundled dataset, honestly labeled in Settings.

import { NextResponse } from "next/server";

export const revalidate = 900; // 15 min — respects the free-tier quota

interface CricApiMatch {
  id: string;
  name: string;
  matchType: string; // "t20", "odi", "test"
  status: string; // e.g. "Match not started", "England won by 6 wkts"
  venue: string;
  date: string; // "2026-07-09"
  dateTimeGMT: string; // "2026-07-09T17:00:00"
  teams: string[];
  teamInfo?: { name: string; shortname: string }[];
  score?: { r: number; w: number; o: number; inning: string }[];
  matchStarted?: boolean;
  matchEnded?: boolean;
  series_id?: string;
}

export interface NormalizedFixture {
  externalId: string;
  team1: string;
  team1Short: string;
  team2: string;
  team2Short: string;
  venue: string;
  city: string;
  date: string;
  startUtc: string;
  format: string;
  seriesId: string;
  result?: string;
  team1Score?: string;
  team2Score?: string;
  started: boolean;
  ended: boolean;
}

// PitchIQ tracks international T20Is only. CricAPI's /matches feed also carries
// domestic tournaments (Syed Mushtaq Ali, Vitality Blast, …) and "Tbc vs Tbc"
// placeholders — all typed "t20". Gate auto-added fixtures to the recognized
// national sides so junk never lands in the schedule.
const INTL_TEAM_NAMES = new Set(
  [
    "India", "England", "Australia", "South Africa", "New Zealand",
    "West Indies", "Pakistan", "Sri Lanka", "Bangladesh", "Afghanistan",
    "Ireland", "Zimbabwe", "Scotland", "Netherlands", "Namibia",
    "United Arab Emirates", "United States", "United States of America",
    "USA", "Nepal", "Oman", "Canada",
  ].map((n) => n.toLowerCase())
);
const INTL_TEAM_SHORTS = new Set([
  "IND", "ENG", "AUS", "SA", "RSA", "NZ", "WI", "PAK", "SL", "BAN", "BD",
  "AFG", "IRE", "ZIM", "SCO", "NED", "NAM", "UAE", "USA", "NEP", "OMA",
  "OMN", "CAN",
]);

function isInternational(m: CricApiMatch): boolean {
  return m.teams.every((team) => {
    const info = m.teamInfo?.find((t) => t.name === team);
    const short = (info?.shortname ?? "").toUpperCase();
    return (
      INTL_TEAM_NAMES.has(team.trim().toLowerCase()) ||
      INTL_TEAM_SHORTS.has(short)
    );
  });
}

function shortName(m: CricApiMatch, team: string): string {
  const info = m.teamInfo?.find((t) => t.name === team);
  return (info?.shortname ?? team.slice(0, 3)).toUpperCase();
}

function scoreFor(m: CricApiMatch, team: string): string | undefined {
  const inning = m.score?.find((s) => s.inning.toLowerCase().includes(team.toLowerCase()));
  return inning ? `${inning.r}/${inning.w} (${inning.o} ov)` : undefined;
}

function normalize(m: CricApiMatch): NormalizedFixture | null {
  if (m.matchType?.toLowerCase() !== "t20" || !m.teams || m.teams.length !== 2) return null;
  if (!isInternational(m)) return null; // drop domestic/placeholder T20s
  const [team1, team2] = m.teams;
  const [venue, city] = (m.venue ?? "").split(",").map((s) => s.trim());
  const start = m.dateTimeGMT ? `${m.dateTimeGMT}Z`.replace("ZZ", "Z") : `${m.date}T12:00:00Z`;
  const ended = !!m.matchEnded;
  return {
    externalId: m.id,
    team1,
    team1Short: shortName(m, team1),
    team2,
    team2Short: shortName(m, team2),
    venue: venue || "TBC",
    city: city || "",
    date: new Date(start).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }),
    startUtc: start,
    format: "T20I",
    seriesId: `api-${m.series_id ?? "misc"}`,
    result: ended ? m.status : undefined,
    team1Score: scoreFor(m, team1),
    team2Score: scoreFor(m, team2),
    started: !!m.matchStarted,
    ended,
  };
}

export async function GET() {
  const key = process.env.CRICKET_API_KEY;
  if (!key) {
    return NextResponse.json(
      { source: "none", reason: "CRICKET_API_KEY not configured" },
      { status: 503 }
    );
  }

  try {
    const res = await fetch(
      `https://api.cricapi.com/v1/matches?apikey=${key}&offset=0`,
      { next: { revalidate: 900 } }
    );
    if (!res.ok) throw new Error(`upstream ${res.status}`);
    const payload = await res.json();
    if (payload.status !== "success" || !Array.isArray(payload.data)) {
      throw new Error(payload.reason ?? "unexpected payload");
    }

    const fixtures = (payload.data as CricApiMatch[])
      .map(normalize)
      .filter((f): f is NormalizedFixture => f !== null);

    return NextResponse.json({
      source: "cricapi",
      syncedAt: new Date().toISOString(),
      fixtures,
    });
  } catch (err) {
    return NextResponse.json(
      { source: "none", reason: err instanceof Error ? err.message : "fetch failed" },
      { status: 503 }
    );
  }
}
