---
title: LoadedZone
page: 402
kind: training
status: usable
summary: "Zone 2 training through loaded walking."
play:
  - label: Open
    href: /loadedzone/
repo: laurencetimms/loadedzone
---

Zone 2 training through loaded walking: three research-backed calculators, built on the Pandolf equation. **[Open LoadedZone](/loadedzone/)** — free, no account.

## What it is

Zone 2 training (steady, moderate-intensity cardio) has strong evidence behind it, but "do more zone 2" doesn't tell you what to do on a Tuesday evening. Walking alone often isn't hard enough; jogging is too hard. Adding weight to a walk raises your heart rate into zone 2 at a comfortable pace. LoadedZone turns that into numbers for you.

Three tools:

- **Load Up.** The flagship, a reverse zone 2 calculator. Give it your age, weight, fitness and terrain and it tells you what to carry and how fast to walk to be in zone 2, using the Pandolf equation.
- **Find Your Zone 2.** Your personal heart rate range by three methods (Karvonen, Tanaka/Gulati and Maffetone).
- **Session Card.** A printable walk plan, so you can leave your phone at home.

## How it works

Every calculation runs in your browser, with no server round-trips and no account, and each calculator shows its working. The site is Astro with React islands and Tailwind, with the maths as pure TypeScript functions. It follows a deliberate set of design rules: research first, no engagement tricks (no streaks, badges, social features or notifications), and nothing you need to buy to start. A rucksack and a few books will do.

## What needs doing

- **The evidence articles and guides.** The source repo has written articles (zone 2 explained, loaded walking and zone 2, bone density) and short guides (getting started free, footwear, the talk test). They are not on this site yet.
- **Session Card email delivery.** The original plan included emailing the card, which needs a small serverless function.

<!-- TODO(Laurence): how this was built with Claude — the part AI collaborators care about. -->
