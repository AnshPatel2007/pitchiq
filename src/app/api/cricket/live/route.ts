// Real live scores from CricketData.org's lightweight /cricScore endpoint
// (1 credit per call, covers every current match with live score strings).
// Cached server-side for 3 minutes: all viewers share one upstream call, so a
// full 3.5-hour match costs ~70 credits of the 100/day free quota.
//
// The API key never reaches the browser. No key / upstream failure → 503 and
// the client falls back to the clearly-labeled simulated feed.

import { NextResponse } from "next/server";
import { isInternationalTeam } from "@/lib/intlTeams";

export const revalidate = 180;

interface CricScoreEntry {
  id: string;
  dateTimeGMT: string;
  matchType: string; // "t20", "odi", "test"
  status: string; // "India opt to bat", "England won by 8 runs", "Match starts at …"
  ms: string; // "fixture" | "live" | "result" (lags; status is more reliable)
  t1: string; // "England [ENG]"
  t2: string; // "India [IND]"
  t1s: string; // "165/4 (20)" or ""
  t2s: string;
  series: string;
}

export interface LiveScoreInnings {
  runs: number;
  wickets: number;
  balls: number; // overs string converted to balls
}

export interface LiveScoreMatch {
  externalId: string;
  team1: string;
  team1Short: string;
  team2: string;
  team2Short: string;
  t1Score?: LiveScoreInnings;
  t2Score?: LiveScoreInnings;
  t1ScoreText?: string;
  t2ScoreText?: string;
  statusText: string;
  series: string;
  dateTimeGMT: string;
  phase: "live" | "finished" | "upcoming";
}

/** "England [ENG]" → { name: "England", short: "ENG" } */
function parseTeam(raw: string): { name: string; short: string } {
  const m = raw.match(/^(.*?)\s*\[([^\]]+)\]\s*$/);
  return m
    ? { name: m[1].trim(), short: m[2].trim().toUpperCase() }
    : { name: raw.trim(), short: raw.trim().slice(0, 3).toUpperCase() };
}

/** "84/3 (11.2)" → { runs: 84, wickets: 3, balls: 68 } */
function parseScore(raw: string): LiveScoreInnings | undefined {
  const m = raw.match(/(\d+)\/(\d+)\s*\((\d+)(?:\.(\d))?\)/);
  if (!m) return undefined;
  return {
    runs: +m[1],
    wickets: +m[2],
    balls: +m[3] * 6 + (m[4] ? +m[4] : 0),
  };
}

const FINISHED_RE = /\bwon by\b|\btied\b|abandoned|no result|match drawn/i;
const UPCOMING_RE = /match starts at|match not started|toss/i;

function phaseOf(e: CricScoreEntry, hasScore: boolean): LiveScoreMatch["phase"] {
  if (FINISHED_RE.test(e.status)) return "finished";
  if (hasScore) return "live"; // score on the board and no result yet → in play
  if (UPCOMING_RE.test(e.status)) return "upcoming";
  return "upcoming";
}

function normalize(e: CricScoreEntry): LiveScoreMatch | null {
  if (e.matchType?.toLowerCase() !== "t20") return null;
  const team1 = parseTeam(e.t1);
  const team2 = parseTeam(e.t2);
  if (
    !isInternationalTeam(team1.name, team1.short) ||
    !isInternationalTeam(team2.name, team2.short)
  ) {
    return null; // drop domestic / placeholder T20s
  }
  const t1Score = parseScore(e.t1s ?? "");
  const t2Score = parseScore(e.t2s ?? "");
  return {
    externalId: e.id,
    team1: team1.name,
    team1Short: team1.short,
    team2: team2.name,
    team2Short: team2.short,
    t1Score,
    t2Score,
    t1ScoreText: e.t1s || undefined,
    t2ScoreText: e.t2s || undefined,
    statusText: e.status,
    series: e.series,
    dateTimeGMT: e.dateTimeGMT,
    phase: phaseOf(e, !!(t1Score || t2Score)),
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
    const res = await fetch(`https://api.cricapi.com/v1/cricScore?apikey=${key}`, {
      next: { revalidate: 180 },
    });
    if (!res.ok) throw new Error(`upstream ${res.status}`);
    const payload = await res.json();
    if (payload.status !== "success" || !Array.isArray(payload.data)) {
      throw new Error(payload.reason ?? "unexpected payload");
    }

    const matches = (payload.data as CricScoreEntry[])
      .map(normalize)
      .filter((m): m is LiveScoreMatch => m !== null);

    return NextResponse.json({
      source: "cricapi",
      syncedAt: new Date().toISOString(),
      matches,
    });
  } catch (err) {
    return NextResponse.json(
      { source: "none", reason: err instanceof Error ? err.message : "fetch failed" },
      { status: 503 }
    );
  }
}
