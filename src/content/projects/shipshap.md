---
title: SHIPSHAP.EXE
page: 304
kind: text
status: playable
summary: "A sparse, text-based starship game built on a graph-based simulation."
play:
  - label: Play SHIPSHAP.EXE
    href: /lab/shipshap/
repo: laurencetimms/SHIPSHAP
deployedPath: public/lab/shipshap
# Vite project: the copy is the build output, so its index.html never matches the source's.
compare: false
---

A sparse, text-based starship game built on a graph-based simulation. **[Play it now](/lab/shipshap/)** — it needs a keyboard, so it's a desktop game for now. The first minute is a slow boot sequence; wait for RDY, then type STAT.

## What it is

You are a terminal. The "player" is the damaged AI of a generation ship called the Ark, carrying 847 sleeping crew, a vault of 12,000 species, a seedbank and a cultural archive towards a destination the AI can barely remember. You type short commands (STAT for ship and crew status, SCAN for proximity and environment, HELP) and try to keep everyone alive.

The AI is not reliable. Its interface is a "surface filter" over the real state of the ship, so as its coherence falls, words in the text are corrupted, and it leaks stray messages from its dreaming mind: "CREW IS SAFE", "SORRY". Commands such as SEAL (seal a bulkhead) and ROUTE (reroute power) only unlock once you've seen enough and the AI is coherent enough to offer them.

## How it works

- **A state graph, not a script.** The ship is over a hundred nodes (hull integrity, oxygen, crew consciousness, vault integrity, AI coherence and so on) joined by edges, with a simulation clock and an event system acting on the graph. Commands read it; the surface filter decides how it's described.
- **Win and lose conditions are queries on the graph:** keep the vault above 40%, oxygen breathable, the crew conscious and the hull intact. Failure is oxygen loss, crew loss, vault loss, hull collapse, or the AI going dark.
- **Presentation.** A browser terminal with a HUD of power allocation, proximity chart, thermal grid and camera feed, glitch and fade effects, and generative audio (Tone.js).
- **A test harness** replays scripted paths (a "happy" and a "neglect" run) through a headless simulated session, and analyses and validates the mission graph.
- TypeScript and Vite. The simulation core is separate from the browser layer, so it can run and be tested headless.

## What needs doing

- **Touch support.** You type commands, so there's no phone version yet.
- **More missions.** Only the Ark mission exists. The mission definition format is generic, so others are possible.
- **More events and memory fragments** for the Ark itself.
- **Balance and playtesting.** The scripted paths prove it can be won and lost; they don't yet say whether it feels good.

<!-- TODO(Laurence): how this was built with Claude — the part AI collaborators care about. -->
