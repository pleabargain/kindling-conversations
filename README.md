# Kindling

**Skip the small talk.** Kindling is a mobile-first conversation starter app: a pocket deck of 360 original questions for dinners, road trips, dates, and slow Sundays.

**Live app:** https://kindling-vert.vercel.app/

**Why this exists:** Kindling was created as a small way to combat loneliness. Real conversation with the people around us helps us feel seen and connected. These prompts make it easier to get past surface chat and start a real talk.

## What is inside

- **360 original prompts** across 12 themes and six moods, each with a follow-up question.
- **Daily Spark** — one deterministic pick for each day.
- **Draw a card** — a full-screen card experience with shuffle, next, previous, swipe, keyboard arrows, save, and share/copy.
- **Explore** — search all prompts, then filter by theme and mood.
- **Saved** — bookmark prompts on the device and draw from that private pile later.
- **Tips** — a short how-to-play sheet for first-time hosts.
- **Installable PWA** — manifest, offline app shell, and icons. Saved prompts stay on the device.

All prompts are original, standalone conversation material.

## Run locally

```bash
npm install
npm run dev
```

Build and preview the production version:

```bash
npm run build
npm run preview
```

## Check the deck

```bash
npm run check:content
```

This checks that there are 360 prompts, 30 per theme, five per mood in each theme, and no duplicate questions. It also checks that every prompt has a follow-up and fits the mobile-length budget.

## Project map

```text
src/
  App.tsx                 App state, saved items, draw queue, navigation
  styles.css              Design tokens and responsive styles
  components/             Home, Explore, Saved, Draw modal, Tips, navigation
  data/
    taxonomy.ts           Themes and moods
    prompts.ts            Builds the 360-card deck
    prompts/*.ts          One file per theme, 30 prompts each
  hooks/useLocalStorage.ts
  lib/helpers.ts          Shuffle, daily pick, sharing, category styles
public/
  manifest.webmanifest
  sw.js
  icon-*.png, icon.svg
scripts/check-content.mjs
```

## Tech

React 19, Vite 6, TypeScript, and plain CSS. Bundled variable fonts (Fraunces, Manrope) and lucide-react icons. No backend and no analytics. Saved prompts and recent history are stored only in the browser's local storage.

## Deploy

The app is a static site. Build it with `npm run build` and host the `dist` folder on any static host. The live copy runs on Vercel. No environment variables are needed.
