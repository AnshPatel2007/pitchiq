"use client";

// Maps cricket team short codes to ISO 3166-1 alpha-2 codes for flagcdn.com
const FLAG_MAP: Record<string, string> = {
  IND: "in",
  ENG: "gb-eng", // custom SVG
  AUS: "au",
  SA: "za",
  NZ: "nz",
  WI: "wi", // custom SVG
  PAK: "pk",
  SL: "lk",
  BAN: "bd",
  AFG: "af",
  IRE: "ie",
  ZIM: "zw",
  SCO: "gb-sct", // custom SVG
  NAM: "na",
  NEP: "np",
  OMA: "om",
  UAE: "ae",
  USA: "us",
  CAN: "ca",
  NED: "nl",
};

// Teams that use local SVGs (not ISO countries)
const LOCAL_FLAGS = new Set(["gb-eng", "wi", "gb-sct"]);

const SIZES = {
  xs: { width: 20, height: 15 },
  sm: { width: 24, height: 18 },
  md: { width: 32, height: 24 },
  lg: { width: 48, height: 36 },
  xl: { width: 64, height: 48 },
};

interface CountryFlagProps {
  team: string; // team short code like "IND", "ENG"
  size?: keyof typeof SIZES;
  className?: string;
}

export function CountryFlag({ team, size = "md", className = "" }: CountryFlagProps) {
  const code = FLAG_MAP[team.toUpperCase()];
  const { width, height } = SIZES[size];

  if (!code) {
    // Fallback: colored circle with team initials
    return (
      <span
        className={`inline-flex items-center justify-center rounded bg-aqx-accent/20 text-[10px] font-bold text-aqx-accent ${className}`}
        style={{ width, height }}
      >
        {team.slice(0, 3)}
      </span>
    );
  }

  const src = LOCAL_FLAGS.has(code)
    ? `/flags/${code}.svg`
    : `https://flagcdn.com/${code}.svg`;

  return (
    <img
      src={src}
      alt={`${team} flag`}
      width={width}
      height={height}
      className={`inline-block rounded-sm object-cover ring-1 ring-aqx-border ${className}`}
      style={{ width, height }}
      loading="lazy"
    />
  );
}
