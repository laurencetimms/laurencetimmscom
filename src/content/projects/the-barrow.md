---
title: The Barrow
page: 305
kind: text
status: playable
summary: "Text-based exploration in a warped, ancient Britain."
play:
  - label: Play The Barrow
    href: /the-barrow/
# TODO(Laurence): repo (owner/name), once confirmed
---

Text-based exploration in a warped, ancient Britain. **[Play it now](/the-barrow/)** — it runs in your browser, no account needed. Early and unfinished: what you can play today is the walking.

## What it is

You wake in the dark inside a barrow — a burial mound — with no body in it but your own. You crawl out into a landscape you don't know: prehistoric Britain as it exists in the imagination rather than the record. Chalk ridgelines, trackways, fords, holy wells, settlements in forest clearings, stone circles, and a sense that the membrane between this world and another is thin in certain places.

There is no combat and no quest log. The one verb is *choose where to put your body*. The aim is quiet anticipation, the feeling of being out on a long walk and wondering what is over the next hill. The long-term idea is that you gradually accumulate knowledge nobody else has in quite the same combination, until you become the only person who can do a particular thing. The game starts with emerging from a barrow and, by design, always ends by returning to one, whether through death or deliberate Passage.

## How it works

Three layers, kept deliberately separate:

- **Terrain.** Each game generates a new landscape from a seed: noise-based altitude, seven geological zones (chalk, limestone, sandstone, granite, slate, clay, glacial debris), rivers and coast, then settlements, sacred sites and trackways on top.
- **Voice.** All the prose starts from a library of short authored fragments, around 1,600 so far, each tagged by geology, weather, season, time of day, altitude and so on. The game picks the ones that fit where you are standing. Optionally an LLM can weave them together, but it is not allowed to invent terrain facts. The text stays grounded in the world.
- **Game.** The walking loop. You pick a direction and travel several cells at once until the landscape gives a reason to stop: a change of rock, a river, a sacred place coming into view. Open ground is crossed in a line or two; interesting ground is slow. A hidden skill graph (Body and Land) quietly changes what you notice and what you are offered, and is never shown as stats.

## Playing the web version

This version uses only the authored fragments, with no AI at runtime, so what you read is what I wrote, stitched to the terrain. Expect repetition and bare patches in the library, and some regions with thin coverage. There is no saving between visits yet.

## What needs doing

**Built:** terrain generation with habitation; the fragment library and matcher; multi-cell travel with interrupts; the choice generator; a fog-of-war memory map; the first tier of the hidden player graph.

**Still to build, roughly in order:**

1. **More and better fragments.** Especially travel fragments (prose of covering ground, about 10–15 per geology), plus more coverage across weather, season and time of day.
2. **Persistence.** Save and resume a walk.
3. **People.** Settlements exist on the map but nobody lives in them yet: relationships, a shared language you slowly learn, the handful of translators who stand between you and the arriving bronze-carrying people from across the southern sea.
4. **The knowledge layer.** Word-tellings, the Old Tongue (50–100 roots that name every river, hill and god, so that names rhyme across distance), and the threads that lead to The Old Knowledge.
5. **Survival and the body.** Hunger, cold, injury, fatigue, and how altered states feed the strange perceptions the game is really about.
6. **Caves and the underground**, which is where every system is meant to converge.
7. **Endings.** Death as a transition rather than a game over, and Passage as the informed, chosen version of the same threshold.
8. **Illustration and sound**, if they earn their place in a text-first game.

The full design (about 4,000 lines across eight documents) is written; the build is a small fraction of it.

<!-- TODO(Laurence): how this was built with Claude — the part AI collaborators care about. -->
