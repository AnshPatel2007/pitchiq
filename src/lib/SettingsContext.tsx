"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";

export interface NotificationSettings {
  predictions: boolean;
  liveScores: boolean;
  modelUpdates: boolean;
  weatherAlerts: boolean;
}

interface AppSettings {
  animationsEnabled: boolean;
  timezone: string;
  autoRetrain: boolean;
  notifications: NotificationSettings;
}

const DEFAULT_SETTINGS: AppSettings = {
  animationsEnabled: true,
  timezone: "IST (UTC+5:30)",
  autoRetrain: true,
  notifications: {
    predictions: true,
    liveScores: false,
    modelUpdates: true,
    weatherAlerts: true,
  },
};

interface SettingsContextValue extends AppSettings {
  updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  updateNotification: (key: keyof NotificationSettings, value: boolean) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [mounted, setMounted] = useState(false);

  // Load settings from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("aqx-settings");
      if (stored) {
        // `theme` may linger from before the app went light-only — drop it
        const { theme: _legacyTheme, ...parsed } = JSON.parse(stored);
        setSettings({
          ...DEFAULT_SETTINGS,
          ...parsed,
          notifications: {
            ...DEFAULT_SETTINGS.notifications,
            ...(parsed.notifications ?? {}),
          },
        });
      }
    } catch {}
    setMounted(true);
  }, []);

  // Persist settings
  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem("aqx-settings", JSON.stringify(settings));
  }, [settings, mounted]);

  const updateSetting = useCallback(<K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  const updateNotification = useCallback(
    (key: keyof NotificationSettings, value: boolean) => {
      setSettings((prev) => ({
        ...prev,
        notifications: { ...prev.notifications, [key]: value },
      }));
    },
    []
  );

  return (
    <SettingsContext.Provider value={{ ...settings, updateSetting, updateNotification }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}
