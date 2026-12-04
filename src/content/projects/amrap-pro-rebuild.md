---
title: AMRAP Pro rebuild
page: 404
kind: gym PWA
status: sketch
summary: "Findings on a colleague's Replit-built workout tracker, and a plan for a small offline PWA that reuses its exercise logic."
---

A colleague built a workout tracker on Replit, on a free month of hosting. He doesn't want to pay month to month and wants to try it on his iPhone. This page is what I found when I read the code, and what I'd build instead. Nothing here is built yet.

## What the original is

A tracker and programme builder for functional fitness: AMRAP, EMOM, For Time, Tabata, Death By and strength blocks. It is a TypeScript monorepo with a web app, an Expo / React Native mobile app, an Express API and a Postgres database.

## Why it can't just run on a phone

- **It needs a hosted backend.** Workouts, sessions and history all live in Postgres behind the API. There is no offline or local-only mode.
- **Login is Replit's.** Both apps sign in through Replit's OIDC. Without Replit, nobody can log in.
- **Native iPhone is the hardest route.** A standalone install needs a Mac and Xcode with a profile that expires every 7 days, or $99 a year for an Apple Developer account. Expo Go is free but the project uses newer native modules that may not run in it.

## What is worth keeping

- **The web app already works on a phone.** I ran it in an iPhone-sized viewport: big tap targets, a bottom tab bar, no sideways scrolling, and the iOS home-screen settings and web manifest are already there.
- **The fitness logic.** One library holds the exercise list, equipment handling, workout generation, the format engines (EMOM, Tabata, Death By, For Time), Rx weight recommendations and load progression. It is plain TypeScript with tests and no server dependency.

## What is not

About 2,700 lines of server code, with real logic in it (session saving, training-block progression, benchmark seeding) tangled up with Replit and Cloudflare auth. Moving that into the browser works, but it is days of effort for a try-out.

## Options

- **Run the existing stack on a laptop,** open it on the phone over the same Wi-Fi. About a day. Cheap, but not standalone.
- **Port the whole app into the browser.** Several days to a week or more.
- **Native iPhone build.** High effort, needs a Mac or $99 a year. Not recommended.
- **Rebuild a small PWA that reuses the extracted logic.** A few days. Recommended.

## The plan

1. **Extract the requirements.** Read the original and write a short spec: workout formats, algorithms, screens and flows, each marked keep, later or drop. Review it before any code.
2. **Build a small new app.** Vite, React and TypeScript, data in the browser (IndexedDB), no backend and no login. Core loop only: workout library, a timer for each format, logging a result, history. Built for the gym: big buttons, screen wake lock, sound and vibration cues, works offline.
3. **Host it as static files** on free hosting. Open the link in Safari, tap Share, then Add to Home Screen. No Apple account, no Mac, nothing to pay.
4. **Use it for a few weeks,** then decide what comes next.

Left out of the first version: programmes, hybrid and strength blocks, accounts and sync.

## Mock-ups

How the first version might look. These are drawings, not screenshots of working software. The plain, high-contrast style is the starting point because it gets used mid-workout with sweaty thumbs; branding can come later.

<div class="m7-shots">
<figure><img src="/p100/amrap-pro/01-workouts.svg" alt="Mock-up of the workout library: four workouts with AMRAP, EMOM, For Time and Tabata filters, each showing exercises and your best result." width="390" height="844" loading="lazy"><figcaption>WORKOUTS</figcaption></figure>
<figure><img src="/p100/amrap-pro/02-ready.svg" alt="Mock-up of a workout ready to start: three exercises, a suggested load, your last result and a large green start button." width="390" height="844" loading="lazy"><figcaption>READY</figcaption></figure>
<figure><img src="/p100/amrap-pro/03-timer.svg" alt="Mock-up of a running AMRAP timer: 12 minutes 34 seconds left, round 7 in huge type, and large add-round, pause and finish buttons." width="390" height="844" loading="lazy"><figcaption>TIMER</figcaption></figure>
<figure><img src="/p100/amrap-pro/04-log.svg" alt="Mock-up of logging a result: 14 rounds plus 5, a new best tag, a 1 to 10 effort scale, notes and a large save button." width="390" height="844" loading="lazy"><figcaption>LOG</figcaption></figure>
<figure><img src="/p100/amrap-pro/05-history.svg" alt="Mock-up of history: the last five sessions, a bar chart of sessions per week and an export backup button." width="390" height="844" loading="lazy"><figcaption>HISTORY</figcaption></figure>
</div>

## Limits of a PWA

- Data lives in the browser on that one phone and does not sync between devices.
- iOS can clear browser storage, so the app needs a JSON export and import for backups (shown on the history screen above).
- Notifications and background timers are weaker on iOS than on Android.

## What needs doing

- **Decide where it lives.** A new repo, or a folder in the existing fork.
- **Decide the look.** Keep the original branding, or start plain and add it later.
- **Confirm the scope** of the first cut: workout library, timers, logging, history.
