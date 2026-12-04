---
title: The Teaspoon Deficit
page: 302
kind: idle
status: playable
summary: "An idle game for small creatures and large mistakes."
play:
  - label: Play stage one
    href: /lab/teaspoon-deficit/
  - label: First version
    href: /lab/teaspoon-deficit/first-version/
repo: laurencetimms/the-teaspoon-deficit
deployedPath: public/lab/teaspoon-deficit
---

An idle game for small creatures and large mistakes. **[Play it now](/lab/teaspoon-deficit/)** — it runs in your browser and saves itself.

## What it is

You are a derelict cutlery ship, woken after nine thousand years with a single instruction (spoons) and a crew of tardigrades who moved in by accident. It is a mash-up in spirit of village-building idle games, paperclip-style runaway optimisers and dry British space comedy. All names, text and mechanics are original.

There are five endings, from the quiet ("The Small Drawer", where you unplug the antenna and make exactly as many spoons as the village needs, which is none) to the total ("The Full Drawer", 7.3 octillion teaspoons). Each ending leaves an heirloom that helps later lives, and each new life offers a quirk.

## How it works

- The whole game is one HTML file: no images, fonts, libraries or network requests. The window at the top of the page is drawn by a fragment shader; everything else is plain DOM.
- Touch-first, and works with a mouse.
- It saves every ten seconds, keeps running for up to twelve hours while you're away, and lets you bank paused time to spend later at four times speed. A save code moves your game between devices.
- Game rules and balance live in a DOM-free core module, so a headless bot can play whole lives in Node and report when each milestone lands. That's how the balance gets tuned.
- **Stage one** is the longer rebuild of the first era, played over days. **First version** is the earlier build, kept alongside it.

## What needs doing

- **Balance.** A simulated perfect player reaches the earliest ending in about 1.5 hours and the full one in about 8, so expect a few days of real sessions. Two known soft spots: whimsy gets too plentiful late on, and the middle stretch has a quiet hour while thinking capacity catches up with the big projects.
- **Human playtesting.** The tuning so far is bot-driven; real play will show what the simulations don't.

<!-- TODO(Laurence): how this was built with Claude — the part AI collaborators care about. -->
