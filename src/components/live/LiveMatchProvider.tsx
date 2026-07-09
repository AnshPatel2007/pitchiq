"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { getEffectiveStatus } from "@/data/matches";
import {
  simulateToBall,
  ballIndexFor,
  buildResultPayload,
  type LiveMatchState,
} from "@/lib/liveMatch";
import { useMatchData } from "@/components/data/MatchDataProvider";

// Client-only ticking context. Value is null on the server, until mounted,
// and whenever NO fixture is inside its real match window — the simulation
// only ever runs during an actual scheduled match.
//
// When a simulated match finishes, its result is recorded AUTOMATICALLY via
// MatchDataProvider.recordResult — no manual data edits, ever.
const LiveMatchContext = createContext<LiveMatchState | null>(null);

export function LiveMatchProvider({ children }: { children: React.ReactNode }) {
  const { fixtures, recordResult } = useMatchData();
  const [state, setState] = useState<LiveMatchState | null>(null);
  const recordedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const fixture = fixtures.find(
        (m) => m.format === "T20I" && getEffectiveStatus(m, now) === "live"
      );
      // Also sweep T20Is whose window closed without a recorded result — the
      // sim knows how they ended, so record and move on (self-healing).
      const pendingT20 = fixtures.filter(
        (m) =>
          m.format === "T20I" &&
          !m.result &&
          getEffectiveStatus(m, now) === "result-pending" &&
          !recordedRef.current.has(m.id)
      );
      for (const m of pendingT20) {
        const finished = simulateToBall(m, 240);
        const payload = buildResultPayload(finished);
        if (payload) {
          recordedRef.current.add(m.id);
          recordResult(m.id, payload);
        }
      }

      if (!fixture) {
        setState(null);
        return;
      }

      const next = simulateToBall(fixture, ballIndexFor(fixture, now));
      setState(next);

      // The moment the live match ends, record its result
      if (next.status === "finished" && !recordedRef.current.has(fixture.id)) {
        const payload = buildResultPayload(next);
        if (payload) {
          recordedRef.current.add(fixture.id);
          recordResult(fixture.id, payload);
        }
      }
    };

    tick();
    const id = setInterval(tick, 10_000);
    return () => clearInterval(id);
  }, [fixtures, recordResult]);

  return (
    <LiveMatchContext.Provider value={state}>{children}</LiveMatchContext.Provider>
  );
}

export function useLiveMatch(): LiveMatchState | null {
  return useContext(LiveMatchContext);
}
