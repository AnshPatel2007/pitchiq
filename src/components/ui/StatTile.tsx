import { cn } from "@/lib/utils";

interface StatTileProps {
  label: string;
  value: React.ReactNode;
  sub?: string;
  align?: "left" | "center";
  className?: string;
}

// The one way we render a small labeled figure — keeps every stat grid identical.
export function StatTile({ label, value, sub, align = "left", className }: StatTileProps) {
  return (
    <div
      className={cn(
        "rounded-lg bg-aqx-bg/50 px-3 py-2",
        align === "center" && "text-center",
        className
      )}
    >
      <div className="text-[11px] text-aqx-text-muted">{label}</div>
      <div className="text-sm font-semibold tabular-nums text-aqx-text">{value}</div>
      {sub && <div className="text-[11px] text-aqx-text-muted/80">{sub}</div>}
    </div>
  );
}
