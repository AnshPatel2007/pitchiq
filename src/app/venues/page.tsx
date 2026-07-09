"use client";

import { PageHeader } from "@/components/layout/PageHeader";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { MeterRow } from "@/components/ui/MeterRow";
import { StatTile } from "@/components/ui/StatTile";
import { Select } from "@/components/ui/Select";
import { venueProfiles } from "@/data/venues";
import { MapPin, BarChart3, Target, Zap, Search } from "lucide-react";

const allCountries = ["All", ...Array.from(new Set(venueProfiles.map((v) => v.country)))];

export default function VenuesPage() {
  const [countryFilter, setCountryFilter] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = venueProfiles.filter((v) => {
    if (countryFilter !== "All" && v.country !== countryFilter) return false;
    if (search && !v.name.toLowerCase().includes(search.toLowerCase()) && !v.city.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Venue Analytics"
        description={`T20I ground records and statistics (${venueProfiles.length} venues worldwide)`}
      />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-aqx-text-muted" />
          <input
            type="text"
            placeholder="Search venues..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-lg border border-aqx-border bg-aqx-surface py-2 pl-9 pr-4 text-sm text-aqx-text placeholder:text-aqx-text-muted/50 focus:border-aqx-accent focus:outline-none"
            suppressHydrationWarning
          />
        </div>
        <Select
          value={countryFilter}
          onChange={setCountryFilter}
          options={allCountries.map((c) => ({
            value: c,
            label: c === "All" ? "All Countries" : c,
          }))}
          className="w-44"
        />
        <span className="text-sm text-aqx-text-muted">
          {filtered.length} venue{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {filtered.map((venue, i) => (
          <Card key={venue.id} delay={0.05 * i}>
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-aqx-text">{venue.name}</h3>
                  <div className="mt-1 flex items-center gap-2 text-sm text-aqx-text-muted">
                    <CountryFlag team={venue.countryCode} size="xs" />
                    <MapPin className="h-3.5 w-3.5" />
                    {venue.city}, {venue.country}
                  </div>
                </div>
                <div className="rounded-lg bg-aqx-accent/10 px-3 py-1 text-center">
                  <div className="text-lg font-bold text-aqx-accent">{venue.t20iMatches}</div>
                  <div className="text-[10px] text-aqx-text-muted">T20Is</div>
                </div>
              </div>

              {/* Key Numbers */}
              <div className="grid grid-cols-3 gap-2">
                <StatTile label="Avg 1st Inn" value={venue.avgFirstInningsScore} align="center" />
                <StatTile label="Capacity" value={`${(venue.capacity / 1000).toFixed(0)}K`} align="center" />
                <StatTile label="Avg RR" value={venue.avgRunRate} align="center" />
              </div>

              {/* Bat vs Bowl */}
              <div>
                <MeterRow label="Bat First Win" value={venue.batFirstWinPct} color="var(--aqx-chart-blue)" className="mb-2.5" />
                <MeterRow label="Chase Win" value={venue.chasePct} color="var(--aqx-chart-green)" className="mb-2.5" />
                <MeterRow label="Pace Wickets" value={venue.pacePct} color="var(--aqx-chart-orange)" className="mb-2.5" />
                <MeterRow label="Spin Wickets" value={venue.spinPct} color="var(--aqx-chart-purple)" className="mb-0" />
              </div>

              {/* Records */}
              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-2">
                  <Zap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-aqx-warning" />
                  <div>
                    <span className="text-aqx-text-muted">Highest Total: </span>
                    <span className="text-aqx-text">{venue.highestTotal}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-aqx-success" />
                  <div>
                    <span className="text-aqx-text-muted">Highest Chase: </span>
                    <span className="text-aqx-text">{venue.highestChase}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <BarChart3 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-aqx-accent" />
                  <div>
                    <span className="text-aqx-text-muted">Best Bowling: </span>
                    <span className="text-aqx-text">{venue.bestBowlingFigures}</span>
                  </div>
                </div>
              </div>

              {/* Notable Record */}
              <div className="rounded-lg border border-aqx-accent/20 bg-aqx-accent/5 p-3 text-xs text-aqx-text-secondary">
                {venue.notableRecord}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-xl border border-aqx-border bg-aqx-surface p-12 text-center">
          <MapPin className="mx-auto h-12 w-12 text-aqx-text-muted/30" />
          <p className="mt-4 text-aqx-text-muted">No venues match your search</p>
        </div>
      )}
    </div>
  );
}
