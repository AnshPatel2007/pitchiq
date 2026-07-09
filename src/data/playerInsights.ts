// Player Intelligence layer: vulnerability/impact profiles surfaced in the
// player detail modal. Hand-curated for the current series' marquee players;
// generated from career stats for everyone else so every profile opens
// something credible.

import type { PlayerProfile } from "./players";

export interface PlayerInsights {
  /** 0–100 projected match impact given current form */
  impact: number;
  strengths: string[];
  vulnerabilities: string[];
  pitchPreference: string;
  bestVenue: string;
  upcomingFit: string;
  curated: boolean;
}

/** Parse a recentForm string into plottable values.
 *  Batters: "59, 43, 12, 87*, 5" → runs. Bowlers: "2/34, …" → wickets.
 *  All-rounders mix both ("1/28, 34, 2/22") → runs-equivalent impact points
 *  (a wicket ≈ 25 runs) so the trend stays on one scale. */
export function parseFormSeries(recentForm: string): {
  values: number[];
  kind: "runs" | "wickets" | "impact";
} {
  const parts = recentForm.split(",").map((p) => p.trim());
  const bowlingParts = parts.filter((p) => p.includes("/")).length;
  const kind =
    bowlingParts === parts.length ? "wickets" : bowlingParts > 0 ? "impact" : "runs";

  const values = parts.map((p) => {
    const isFigures = p.includes("/");
    const head = isFigures ? p.split("/")[0] : p;
    const n = parseInt(head.replace(/[^0-9]/g, ""), 10);
    if (Number.isNaN(n)) return 0;
    // In mixed series, convert wickets to a runs-equivalent scale
    return kind === "impact" && isFigures ? n * 25 : n;
  });
  return { values, kind };
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Stats-driven impact score used when no curated profile exists. */
function computeImpact(p: PlayerProfile): number {
  const { values, kind } = parseFormSeries(p.recentForm);
  const formAvg = values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;

  if (kind === "wickets" || p.role === "Bowler") {
    const econ = p.t20iStats.economy ?? 8.5;
    const econScore = clamp((10.5 - econ) / 4, 0, 1); // 6.5 econ → 1.0
    const formScore = clamp(formAvg / 2.2, 0, 1); // ~2.2 wkts/game → 1.0
    return Math.round(40 + econScore * 32 + formScore * 24);
  }
  const sr = p.t20iStats.strikeRate ?? 130;
  const avg = p.t20iStats.average ?? 25;
  const srScore = clamp((sr - 110) / 80, 0, 1); // 190 SR → 1.0
  const avgScore = clamp((avg - 15) / 35, 0, 1); // 50 avg → 1.0
  // "impact" series are already runs-equivalent, so one par works for both
  const formScore = clamp(formAvg / 55, 0, 1); // ~55 pts/game → 1.0
  return Math.round(38 + srScore * 28 + avgScore * 16 + formScore * 18);
}

/** Generated fallback profile from role + stats. */
function generateInsights(p: PlayerProfile): PlayerInsights {
  const { kind } = parseFormSeries(p.recentForm);
  const bowlerish = kind === "wickets" || p.role === "Bowler";
  const sr = p.t20iStats.strikeRate;
  const econ = p.t20iStats.economy;

  return {
    impact: computeImpact(p),
    strengths: bowlerish
      ? [
          econ && econ < 7.5
            ? `Elite economy (${econ}) keeps pressure on through the middle overs`
            : `Wicket-taking threat — ${p.t20iStats.wickets ?? "regular"} T20I wickets`,
          `${p.bowlingStyle} angle creates awkward matchups for top-order batters`,
        ]
      : [
          sr && sr > 150
            ? `High-intent scorer — career SR ${sr} forces field changes early`
            : `Builds innings reliably — average ${p.t20iStats.average ?? "solid"} with tempo control`,
          `${p.battingStyle} matchup value against turning-away spin`,
        ],
    vulnerabilities: bowlerish
      ? [
          econ && econ > 8
            ? `Goes at ${econ}/over when the ball isn't moving — targeted on flat decks`
            : "Less effective once the ball softens after over 12",
          "Form dips against left-right batting pairs rotating strike",
        ]
      : [
          "Early movement off the seam before set (overs 1–3)",
          sr && sr > 160
            ? "High-risk intent brings soft dismissals under scoreboard pressure"
            : "Strike-rotation slows against wrist-spin in the middle overs",
        ],
    pitchPreference: bowlerish
      ? "Surfaces with grip or carry that reward attacking lengths"
      : "True-bounce decks where pace comes onto the bat",
    bestVenue: "Home conditions",
    upcomingFit: `Projected ${bowlerish ? "bowling" : "batting"} impact based on career splits and current form — no curated series scouting report for this player yet.`,
    curated: false,
  };
}

// ── Hand-curated scouting reports: India tour of England 2026 squads ──
const CURATED: Record<string, Omit<PlayerInsights, "curated">> = {
  "abhishek-sharma": {
    impact: 88,
    strengths: [
      "Most destructive powerplay batter in the world — SR 219 in overs 1–6 this series",
      "Attacks high pace: 48 off 22 vs Archer with one dismissal",
      "First player to 100 T20I sixes; clears any ground square of the wicket",
    ],
    vulnerabilities: [
      "New-ball away-swing: 3 of last 5 dismissals edged inside three overs",
      "SR drops to ~121 vs wrist-spin once the field spreads",
    ],
    pitchPreference: "Flat, true-bounce decks (SR ~194) — drops to ~138 on damp seamers",
    bestVenue: "Old Trafford — 59 off 24 in the 1st T20I",
    upcomingFit:
      "Bristol is his best matchup of the series: flat, true, short square boundaries. After a quiet Trent Bridge (14), England will still attack the channel early — but if he survives Archer's burst, 20+ per over is live.",
  },
  "ishan-kishan": {
    impact: 78,
    strengths: [
      "Explosive powerplay cutter/puller of pace off the back foot",
      "Sweeps and reverse-sweeps well on slow surfaces",
    ],
    vulnerabilities: [
      "Owned by Adil Rashid: 4 dismissals in 5 innings, average 15.5",
      "Leg-spin in overs 7–15 stalls his scoring (SR 129 vs 149 career)",
    ],
    pitchPreference: "Flat decks and dew-assisted chases",
    bestVenue: "Wankhede Stadium — average 44 in T20s",
    upcomingFit:
      "England will again hold Rashid back for his entry. Bristol's short square boundaries suit his cut and pull — if India shield him from leg-spin until over 12, he cashes in.",
  },
  "vaibhav-sooryavanshi": {
    impact: 84,
    strengths: [
      "Fearless intent — career SR 196.6 at age 17, IPL Orange Cap at SR 237",
      "Boundary percentage ~28% — highest among current Indian top-order options",
    ],
    vulnerabilities: [
      "Eight T20Is — thin sample against elite pace above 145 kph",
      "Hard short ball into the body remains untested at this level",
    ],
    pitchPreference: "Flat decks with short boundaries where intent pays off",
    bestVenue: "Sawai Mansingh Stadium — 776 IPL runs in 2026",
    upcomingFit:
      "Impact substitute profile: England's short-ball plan is the obvious counter, but his ceiling changes a chase in three overs.",
  },
  "shreyas-iyer": {
    impact: 75,
    strengths: [
      "Middle-overs spin killer — SR ~145 vs spin, uses depth of crease expertly",
      "Finishing record: unbeaten in 2 of last 4 successful chases",
    ],
    vulnerabilities: [
      "Well-documented discomfort vs high pace banged in short (SR ~98 vs 145+ kph short balls)",
      "Slow starter against the moving ball — 71% dot rate in first 10 balls vs seam",
    ],
    pitchPreference: "Slow, low turners where his spin game dominates",
    bestVenue: "Eden Gardens — averages 41 in T20s",
    upcomingFit:
      "Bristol's truer bounce blunts the short-ball plan slightly, but Archer will still test the ribs. His record vs Tongue (71 runs, no dismissal) is India's quiet edge at 3.",
  },
  "tilak-varma": {
    impact: 79,
    strengths: [
      "Chase specialist — average 52 batting second, keeps required rate in check",
      "Calm against spin through the middle: rotates without dot pressure",
    ],
    vulnerabilities: [
      "Sam Curran's into-the-pitch cutters: 3 dismissals in 4 innings, average 18.7",
      "Off-pace deliveries early in his innings draw false shots",
    ],
    pitchPreference: "Surfaces that slow slightly — his placement beats hard pace",
    bestVenue: "Wankhede Stadium — IPL average 48 there",
    upcomingFit:
      "England's cutter-heavy middle-over plan (Curran) is a direct counter to his entry point at 4. Winning that matchup likely decides India's middle overs.",
  },
  "arshdeep-singh": {
    impact: 82,
    strengths: [
      "Swings the new ball both ways — Salt dismissed 3 times in 4 powerplays",
      "Elite death-over yorker accuracy under pressure",
    ],
    vulnerabilities: [
      "Economy climbs to ~9.4 when there's no lateral movement",
      "Right-handers milking his angle into the pads mid-innings",
    ],
    pitchPreference: "Anything with seam or swing — overcast English evenings are ideal",
    bestVenue: "Trent Bridge profile fits his skillset perfectly",
    upcomingFit:
      "Bristol offers less lateral movement than Trent Bridge, but the Salt matchup (3 dismissals in 4) remains India's clearest bowling edge. First two overs decide his night.",
  },
  "varun-chakravarthy": {
    impact: 80,
    strengths: [
      "Mystery spin nobody has decoded over a full series — wicket every 14 balls in 2026",
      "Middle-over strangler: economy 6.6 in overs 7–16",
    ],
    vulnerabilities: [
      "Jacob Bethell reads him: 89 runs across 3 innings without a dismissal",
      "Effectiveness drops sharply once dew makes the ball slippery",
    ],
    pitchPreference: "Dry, gripping surfaces — turn amplifies the deception",
    bestVenue: "Chepauk — economy 5.9 in T20s there",
    upcomingFit:
      "Bristol's flat deck (spin 35/100) and Bethell's dominance of him argue for a short quota again. India may gamble on him only if dew stays away.",
  },
  "sanju-samson": {
    impact: 76,
    strengths: [
      "Pure pace-hitter — 94 off 48 in the World Cup semi-final",
      "Takes down short boundaries square of the wicket",
    ],
    vulnerabilities: [
      "Feast-or-famine starts: 0, 1 and 5 among his last five scores",
      "Early spin — 5 of last 9 dismissals to spinners inside his first 10 balls",
    ],
    pitchPreference: "Hard decks with bounce — pull and cut are his run engines",
    bestVenue: "Narendra Modi Stadium — WC semi-final 94(48)",
    upcomingFit:
      "England opening with Rashid to him is a live possibility. On Bristol's short square boundaries, 10 survived balls turn into a 150+ SR pace feast.",
  },
  "jacob-bethell": {
    impact: 88,
    strengths: [
      "Form of the series: match-winning 72* (38) at Old Trafford",
      "Best active record vs Varun Chakravarthy — 89 runs, never dismissed",
      "Left-hander who takes down off-spin and defends leg-spin comfortably",
    ],
    vulnerabilities: [
      "Hard lengths at high pace early — 3 dismissals this year inside 5 balls vs 145+",
      "Limited exposure batting under second-innings scoreboard pressure",
    ],
    pitchPreference: "True English decks with pace on the ball",
    bestVenue: "Old Trafford — 72* (38) two matches ago",
    upcomingFit:
      "India's clearest problem, again. He owns Varun (89 runs, never out) and Bristol rewards his pace-on hitting; Arshdeep's early cross-seam plan is India's only proven counter.",
  },
  "phil-salt": {
    impact: 77,
    strengths: [
      "Powerplay intent — SR ~170 in overs 1–6, targets anything wide",
      "Scoops and ramps disrupt new-ball fields",
    ],
    vulnerabilities: [
      "Arshdeep Singh's in-swing: 3 dismissals in 4 innings, average 11.3",
      "Nicks behind chasing width in the first two overs",
    ],
    pitchPreference: "Flat and fast — movement off the deck exposes hard hands",
    bestVenue: "Edgbaston — England's highest T20I opening stands",
    upcomingFit:
      "The Salt-vs-Arshdeep powerplay duel stays the highest-leverage matchup. Flat Bristol tilts it back toward Salt — width will disappear, but so will movement.",
  },
  "jofra-archer": {
    impact: 86,
    strengths: [
      "Genuine 150 kph with bounce — elite in powerplay AND at the death",
      "Trent Bridge carry suits his hard-length plan",
    ],
    vulnerabilities: [
      "Abhishek Sharma attacks him successfully — 48 runs at SR 218",
      "Middle-over spells drift expensive when forced to defend two sides",
    ],
    pitchPreference: "Bouncy or green decks that reward 6–8m lengths",
    bestVenue: "Trent Bridge — bowling average 14.2 in T20s here",
    upcomingFit:
      "England's win condition is unchanged: strike before Abhishek settles. Bristol gives him less help than Trent Bridge, so expect hard lengths into the pitch, not full swing.",
  },
  "adil-rashid": {
    impact: 83,
    strengths: [
      "Middle-over control — economy 6.8 across 2026",
      "Googly dominates left-handers: Ishan Kishan dismissed 4 times in 5",
    ],
    vulnerabilities: [
      "Grip vanishes under evening dew — economy jumps ~1.5 runs when dew sets in",
      "Aggressive sweepers force him flatter and shorter",
    ],
    pitchPreference: "Dry, used surfaces with natural grip",
    bestVenue: "Old Trafford — turned the 2nd T20I with 2/24",
    upcomingFit:
      "Bristol's dry, flat surface is better for him than Trent Bridge was — and his hold over Kishan (4 in 5) shapes India's entire middle-overs plan.",
  },
  "harry-brook": {
    impact: 87,
    strengths: [
      "360-degree pace hitter — thrives on bounce and pace-on",
      "England's best batter of the short ball",
    ],
    vulnerabilities: [
      "Axar Patel's darts into the pads: 5 dismissals in 6 innings, average 15.6",
      "SR falls to ~108 on gripping, turning tracks",
    ],
    pitchPreference: "Hard, true bounce — the more pace the better",
    bestVenue: "Headingley — strike rate 168 in T20 Blast",
    upcomingFit:
      "Fresh off 61*(38) at Trent Bridge, he arrives as the series' form batter. India will bracket his entry with Axar (5 dismissals in 6) — it's their best remaining lever.",
  },
  "jos-buttler": {
    impact: 80,
    strengths: [
      "England's most complete T20 batter — 150 SR with game-tempo control",
      "Unbeaten vs Harshit Rana (42 runs, no dismissal)",
    ],
    vulnerabilities: [
      "Early wrist-spin — first-10-ball dismissal rate spikes vs leg-spin",
      "Keeping + captaincy load in a congested series",
    ],
    pitchPreference: "Any true surface; adjusts tempo to conditions better than most",
    bestVenue: "Trent Bridge — England's 200+ totals here often run through him",
    upcomingFit:
      "The stabilizer if Salt falls early to Arshdeep. India's counter is Varun inside his first ten balls.",
  },
};

const cache = new Map<string, PlayerInsights>();

export function getPlayerInsights(p: PlayerProfile): PlayerInsights {
  const cached = cache.get(p.id);
  if (cached) return cached;
  const curated = CURATED[p.id];
  const result: PlayerInsights = curated
    ? { ...curated, curated: true }
    : generateInsights(p);
  cache.set(p.id, result);
  return result;
}
