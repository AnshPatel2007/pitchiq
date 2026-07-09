"use client";

import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useSettings, type NotificationSettings } from "@/lib/SettingsContext";
import { useMatchData } from "@/components/data/MatchDataProvider";
import { useLive } from "@/components/live/LiveMatchProvider";
import { Activity, Database, Globe, Radio } from "lucide-react";

function SettingRow({
  label,
  description,
  children,
}: {
  label: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-aqx-border/50 py-4 last:border-0">
      <div>
        <div className="text-sm font-medium text-aqx-text">{label}</div>
        <div className="mt-0.5 text-xs text-aqx-text-muted">{description}</div>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="relative inline-flex cursor-pointer items-center">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
        suppressHydrationWarning
      />
      <div className="h-6 w-11 rounded-full bg-aqx-border transition-colors after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-all after:content-[''] peer-checked:bg-aqx-accent peer-checked:after:translate-x-full" />
    </label>
  );
}

const NOTIFICATION_ROWS: {
  key: keyof NotificationSettings;
  label: string;
  description: string;
}[] = [
  {
    key: "predictions",
    label: "Match Predictions",
    description: "Get notified when new predictions are ready",
  },
  {
    key: "liveScores",
    label: "Live Score Updates",
    description: "Real-time score notifications",
  },
  {
    key: "modelUpdates",
    label: "Model Updates",
    description: "Notifications when the model is retrained",
  },
  {
    key: "weatherAlerts",
    label: "Weather Alerts",
    description: "Alert when weather may impact a match",
  },
];

export default function SettingsPage() {
  const {
    timezone,
    autoRetrain,
    notifications,
    updateSetting,
    updateNotification,
  } = useSettings();
  const { apiSync } = useMatchData();
  const { realFeed, realSyncedAt } = useLive();

  const liveScoresStatus =
    realFeed === "connected"
      ? {
          label: `Connected${realSyncedAt ? ` · synced ${new Date(realSyncedAt).toLocaleTimeString()}` : ""}`,
          className: "text-aqx-success",
          dot: "bg-aqx-success",
        }
      : realFeed === "error"
        ? { label: "Error — retrying", className: "text-aqx-danger", dot: "bg-aqx-danger" }
        : realFeed === "unconfigured"
          ? {
              label: "Not configured (add CRICKET_API_KEY)",
              className: "text-aqx-text-muted",
              dot: "bg-aqx-text-muted",
            }
          : {
              label: "Standby — polls around match windows",
              className: "text-aqx-text-muted",
              dot: "bg-aqx-text-muted",
            };

  const apiStatus =
    apiSync.status === "connected"
      ? {
          label: `Connected · ${apiSync.added} fixtures synced`,
          className: "text-aqx-success",
          dot: "bg-aqx-success",
        }
      : apiSync.status === "error"
        ? { label: "Error — retrying", className: "text-aqx-danger", dot: "bg-aqx-danger" }
        : {
            label: "Not configured (add CRICKET_API_KEY)",
            className: "text-aqx-text-muted",
            dot: "bg-aqx-text-muted",
          };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Configure your PitchIQ dashboard"
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card title="General" delay={0.1}>
          <div>
            <SettingRow
              label="Format Coverage"
              description="PitchIQ models T20 internationals exclusively"
            >
              <Badge variant="blue">T20I</Badge>
            </SettingRow>
            <SettingRow label="Timezone" description="Display times in your local timezone">
              <select
                value={timezone}
                onChange={(e) => updateSetting("timezone", e.target.value)}
                className="rounded-lg border border-aqx-border bg-aqx-bg px-3 py-1.5 text-sm text-aqx-text focus:border-aqx-accent focus:outline-none"
                suppressHydrationWarning
              >
                <option>IST (UTC+5:30)</option>
                <option>BST (UTC+1)</option>
                <option>AEST (UTC+10)</option>
                <option>UTC</option>
              </select>
            </SettingRow>
          </div>
        </Card>

        <Card title="Notifications" delay={0.15}>
          <div>
            {NOTIFICATION_ROWS.map((row) => (
              <SettingRow key={row.key} label={row.label} description={row.description}>
                <Toggle
                  checked={notifications[row.key]}
                  onChange={(v) => updateNotification(row.key, v)}
                />
              </SettingRow>
            ))}
          </div>
        </Card>

        <Card
          title="Data Sources"
          subtitle="Honest status — no fake connections"
          delay={0.2}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-lg border border-aqx-border bg-aqx-bg/50 p-3">
              <div className="flex items-center gap-3">
                <Radio className="h-4 w-4 text-aqx-text-muted" />
                <div>
                  <span className="text-sm font-medium text-aqx-text">
                    CricketData.org Live API
                  </span>
                  <div className="text-[11px] text-aqx-text-muted">
                    Auto-syncs upcoming T20Is every 15 min
                    {apiSync.syncedAt &&
                      ` · last sync ${new Date(apiSync.syncedAt).toLocaleTimeString()}`}
                  </div>
                </div>
              </div>
              <span className={`flex items-center gap-1.5 text-xs font-medium ${apiStatus.className}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${apiStatus.dot}`} />
                {apiStatus.label}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-aqx-border bg-aqx-bg/50 p-3">
              <div className="flex items-center gap-3">
                <Activity className="h-4 w-4 text-aqx-text-muted" />
                <div>
                  <span className="text-sm font-medium text-aqx-text">
                    Real live scores (cricScore)
                  </span>
                  <div className="text-[11px] text-aqx-text-muted">
                    Actual score, toss & result during live T20Is — win probability stays
                    in-house
                  </div>
                </div>
              </div>
              <span
                className={`flex items-center gap-1.5 text-xs font-medium ${liveScoresStatus.className}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${liveScoresStatus.dot}`} />
                {liveScoresStatus.label}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-aqx-border bg-aqx-bg/50 p-3">
              <div className="flex items-center gap-3">
                <Database className="h-4 w-4 text-aqx-text-muted" />
                <div>
                  <span className="text-sm font-medium text-aqx-text">
                    Bundled July 2026 dataset
                  </span>
                  <div className="text-[11px] text-aqx-text-muted">
                    Verified real fixtures, squads, venues & rankings
                  </div>
                </div>
              </div>
              <span className="flex items-center gap-1.5 text-xs font-medium text-aqx-success">
                <span className="h-1.5 w-1.5 rounded-full bg-aqx-success" />
                Active
              </span>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-aqx-border bg-aqx-bg/50 p-3">
              <div className="flex items-center gap-3">
                <Globe className="h-4 w-4 text-aqx-text-muted" />
                <div>
                  <span className="text-sm font-medium text-aqx-text">
                    Simulated live feed
                  </span>
                  <div className="text-[11px] text-aqx-text-muted">
                    Fallback when the real feed can&apos;t cover a match — clearly labeled,
                    real results always take priority
                  </div>
                </div>
              </div>
              <span className="flex items-center gap-1.5 text-xs font-medium text-aqx-success">
                <span className="h-1.5 w-1.5 rounded-full bg-aqx-success" />
                Armed
              </span>
            </div>
          </div>
        </Card>

        <Card title="Model" delay={0.25}>
          <div>
            <SettingRow label="Ensemble Version" description="Current model version in use">
              <Badge variant="blue">v3.2</Badge>
            </SettingRow>
            <SettingRow label="Auto-Retrain" description="Retrain model after every series">
              <Toggle
                checked={autoRetrain}
                onChange={(v) => updateSetting("autoRetrain", v)}
              />
            </SettingRow>
            <SettingRow label="Training Data" description="Total matches in training dataset">
              <span className="text-sm font-medium tabular-nums text-aqx-text">
                2,847 T20Is
              </span>
            </SettingRow>
          </div>
        </Card>
      </div>
    </div>
  );
}
