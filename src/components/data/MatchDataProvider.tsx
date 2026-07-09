"use client";

// The reactive source of truth for fixtures. Three layers, merged in order:
//   1. Bundled dataset (data/matches.ts) — synchronous seed, SSR-stable
//   2. Self-recorded results — written automatically when the live engine
//      finishes a match (persisted in localStorage)
//   3. Live API sync — CricketData.org via /api/cricket every 15 min; updates
//      known fixtures and auto-adds unknown upcoming T20Is
//
// Everything derived (model stats, confidence, probabilities with the form
// overlay) recomputes whenever the fixture list changes — so a finished match
// updates history, accuracy, confidence and the next match's prediction with
// zero manual edits.

import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  matchFixtures,
  getFixtureProbs,
  type MatchFixture,
  type FixtureProbs,
} from "@/data/matches";
import { createMatchContext, type MatchContext } from "@/lib/scenarioEngine";
import {
  computeModelStats,
  computeConfidence,
  type ModelStats,
  type ConfidenceModel,
} from "@/data/modelStats";
import type { FormOverlay } from "@/lib/scenarioEngine";

const STORAGE_KEY = "pitchiq-recorded-results";

export interface RecordedResult {
  result: string;
  team1Score?: string;
  team2Score?: string;
  highlightPlayer?: string;
  highlightStat?: string;
  recordedAt: string;
  source: "simulated-feed" | "live-api";
}

type RecordedMap = Record<string, RecordedResult>;

interface ApiSync {
  status: "idle" | "connected" | "unconfigured" | "error";
  syncedAt?: string;
  added: number;
}

interface MatchDataValue {
  fixtures: MatchFixture[];
  dataSource: "live-api" | "bundled";
  apiSync: ApiSync;
  recordResult: (fixtureId: string, r: Omit<RecordedResult, "recordedAt">) => void;
  stats: ModelStats;
  confidence: ConfidenceModel;
  probsFor: (m: MatchFixture) => FixtureProbs | undefined;
  /** Full engine context (drivers etc.) with the recorded-results form overlay */
  contextFor: (m: MatchFixture) => MatchContext;
  featured: MatchFixture;
}

const MatchDataContext = createContext<MatchDataValue | null>(null);

function loadRecorded(): RecordedMap {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
  } catch {
    return {};
  }
}

/** Winner short-name → W/L entries for both teams (skips no-results). */
function buildFormOverlay(fixtures: MatchFixture[], recorded: RecordedMap): FormOverlay {
  const overlay: FormOverlay = {};
  for (const [id, rec] of Object.entries(recorded)) {
    const fixture = fixtures.find((f) => f.id === id);
    // Only decided matches feed form — skip no-results/abandonments/ties and
    // anything that doesn't name a winner ("X won by …").
    if (
      !fixture ||
      !/\bwon\b/i.test(rec.result) ||
      /no result|abandoned|tied/i.test(rec.result)
    )
      continue;
    const winnerName = rec.result.split(" won")[0].trim();
    const winnerShort =
      winnerName === fixture.team1 || winnerName === fixture.team1Short
        ? fixture.team1Short
        : fixture.team2Short;
    const loserShort =
      winnerShort === fixture.team1Short ? fixture.team2Short : fixture.team1Short;
    (overlay[winnerShort] ??= []).push("W");
    (overlay[loserShort] ??= []).push("L");
  }
  return overlay;
}

export function MatchDataProvider({ children }: { children: React.ReactNode }) {
  const [recorded, setRecorded] = useState<RecordedMap>({});
  const [apiFixtures, setApiFixtures] = useState<MatchFixture[]>([]);
  const [apiSync, setApiSync] = useState<ApiSync>({ status: "idle", added: 0 });

  // Load self-recorded results after mount (SSR-stable seed until then)
  useEffect(() => {
    setRecorded(loadRecorded());
  }, []);

  // Live API sync — on mount and every 15 minutes
  useEffect(() => {
    let cancelled = false;

    const sync = async () => {
      try {
        const res = await fetch("/api/cricket");
        if (res.status === 503) {
          if (!cancelled) setApiSync((s) => ({ ...s, status: "unconfigured" }));
          return;
        }
        if (!res.ok) throw new Error(`${res.status}`);
        const payload = await res.json();
        if (cancelled || payload.source !== "cricapi") return;

        const bundledKeys = new Set(
          matchFixtures.map((f) => `${f.team1Short}|${f.team2Short}|${f.date}`)
        );
        // Auto-add upcoming T20Is we don't already carry
        const additions: MatchFixture[] = (payload.fixtures as any[])
          .filter(
            (f) =>
              !f.ended &&
              !bundledKeys.has(`${f.team1Short}|${f.team2Short}|${f.date}`) &&
              !bundledKeys.has(`${f.team2Short}|${f.team1Short}|${f.date}`)
          )
          .map((f) => ({
            id: `api-${f.externalId}`,
            seriesId: f.seriesId,
            team1: f.team1,
            team1Short: f.team1Short,
            team2: f.team2,
            team2Short: f.team2Short,
            venue: f.venue,
            city: f.city,
            date: f.date,
            time: new Date(f.startUtc).toUTCString().slice(17, 22) + " UTC",
            startUtc: f.startUtc,
            durationMin: 225,
            format: "T20I",
            series: "Synced from CricketData.org",
          }));

        setApiFixtures(additions);
        setApiSync({ status: "connected", syncedAt: payload.syncedAt, added: additions.length });
      } catch {
        if (!cancelled) setApiSync((s) => ({ ...s, status: "error" }));
      }
    };

    sync();
    const id = setInterval(sync, 15 * 60_000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  const recordResult = useCallback(
    (fixtureId: string, r: Omit<RecordedResult, "recordedAt">) => {
      setRecorded((prev) => {
        const existing = prev[fixtureId];
        // First writer wins among equals — but a REAL result from the live API
        // always overrides a simulated one.
        if (existing && !(existing.source === "simulated-feed" && r.source === "live-api")) {
          return prev;
        }
        const next: RecordedMap = {
          ...prev,
          [fixtureId]: { ...r, recordedAt: new Date().toISOString() },
        };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {}
        return next;
      });
    },
    []
  );

  const value = useMemo<MatchDataValue>(() => {
    // Merge recorded results into the bundled fixtures
    const merged: MatchFixture[] = matchFixtures.map((f) => {
      const rec = recorded[f.id];
      return rec
        ? {
            ...f,
            result: f.result ?? rec.result,
            team1Score: f.team1Score ?? rec.team1Score,
            team2Score: f.team2Score ?? rec.team2Score,
            highlightPlayer: f.highlightPlayer ?? rec.highlightPlayer,
            highlightStat: f.highlightStat ?? rec.highlightStat,
          }
        : f;
    });
    const fixtures = [...merged, ...apiFixtures];

    const overlay = buildFormOverlay(merged, recorded);
    const stats = computeModelStats(merged);

    return {
      fixtures,
      dataSource: apiSync.status === "connected" ? "live-api" : "bundled",
      apiSync,
      recordResult,
      stats,
      confidence: computeConfidence(stats),
      probsFor: (m: MatchFixture) => getFixtureProbs(m, overlay),
      contextFor: (m: MatchFixture) =>
        createMatchContext(m.team1, m.team1Short, m.team2, m.team2Short, undefined, overlay),
      featured:
        merged.find(
          (m) => m.seriesId === "ind-tour-eng-2026" && m.format === "T20I" && !m.result
        ) ??
        // Once the featured tour's T20Is are done, advance to the soonest
        // upcoming T20I anywhere — never an ODI/Test.
        fixtures
          .filter((m) => m.format === "T20I" && !m.result)
          .sort((a, b) => new Date(a.startUtc).getTime() - new Date(b.startUtc).getTime())[0] ??
        fixtures.find((m) => !m.result) ??
        merged[0],
    };
  }, [recorded, apiFixtures, apiSync, recordResult]);

  return <MatchDataContext.Provider value={value}>{children}</MatchDataContext.Provider>;
}

export function useMatchData(): MatchDataValue {
  const ctx = useContext(MatchDataContext);
  if (!ctx) throw new Error("useMatchData must be used within MatchDataProvider");
  return ctx;
}
