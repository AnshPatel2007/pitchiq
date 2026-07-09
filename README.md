# PitchIQ — Cricket Match Intelligence

**AQX Sports Analytics Data Bowl 2.0 submission · Made by Ansh Patel**

PitchIQ is a T20I match-intelligence platform for coaches, analysts and broadcasters:
form-first win predictions, an in-play probability engine, venue/pitch/weather
intelligence, and player vulnerability scouting — built as a real product, not a mock.

## Quickstart

```bash
cd dashboard
npm install
npm run dev        # http://localhost:3000
```

### Optional: live data sync

PitchIQ auto-syncs upcoming T20Is from [CricketData.org](https://cricketdata.org)
(free lifetime API tier, 100 req/day):

1. Sign up free at cricketdata.org and copy your API key
2. `cp .env.local.example .env.local` and paste the key into `CRICKET_API_KEY=`
3. Restart the dev server

Without a key the app runs entirely on its bundled, **verified real July 2026
calendar** (India tour of England, Bangladesh tour of Zimbabwe, NZ tour of West
Indies) — and Settings → Data Sources says so honestly.

## The models (all built in-house)

| Model | What it does |
|---|---|
| **Form-first pre-match engine** (`lib/scenarioEngine.ts`) | Win probability from recent team form (dominant), key-player form, and capped ICC-rating differential — rankings lag reality, so form outweighs them. Every displayed probability is derived live; nothing is hardcoded. |
| **Rain conditioning** (`data/matches.ts`) | Each venue forecast carries rain risk → converted to a no-result share; win probabilities are conditioned on a completed match (three-way splits everywhere). |
| **PitchIQ In-Play v1** (`lib/liveMatch.ts`) | Ball-by-ball win probability during live matches: first innings projects vs venue par weighted by wickets in hand; chases use a resources-remaining (DLS-style) model. |
| **Confidence calibration** (`data/modelStats.ts`) | Confidence = weighted blend of rolling accuracy, data completeness, feature coverage and ensemble agreement, minus a volatility adjustment — it *drops* when the model misses. |

## Self-updating by design

- Match state derives from real scheduled windows (`getEffectiveStatus`) — nothing is
  ever hardcoded "live".
- During a real match window, a deterministic simulated feed (clearly labeled) plays the
  match at genuine T20 pace; **when it finishes, the result records itself** — history,
  rolling accuracy, confidence, team form and the next fixture's prediction all update
  with zero manual edits (`MatchDataProvider`).
- The model publishes its calls in advance and owns its misses in the Prediction History.

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Recharts · Framer Motion ·
Geist. Light, ESPN-style professional theme; CVD-validated chart palette.
