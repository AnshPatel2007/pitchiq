"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";
import {
  LayoutDashboard,
  Calendar,
  Target,
  Users,
  User,
  Layers,
  MapPin,
  CloudSun,
  SlidersHorizontal,
  BarChart3,
  Settings,
} from "lucide-react";

const NAV_SECTIONS = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", href: "/", icon: LayoutDashboard },
      { label: "Matches", href: "/matches", icon: Calendar },
      { label: "Predictions", href: "/predictions", icon: Target },
    ],
  },
  {
    label: "Analytics",
    items: [
      { label: "Teams", href: "/teams", icon: Users },
      { label: "Players", href: "/players", icon: User },
    ],
  },
  {
    label: "Intelligence",
    items: [
      { label: "Pitch Reports", href: "/pitch", icon: Layers },
      { label: "Venues", href: "/venues", icon: MapPin },
      { label: "Weather", href: "/weather", icon: CloudSun },
    ],
  },
  {
    label: "Tools",
    items: [
      { label: "Simulator", href: "/simulator", icon: SlidersHorizontal },
      { label: "Model", href: "/model", icon: BarChart3 },
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-[248px] shrink-0 flex-col border-r border-aqx-border bg-aqx-sidebar">
      {/* Wordmark */}
      <div className="flex items-center gap-3 px-5 pb-2 pt-6">
        <Logo size={36} />
        <div>
          <div className="text-[15px] font-bold tracking-tight text-aqx-text">
            PitchIQ
          </div>
          <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-aqx-text-muted">
            Match Intelligence
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="mt-5 flex-1 overflow-y-auto px-3">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label} className="mb-5">
            <div className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-aqx-text-muted/60">
              {section.label}
            </div>
            {section.items.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "group mb-0.5 flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                    isActive
                      ? "bg-aqx-accent font-semibold text-white shadow-sm"
                      : "font-medium text-aqx-text-muted hover:bg-aqx-hover hover:text-aqx-text-secondary"
                  )}
                >
                  <item.icon
                    className={cn(
                      "h-4 w-4",
                      isActive
                        ? "text-white"
                        : "text-aqx-text-muted group-hover:text-aqx-text-secondary"
                    )}
                  />
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    </aside>
  );
}
