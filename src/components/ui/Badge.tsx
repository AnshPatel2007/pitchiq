import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "danger" | "blue" | "info";
  className?: string;
}

const variants = {
  default: "bg-aqx-card text-aqx-text-secondary ring-aqx-border",
  success: "bg-aqx-success/10 text-aqx-success ring-aqx-success/25",
  warning: "bg-aqx-warning/10 text-aqx-warning ring-aqx-warning/25",
  danger: "bg-aqx-danger/10 text-aqx-danger ring-aqx-danger/25",
  blue: "bg-aqx-accent/10 text-aqx-accent-hover ring-aqx-accent/30",
  info: "bg-aqx-chart-blue/10 text-aqx-chart-blue ring-aqx-chart-blue/25",
};

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium tabular-nums ring-1 ring-inset",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
