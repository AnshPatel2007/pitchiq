"use client";

import { useState, useRef, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Search, Bell, Target, CloudRain, RefreshCw } from "lucide-react";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { playerProfiles } from "@/data/players";
import { useMatchData } from "@/components/data/MatchDataProvider";
import { useLive } from "@/components/live/LiveMatchProvider";
import { formatOvers } from "@/lib/liveMatch";

const PAGE_TITLES: Record<string, { section: string; title: string }> = {
  "/": { section: "Overview", title: "Dashboard" },
  "/matches": { section: "Overview", title: "Matches" },
  "/predictions": { section: "Overview", title: "Predictions" },
  "/teams": { section: "Analytics", title: "Teams" },
  "/players": { section: "Analytics", title: "Players" },
  "/pitch": { section: "Intelligence", title: "Pitch Reports" },
  "/venues": { section: "Intelligence", title: "Venues" },
  "/weather": { section: "Intelligence", title: "Weather" },
  "/simulator": { section: "Tools", title: "Simulator" },
  "/model": { section: "Tools", title: "Model" },
  "/settings": { section: "Tools", title: "Settings" },
};

// Alerts derive from the live model state — no hardcoded storylines
function useAlerts() {
  const { featured, probsFor, stats, confidence } = useMatchData();
  const probs = probsFor(featured);
  const favored =
    probs && (probs.team1 >= probs.team2 ? featured.team1 : featured.team2);
  return [
    {
      icon: Target,
      title: "Latest prediction",
      detail: probs
        ? `${featured.team2Short} vs ${featured.team1Short} — model favors ${favored} (${Math.max(probs.team1, probs.team2)}%)`
        : `${featured.team2Short} vs ${featured.team1Short} — ${featured.date}`,
      time: "now",
    },
    {
      icon: RefreshCw,
      title: "Model recalibrated",
      detail: `Confidence ${confidence.value}% · rolling accuracy ${stats.rollingAccuracy}% after ${stats.tourMisses} series ${stats.tourMisses === 1 ? "miss" : "misses"}`,
      time: "today",
    },
    {
      icon: CloudRain,
      title: "Weather watch",
      detail: probs
        ? `${featured.venue}: ${probs.abandoned}% no-result risk priced into the prediction`
        : `${featured.venue}: forecast tracked`,
      time: "today",
    },
  ];
}

// Live score — REAL feed first, sim fallback; next-match prediction otherwise
function LiveTicker() {
  const { sim: live, real } = useLive();
  const { featured, probsFor } = useMatchData();

  if (real) {
    return (
      <Link
        href="/matches"
        className="hidden items-center gap-3 rounded-lg border border-aqx-danger/30 bg-aqx-danger/5 px-4 py-2 transition-colors hover:border-aqx-danger/50 lg:flex"
      >
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-aqx-danger" />
          <span className="text-[10px] font-bold tracking-wider text-aqx-danger">LIVE</span>
        </span>
        <span className="flex items-center gap-2 text-sm">
          <CountryFlag team={real.battingShort} size="xs" />
          <span className="font-bold tabular-nums text-aqx-text">
            {real.battingShort} {real.runs}/{real.wickets}
          </span>
          <span className="tabular-nums text-aqx-text-muted">({formatOvers(real.balls)})</span>
        </span>
        <span className="hidden text-xs tabular-nums text-aqx-text-muted xl:inline">
          {real.innings === 2 && real.target !== undefined
            ? `need ${real.target - real.runs} off ${real.ballsLeft}`
            : `CRR ${real.currentRR}`}
        </span>
        <span className="text-xs font-semibold tabular-nums text-aqx-accent-hover">
          {real.winProbTeam1 >= 50
            ? `${real.team1Short} ${real.winProbTeam1}%`
            : `${real.team2Short} ${(100 - real.winProbTeam1).toFixed(1)}%`}
        </span>
      </Link>
    );
  }

  if (live && live.status === "in-progress") {
    const inn = live.current;
    return (
      <Link
        href="/matches"
        className="hidden items-center gap-3 rounded-lg border border-aqx-danger/30 bg-aqx-danger/5 px-4 py-2 transition-colors hover:border-aqx-danger/50 lg:flex"
      >
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-aqx-danger" />
          <span className="text-[10px] font-bold tracking-wider text-aqx-danger">LIVE</span>
        </span>
        <span className="flex items-center gap-2 text-sm">
          <CountryFlag team={inn.battingShort} size="xs" />
          <span className="font-bold tabular-nums text-aqx-text">
            {inn.battingShort} {inn.runs}/{inn.wickets}
          </span>
          <span className="tabular-nums text-aqx-text-muted">({formatOvers(inn.balls)})</span>
        </span>
        <span className="hidden text-xs tabular-nums text-aqx-text-muted xl:inline">
          {live.innings === 2 && live.target !== undefined
            ? `need ${live.target - inn.runs} off ${live.ballsLeft}`
            : `CRR ${live.currentRR}`}
        </span>
        <span className="text-xs font-semibold tabular-nums text-aqx-accent-hover">
          {live.winProbTeam1 >= 50
            ? `${live.team1Short} ${live.winProbTeam1}%`
            : `${live.team2Short} ${(100 - live.winProbTeam1).toFixed(1)}%`}
        </span>
      </Link>
    );
  }

  const match = featured;
  const probs = probsFor(match);
  return (
    <Link
      href="/"
      className="hidden items-center gap-3 rounded-lg border border-aqx-border bg-aqx-bg px-4 py-2 transition-colors hover:border-aqx-text-muted/40 lg:flex"
    >
      <span className="text-[10px] font-bold tracking-wider text-aqx-accent-hover">NEXT</span>
      <span className="flex items-center gap-2 text-sm">
        <CountryFlag team={match.team1Short} size="xs" />
        <span className="font-semibold text-aqx-text">{match.team1Short}</span>
        {probs && (
          <>
            <span className="font-bold tabular-nums text-aqx-text">{probs.team1}%</span>
            <span className="text-aqx-text-muted/60">—</span>
            <span className="font-bold tabular-nums text-aqx-text-muted">{probs.team2}%</span>
          </>
        )}
        <span className="font-semibold text-aqx-text-secondary">{match.team2Short}</span>
        <CountryFlag team={match.team2Short} size="xs" />
      </span>
      <span className="hidden text-xs text-aqx-text-muted xl:inline">
        {match.date} · {match.venue}
      </span>
    </Link>
  );
}

export function Topbar() {
  const pathname = usePathname();
  const router = useRouter();
  const page = PAGE_TITLES[pathname];
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const searchRef = useRef<HTMLDivElement>(null);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const alertsRef = useRef<HTMLDivElement>(null);
  const alerts = useAlerts();

  // Live player matches for the search dropdown (name or team), capped
  const q = query.trim().toLowerCase();
  const matches = q
    ? playerProfiles
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) || p.team.toLowerCase().includes(q)
        )
        .slice(0, 6)
    : [];

  useEffect(() => {
    if (!alertsOpen && !searchOpen) return;
    const onClick = (e: MouseEvent) => {
      if (alertsRef.current && !alertsRef.current.contains(e.target as Node)) {
        setAlertsOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [alertsOpen, searchOpen]);

  const goToPlayer = (name: string) => {
    router.push(`/players?q=${encodeURIComponent(name)}`);
    setQuery("");
    setSearchOpen(false);
  };

  const submitSearch = () => {
    if (matches.length) {
      goToPlayer(matches[Math.min(activeIdx, matches.length - 1)].name);
    } else if (query.trim()) {
      router.push(`/players?q=${encodeURIComponent(query.trim())}`);
      setQuery("");
      setSearchOpen(false);
    }
  };

  const onSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submitSearch();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => Math.min(i + 1, matches.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === "Escape") {
      setSearchOpen(false);
    }
  };

  return (
    <header className="flex h-[64px] shrink-0 items-center justify-between gap-4 border-b border-aqx-border bg-aqx-surface px-6">
      {/* Breadcrumb */}
      <div className="flex min-w-0 items-baseline gap-2 text-sm">
        {page && (
          <>
            <span className="hidden text-aqx-text-muted sm:inline">{page.section}</span>
            <span className="hidden text-aqx-text-muted/40 sm:inline">/</span>
            <span className="truncate font-semibold text-aqx-text">{page.title}</span>
          </>
        )}
      </div>

      {/* Live match ticker */}
      <LiveTicker />

      <div className="flex items-center gap-3">
        {/* Player search — live suggestions dropdown */}
        <div className="relative" ref={searchRef}>
          <div className="flex items-center gap-2 rounded-lg border border-aqx-border bg-aqx-bg px-3 py-2 transition-colors focus-within:border-aqx-accent">
            <Search className="h-4 w-4 text-aqx-text-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIdx(0);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={onSearchKeyDown}
              placeholder="Search players…"
              className="w-36 bg-transparent text-sm text-aqx-text placeholder:text-aqx-text-muted/60 focus:outline-none xl:w-48"
              suppressHydrationWarning
            />
          </div>

          {searchOpen && q && (
            <div className="absolute right-0 top-full z-40 mt-2 w-72 overflow-hidden rounded-xl border border-aqx-border bg-aqx-surface p-1.5 shadow-2xl">
              {matches.length ? (
                matches.map((p, i) => (
                  <button
                    key={p.id}
                    onMouseEnter={() => setActiveIdx(i)}
                    onClick={() => goToPlayer(p.name)}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors ${
                      i === activeIdx ? "bg-aqx-hover" : "hover:bg-aqx-hover"
                    }`}
                  >
                    <CountryFlag team={p.teamShortName} size="xs" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium text-aqx-text">
                        {p.name}
                      </span>
                      <span className="block text-[11px] text-aqx-text-muted">
                        {p.team} · {p.role}
                      </span>
                    </span>
                  </button>
                ))
              ) : (
                <div className="px-3 py-3 text-center text-xs text-aqx-text-muted">
                  No players found
                </div>
              )}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="relative" ref={alertsRef}>
          <button
            suppressHydrationWarning
            aria-label="Notifications"
            onClick={() => setAlertsOpen((v) => !v)}
            className="relative rounded-lg p-2 text-aqx-text-muted transition-colors hover:bg-aqx-hover hover:text-aqx-text"
          >
            <Bell className="h-[18px] w-[18px]" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-aqx-danger ring-2 ring-aqx-surface" />
          </button>

          {alertsOpen && (
            <div className="absolute right-0 top-full z-40 mt-2 w-80 rounded-xl border border-aqx-border bg-aqx-surface p-2 shadow-2xl">
              <div className="px-3 pb-1.5 pt-2 text-[11px] font-semibold uppercase tracking-wider text-aqx-text-muted">
                Alerts
              </div>
              {alerts.map((a) => (
                <div
                  key={a.title}
                  className="flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-aqx-hover"
                >
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-aqx-accent/10">
                    <a.icon className="h-3.5 w-3.5 text-aqx-accent-hover" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[13px] font-semibold text-aqx-text">
                        {a.title}
                      </span>
                      <span className="shrink-0 text-[10px] text-aqx-text-muted">
                        {a.time}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-snug text-aqx-text-muted">
                      {a.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-aqx-accent text-[13px] font-semibold text-white">
          AP
        </div>
      </div>
    </header>
  );
}
