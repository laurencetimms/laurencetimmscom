---
title: One Up
page: 303
kind: arcade
status: playable
summary: "A one-thumb arcade game: you are a number hopping up a page while the ink rises behind you."
play:
  - label: Play
    href: /lab/one-up/
repo: laurencetimms/one-up
deployedPath: public/lab/one-up
---

A one-thumb arcade game: you are a number hopping up a page while the ink rises behind you. Hop on the beat. **[Play it now](/lab/one-up/)** — best on a phone, but arrows or WASD work on a desktop.

## What it is

You are a number on a printed page. Smaller numbers are food: eat them for points. Numbers the same as you merge, and you grow by one. Bigger numbers cost you a heart. Behind you the ink starts rising after your first move, so standing still is never an option.

Swipe to hop (a tap hops forward). Hopping on the beat builds a groove multiplier, and the lane movers step on the beat too, so the rhythm is both your score and your safety. Sparks persist between runs and buy upgrades.

## How it works

- No tutorial: the first five rows are laid out by hand to teach merging, eating and avoiding, and everything after is generated on a difficulty curve.
- The whole game is a single self-contained HTML file with no build step, dependencies or assets. The board, halftone margins and rising ink are one fragment shader; the pieces are Canvas 2D; the music and sound are synthesised with WebAudio.
- The look is riso print: cream, navy, teal, coral and mustard.
- The beat visuals are timed against the audio output latency, so what you see lines up with what you hear and with what counts as "on the beat".

## What needs doing

- **Human playtesting.** It's a playable slice, but tuning (ink speed, tempo ramp, upgrade costs) has only had bot play.
- **Audio and the Play Again button** haven't been checked by a person yet.

<!-- TODO(Laurence): how this was built with Claude — the part AI collaborators care about. -->
