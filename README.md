# PitchIQ — Cricket Match Intelligence

**AQX Sports Analytics Data Bowl 2.0 · Made by Ansh Patel**

PitchIQ is a T20I match-intelligence platform: form-first win predictions, a live
in-play probability engine, pitch/weather/venue intelligence, and player scouting —
built as a real product, not a mock.

## Features

- **Form-first predictions** — win probability weighted on recent form over ICC ranking, with rain factored in as a no-result share.
- **Live in-play model** — ball-by-ball win probability during a match; when it finishes, the result records itself and accuracy, confidence and the next prediction update automatically.
- **Full analytics** — top-20 team profiles, player intelligence, pitch reports, weather center, venue records, a what-if simulator, and model performance history.

## Quickstart

```bash
cd dashboard
npm install
npm run dev        # http://localhost:3000
```

### Optional: live data sync

PitchIQ can auto-sync upcoming T20Is from [CricketData.org](https://cricketdata.org)
(free tier). Copy `.env.local.example` to `.env.local`, add your `CRICKET_API_KEY`,
and restart. Without a key it runs on its bundled dataset.

## Stack

Next.js 16 · TypeScript · Tailwind CSS v4 · Recharts · Framer Motion.
