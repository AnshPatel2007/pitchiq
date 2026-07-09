"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { StatTile } from "@/components/ui/StatTile";
import { PlayerIntelligenceModal } from "@/components/players/PlayerIntelligenceModal";
import { playerProfiles, type PlayerProfile } from "@/data/players";
import { getPlayerInsights } from "@/data/playerInsights";
import { User, Search, ChevronRight } from "lucide-react";

type RoleFilter = "All" | "Batter" | "Bowler" | "All-Rounder" | "WK-Batter";

const allTeams = [
  "All", "India", "England", "Australia", "South Africa", "New Zealand",
  "West Indies", "Pakistan", "Sri Lanka", "Bangladesh", "Afghanistan",
];

const roleVariant = {
  Bowler: "danger" as const,
  "All-Rounder": "warning" as const,
  Batter: "info" as const,
  "WK-Batter": "info" as const,
};

const PLAYERS_PER_PAGE = 12;

function PlayersContent() {
  const searchParams = useSearchParams();
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("All");
  const [teamFilter, setTeamFilter] = useState("All");
  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  const [sortBy, setSortBy] = useState<"ranking" | "impact" | "name" | "team">("ranking");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<PlayerProfile | null>(null);

  // Re-sync when the top-bar search pushes a new ?q= while we're already mounted
  const qParam = searchParams.get("q") ?? "";
  useEffect(() => {
    setSearch(qParam);
    setPage(1);
  }, [qParam]);

  const filtered = playerProfiles
    .filter((p) => {
      if (roleFilter !== "All" && p.role !== roleFilter) return false;
      if (teamFilter !== "All" && p.team !== teamFilter) return false;
      if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "ranking") return a.iccRanking - b.iccRanking;
      if (sortBy === "impact")
        return getPlayerInsights(b).impact - getPlayerInsights(a).impact;
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return a.team.localeCompare(b.team);
    });

  const totalPages = Math.ceil(filtered.length / PLAYERS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * PLAYERS_PER_PAGE, page * PLAYERS_PER_PAGE);

  const handleFilterChange = <T,>(setter: (v: T) => void) => (value: T) => {
    setter(value);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Player Intelligence"
        description={`Profiles, form and vulnerability analysis — click any player for the full scouting view (${playerProfiles.length} players)`}
      />

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-aqx-border bg-aqx-surface p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-aqx-text-muted" />
          <input
            type="text"
            placeholder="Search players…"
            value={search}
            onChange={(e) => handleFilterChange(setSearch)(e.target.value)}
            className="rounded-lg border border-aqx-border bg-aqx-bg py-2.5 pl-9 pr-4 text-sm text-aqx-text placeholder:text-aqx-text-muted/50 focus:border-aqx-accent focus:outline-none"
            suppressHydrationWarning
          />
        </div>

        <Select
          value={teamFilter}
          onChange={handleFilterChange(setTeamFilter)}
          options={allTeams.map((t) => ({ value: t, label: t === "All" ? "All Teams" : t }))}
          className="w-44"
        />

        <Select
          value={roleFilter}
          onChange={(v) => handleFilterChange(setRoleFilter)(v as RoleFilter)}
          options={["All", "Batter", "Bowler", "All-Rounder", "WK-Batter"].map((r) => ({
            value: r,
            label: r === "All" ? "All Roles" : r,
          }))}
          className="w-40"
        />

        <Select
          value={sortBy}
          onChange={(v) => setSortBy(v as typeof sortBy)}
          options={[
            { value: "ranking", label: "Sort: ICC Ranking" },
            { value: "impact", label: "Sort: Projected Impact" },
            { value: "name", label: "Sort: Name" },
            { value: "team", label: "Sort: Team" },
          ]}
          className="w-48"
        />

        <span className="ml-auto text-xs tabular-nums text-aqx-text-muted">
          {filtered.length} of {playerProfiles.length} players
        </span>
      </div>

      {/* Player Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-3">
        {paginated.map((player) => {
          const insights = getPlayerInsights(player);
          return (
            <button
              key={player.id}
              suppressHydrationWarning
              onClick={() => setSelected(player)}
              className="group rounded-xl border border-aqx-border bg-aqx-surface p-5 text-left transition-all duration-200 hover:border-aqx-accent/50 hover:shadow-[0_4px_24px_rgba(37,99,235,0.08)]"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <CountryFlag team={player.teamShortName} size="sm" />
                    <h3 className="truncate text-[15px] font-bold tracking-tight text-aqx-text">
                      {player.name}
                    </h3>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <Badge variant={roleVariant[player.role]}>{player.role}</Badge>
                    <span className="text-xs text-aqx-text-muted">{player.team}</span>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="text-xl font-bold leading-none tabular-nums text-aqx-accent-hover">
                    {insights.impact}
                  </div>
                  <div className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider text-aqx-text-muted">
                    Impact
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="mt-4 grid grid-cols-3 gap-2">
                <StatTile label="ICC Rank" value={`#${player.iccRanking}`} align="center" />
                {player.role === "Bowler" ? (
                  <>
                    <StatTile label="Wickets" value={player.t20iStats.wickets ?? "—"} align="center" />
                    <StatTile label="Econ" value={player.t20iStats.economy ?? "—"} align="center" />
                  </>
                ) : (
                  <>
                    <StatTile label="Runs" value={player.t20iStats.runs ?? "—"} align="center" />
                    <StatTile label="SR" value={player.t20iStats.strikeRate ?? "—"} align="center" />
                  </>
                )}
              </div>

              {/* Form + affordance */}
              <div className="mt-4 flex items-center justify-between border-t border-aqx-border pt-3">
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-aqx-text-muted">
                    Form
                  </span>
                  <div className="truncate text-[13px] tabular-nums text-aqx-text-secondary">
                    {player.recentForm}
                  </div>
                </div>
                <span className="flex shrink-0 items-center gap-0.5 text-xs font-medium text-aqx-accent-hover opacity-0 transition-opacity group-hover:opacity-100">
                  Intelligence
                  <ChevronRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-xl border border-aqx-border bg-aqx-surface p-12 text-center">
          <User className="mx-auto h-12 w-12 text-aqx-text-muted/30" />
          <p className="mt-4 text-aqx-text-muted">No players match your filters</p>
        </div>
      )}

      {totalPages > 1 && (
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      )}

      <PlayerIntelligenceModal player={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

export default function PlayersPage() {
  return (
    <Suspense>
      <PlayersContent />
    </Suspense>
  );
}
