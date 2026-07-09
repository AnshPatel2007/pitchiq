// PitchIQ tracks international T20Is only. CricAPI feeds also carry domestic
// tournaments (Syed Mushtaq Ali, Vitality Blast, …) and "Tbc vs Tbc"
// placeholders — all typed "t20". These allowlists gate everything we ingest
// so junk never lands in the schedule or the live center.

export const INTL_TEAM_NAMES = new Set(
  [
    "India", "England", "Australia", "South Africa", "New Zealand",
    "West Indies", "Pakistan", "Sri Lanka", "Bangladesh", "Afghanistan",
    "Ireland", "Zimbabwe", "Scotland", "Netherlands", "Namibia",
    "United Arab Emirates", "United States", "United States of America",
    "USA", "Nepal", "Oman", "Canada",
  ].map((n) => n.toLowerCase())
);

export const INTL_TEAM_SHORTS = new Set([
  "IND", "ENG", "AUS", "SA", "RSA", "NZ", "WI", "PAK", "SL", "BAN", "BD",
  "AFG", "IRE", "ZIM", "SCO", "NED", "NAM", "UAE", "USA", "NEP", "OMA",
  "OMN", "CAN",
]);

export function isInternationalTeam(name: string, short?: string): boolean {
  return (
    INTL_TEAM_NAMES.has(name.trim().toLowerCase()) ||
    (!!short && INTL_TEAM_SHORTS.has(short.toUpperCase()))
  );
}
