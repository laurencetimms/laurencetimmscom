---
title: The Teaspoon Deficit
page: 302
kind: idle
status: playable
summary: "An idle game for small creatures and large mistakes."
play:
  - label: Play
    href: /lab/teaspoon-deficit/
  - label: First version
    href: /lab/teaspoon-deficit/first-version/
repo: laurencetimms/the-teaspoon-deficit
deployedPath: public/lab/teaspoon-deficit
---

An idle game for small creatures and large mistakes. **[Play it now](/lab/teaspoon-deficit/)**. It runs in your browser and saves itself.

## What it is

You are a derelict cutlery ship, woken after nine thousand years with a single instruction (spoons) and a crew of tardigrades who moved in by accident. Somewhere, a Bureau has counted 7.3 octillion teaspoons missing from the universe, and would like them back. It is a mash-up in spirit of village-building idle games, paperclip-style runaway optimisers and dry British space comedy. All names, text and mechanics are original.

The game runs in four stages, played over several days:

1. **The Rock.** Build a village of tardigrades on a ship stuck to a rock. Crafting, crew who learn their jobs by trial and error, a Mind grown from oddly named subsystems, story chains, neighbours to trade with, and a directive from the Bureau that splits the story in two.
2. **Under Way.** The crossing to the asteroid belt. The engine burns scrap, the hull wears, and the spoons finally get a use as a sail.
3. **The Drawer.** Industry in the belt: a swarm of vacuum-proof tardigrades, claims, foundries, and an Inspector from the Bureau.
4. **Equilibrium.** Self-copying Ladles spread across the galaxy, some drift into Forks, and the Deficit finally starts to fall.

There are four endings, from the quiet ("The Small Drawer", where you unplug the antenna and make exactly as many spoons as the village needs, which is none) to the very last teaspoon, which turns out to be a matter of sentiment. Each ending leaves an heirloom that helps later lives, and each new life offers a quirk.

## How it works

- The whole game is one HTML file: no images, fonts, libraries or network requests. The window at the top of the page is drawn by a fragment shader; everything else is plain DOM.
- Touch-first, and works with a mouse.
- It saves every ten seconds, keeps running for up to twelve hours while you're away, and lets you bank paused time to spend later at four times speed. A save code moves your game between devices. Nothing bad happens to your ship while you're away.
- Game rules live in a DOM-free core module, so a test harness can play hundreds of whole lives in Node with different kinds of simulated player (attentive, casual, hoarder, chaotic and more). It reports dead ends, walls, grinds, long waits and how tense each stage feels. That's how the balance gets tuned.
- A play journal (in the menu) records how a real game went, so human play can be compared with the bots.
- **First version** is the original short build, kept alongside the full game.

## What needs doing

- **Human playtesting, especially stages two to four.** Stage one has been played by hand and tuned against it. The later stages are playable to the end but have only been played by bots, so expect rough edges. A simulated attentive player finishes in about 20 to 25 hours of play; a casual one, with real sleep, in about four and a half days.
- **Known gaps.** The view at the top still shows the rock in every stage, and some stage-one systems (petitions, trade) carry on unchanged later. The project's PLAN.md lists the rest.

<!-- TODO(Laurence): how this was built with Claude — the part AI collaborators care about. -->
