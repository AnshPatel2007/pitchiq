# PitchIQ — Cricket Match Intelligence

**AQX Sports Analytics Data Bowl 2.0 submission · Made by Ansh Patel**

PitchIQ is a T20I match-intelligence platform for coaches, analysts and broadcasters.
It publishes a win prediction for every upcoming T20 international, explains *why* it
leans the way it does, plays out live matches ball-by-ball with an in-play probability,
and grades its own accuracy over time. Every number on screen is derived live from the
data — nothing is a hardcoded mock.

The product deliberately weights **recent form over ICC ranking**: India can sit #1 on
rating and still be the underdog after losing four T20Is on the trot. That is the core
thesis, and it runs through every prediction.

---

## What's inside

Eleven tabs, all fully working:

| Tab | What it does |
|---|---|
| **Dashboard** | The featured next match: three-way win/no-result/win split, the drivers behind it, live match center, KPI strip, key factors, momentum, and player match-ups. |
| **Matches** | T20I schedule across current series — live, awaiting-result, upcoming and completed, each with the model's call. Series filter; auto-moves finished games to Results. |
| **Predictions** | Form-first prediction for every upcoming T20I with a three-way probability bar, plus the AI-confidence and model-explanation panels. |
| **Teams** | ICC T20I top-20 ranking table and full profiles for **all 20 sides** (captain, coach, key players, ODI/T20I ranks, 2026 record), filterable by region. |
| **Players** | Searchable player cards with form and vulnerability analysis; click any player for a full scouting view. |
| **Pitch Reports** | Venue-by-venue surface reports (pace / bounce / spin / batting, toss recommendation), scoped to a series, T20I venues only. |
| **Venues** | Global T20I ground records — averages, bat-first vs chase win %, notable records — searchable by name and country. |
| **Weather** | Match-day forecasts and abandonment risk per venue; rain feeds the model's no-result probability directly. |
| **Simulator** | What-if engine: the pitch is locked to the selected ground's report, and you adjust weather and toss to stress-test the prediction. |
| **Model** | Ensemble architecture, rolling accuracy, and a prediction history that owns its misses — auto-updates as matches finish. |
| **Settings** | Format coverage (T20I), timezone, notification preferences, and honest live-data-source status. |

---

## How the predictions work

All of this logic runs in the browser from the bundled data — open any tab and it is live.

- **Form-first pre-match engine** (`src/lib/scenarioEngine.ts`)
  Win probability is built from three signals: recent **team form** (dominant, ×7),
  key-**player form** (×4.5), and the ICC **rating** gap (minor, ×0.25, capped at ±6
  because ranking lags reality). The result is clamped to a sane 20–80% band. The
  Dashboard/Predictions hero shows these exact drivers.

- **Rain as a first-class input** (`src/data/matches.ts`)
  Each venue forecast carries a rain probability, converted into a **no-result share**
  (`abandoned = max(2, round(rainChance × 0.55))`). Win probabilities are then
  conditioned on a completed match, so every prediction is a three-way split:
  team 1 % · no-result % · team 2 %.

- **PitchIQ In-Play v1** (`src/lib/liveMatch.ts`)
  During a real match window a deterministic feed plays the game at genuine T20 pace
  (~40s per ball) and computes a live win probability: the first innings projects the
  final score against venue par weighted by wickets in hand; the chase uses a
  resources-remaining (DLS-style) model. Shown in the Live Match Center and the ticker.

- **Confidence calibration** (`src/data/modelStats.ts`)
  Confidence is a weighted blend of rolling accuracy, data completeness, feature
  coverage and ensemble agreement, minus a volatility adjustment — so it **drops when
  the model is missing** rather than staying pinned high.

- **Self-recording results** (`src/components/data/MatchDataProvider.tsx`)
  When a match window ends, the result records itself — winner, scores and top performer.
  From there everything ripples automatically: Matches moves it to Results, the Model
  page gains a history row, rolling accuracy and confidence recalibrate, team form
  updates, and the **featured match advances to the next T20I** with a fresh prediction.
  No manual edits, ever.

The **Model** tab documents the ensemble design it reports against (Gradient-Boosted
Trees, LSTM, Random Forest, Logistic Regression and an Elo model, weighted by validation
performance) and tracks every published call.

---

## Data & honesty

- **Bundled dataset** — a **verified, real July 2026 calendar** only: India tour of
  England, Bangladesh tour of Zimbabwe, and New Zealand tour of West Indies. No
  fabricated fixtures or scores.
- **T20I and international only** — the whole product is scoped to T20 internationals
  between recognised national sides.
- **Optional live sync** — with a free [CricketData.org](https://cricketdata.org) key,
  PitchIQ auto-syncs every 15 minutes: it updates known fixtures and **auto-adds new
  international T20Is** to the schedule. The key is read only on the server
  (`src/app/api/cricket/route.ts`) and never reaches the browser; domestic tournaments
  and placeholder matches are filtered out.
- **Graceful fallback** — with no key the app runs entirely on the bundled data, and
  **Settings → Data Sources** reports the real status (Connected / Not configured) — no
  fake "connected" badges.

---

## Quickstart

```bash
cd dashboard
npm install
npm run dev        # http://localhost:3000
```

Requires Node 18+. Build for production with `npm run build && npm start`.

### Optional: live data sync

1. Sign up free at [cricketdata.org](https://cricketdata.org) and copy your API key.
2. Copy `.env.local.example` to `.env.local` and set `CRICKET_API_KEY=your_key`.
3. Restart the dev server. (On Vercel, add `CRICKET_API_KEY` as an environment variable.)

---

## Project structure

```
dashboard/
  src/
    app/            # routes: dashboard, matches, predictions, teams, players,
                    #         pitch, venues, weather, simulator, model, settings
      api/cricket/  # server-side CricketData.org bridge (key stays here)
    components/
      dashboard/    # hero, KPIs, key factors, momentum, matchups, pitch/weather cards
      data/         # MatchDataProvider — the reactive source of truth
      live/         # LiveMatchProvider + Live Match Center (self-recording)
      layout/       # sidebar, topbar (search + ticker), footer
      players/      # player scouting modal
      ui/           # shared primitives (Card, Select, TabBar, Badge, …)
    data/           # matches, teams, players, venues, model stats
    lib/            # scenarioEngine, liveMatch, chartTheme, settings context
```

---

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS v4 ·
Recharts · Framer Motion · Radix UI · Lucide · Geist. Light, ESPN-style professional
theme with a colour-blind-safe chart palette.

---

## Note on the demo clock

Match windows are anchored to the real **July 2026** schedule, so during the submission
window the live simulation, countdowns and self-recording all run as intended. Viewed
well after that, the bundled fixtures read as completed — expected for a dated dataset,
not a bug. A live CricketData.org key keeps the schedule current beyond then.
