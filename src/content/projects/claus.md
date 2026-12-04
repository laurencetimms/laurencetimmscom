---
title: CLAUS
page: 401
kind: team dynamics
status: parked
summary: "An experimental team dynamics tool for team leaders and team coaches, built on Claude."
play:
  - label: Project page
    href: /claus/
  - label: Live app
    href: https://claus.laurencetimms.com
repo: laurencetimms/claus
---

CLAUS is an experimental team dynamics tool for team leaders and team coaches, built on Claude. It augments the professional judgement that a leader or coach brings to a team, rather than attempting to replace it. Project page: [/claus/](/claus/). Live app: [claus.laurencetimms.com](https://claus.laurencetimms.com).

## What it is

Two things in one app:

- **A coaching assistant.** A coach describes a session (a daily sync, retrospective, 1:1, demo, post-mortem and so on) and CLAUS replies the way an experienced team coach would, then updates a persistent "team state" document. The coach keeps that file and loads it next session, so the coaching is longitudinal rather than one-off.
- **A game.** Each scenario follows a fictional team through a run of events. After each one you choose from four coaching interventions; your choice is then compared with the one CLAUS would recommend, ranked on the evidence. The first scenario, "The Demo", follows Team Jupiter through eight weeks of pressure before a conference demo. The demo always ships; what you're scored on is the state of the team on the other side.

## How it works

CLAUS reasons from a stated evidence base (psychological safety, trust, cohesion, team identification and similar peer-reviewed constructs) rather than popular management frameworks or generic coaching advice. That base lives in two skill files that are loaded as the system prompt: one for coaching sessions, one for the game.

It's a React front end with a small Express server. There is no database: team state goes from the coach's disk, through the API call, and back to the coach's disk. Nothing is stored server-side. The coach supplies their own Anthropic API key, which is held in the browser tab only.

## What needs doing

It's parked rather than finished. As it stands:

- **One scenario.** The game has a single scenario; more would show the range.
- **Bring-your-own key.** Visitors need their own Anthropic API key to try it, which is a high bar for a demo. A hosted trial would need rate limiting.

<!-- TODO(Laurence): how this was built with Claude — the part AI collaborators care about. -->
