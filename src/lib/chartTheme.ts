// Chart tokens resolve through CSS variables so every chart follows
// the active theme. Values are CVD/contrast-validated per surface
// (see globals.css for the hex steps behind each var).

export const CHART_COLORS = {
  blue: "var(--aqx-chart-blue)",
  green: "var(--aqx-chart-green)",
  orange: "var(--aqx-chart-orange)",
  purple: "var(--aqx-chart-purple)",
};

// One color per team, everywhere — identity never changes hue between cards.
export const TEAM_COLORS = {
  IND: "var(--aqx-team-ind)",
  ENG: "var(--aqx-team-eng)",
};

export const CHART_PALETTE = [
  CHART_COLORS.blue,
  CHART_COLORS.orange,
  CHART_COLORS.green,
  CHART_COLORS.purple,
];

export const GRID_STYLE = {
  stroke: "var(--aqx-border)",
  strokeDasharray: "3 3",
};

export const AXIS_STYLE = {
  tick: { fill: "var(--aqx-text-muted)", fontSize: 11 },
  axisLine: { stroke: "var(--aqx-border)" },
  tickLine: false as const,
};

export const TOOLTIP_STYLE = {
  contentStyle: {
    background: "var(--aqx-surface)",
    border: "1px solid var(--aqx-border)",
    borderRadius: 10,
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.25)",
    color: "var(--aqx-text)",
    fontSize: 13,
  },
  itemStyle: { color: "var(--aqx-text-secondary)" },
  labelStyle: { color: "var(--aqx-text)", fontWeight: 600 },
  cursor: { stroke: "var(--aqx-text-muted)", strokeDasharray: "3 3" },
};
