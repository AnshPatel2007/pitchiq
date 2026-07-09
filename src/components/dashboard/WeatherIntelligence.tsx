"use client";

import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { WeatherData } from "@/types";
import { getMatchLabel } from "@/data/matches";
import { useMatchData } from "@/components/data/MatchDataProvider";
import {
  Thermometer,
  Droplets,
  Wind,
  Cloud,
  CloudRain,
  CloudDrizzle,
} from "lucide-react";

const advantageColor: Record<string, string> = {
  High: "text-aqx-success",
  Medium: "text-aqx-warning",
  Low: "text-aqx-text-muted",
};

export function WeatherIntelligenceCard({ data }: { data: WeatherData }) {
  const { featured } = useMatchData();
  const items = [
    { icon: Thermometer, label: "Temperature", value: `${data.temperature}°C` },
    { icon: Droplets, label: "Humidity", value: `${data.humidity}%` },
    { icon: Wind, label: "Wind Speed", value: `${data.windSpeed} km/h` },
    { icon: Cloud, label: "Cloud Cover", value: `${data.cloudCover}%` },
    { icon: CloudRain, label: "Rain Chance", value: `${data.rainChance}%` },
    { icon: CloudDrizzle, label: "Dew Probability", value: `${data.dewProbability}%` },
  ];

  return (
    <Card
      title="Weather Intelligence"
      subtitle={`Match-day forecast — ${featured.venue}, ${featured.city}`}
      delay={0.4}
      contextBadge={
        <Badge variant="default" className="text-[10px]">
          {getMatchLabel(featured)}
        </Badge>
      }
    >
      <div className="space-y-2">
        {items.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-aqx-card">
                <Icon className="h-4 w-4 text-aqx-text-muted" />
              </span>
              <span className="text-sm text-aqx-text-secondary">{label}</span>
            </div>
            <span className="text-sm font-semibold tabular-nums text-aqx-text">
              {value}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-aqx-border pt-4">
        <div className="rounded-lg bg-aqx-bg/50 px-3 py-2">
          <div className="text-[11px] text-aqx-text-muted">Swing Advantage</div>
          <div
            className={`text-sm font-semibold ${
              advantageColor[data.swingAdvantage] ?? "text-aqx-text"
            }`}
          >
            {data.swingAdvantage}
          </div>
        </div>
        <div className="rounded-lg bg-aqx-bg/50 px-3 py-2">
          <div className="text-[11px] text-aqx-text-muted">Spin Advantage</div>
          <div
            className={`text-sm font-semibold ${
              advantageColor[data.spinAdvantage] ?? "text-aqx-text"
            }`}
          >
            {data.spinAdvantage}
          </div>
        </div>
      </div>
    </Card>
  );
}
