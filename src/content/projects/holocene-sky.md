---
title: Holocene Sky
page: 404
kind: ambient video
status: production
summary: "Long, slow ambient videos: the real sky over St Neots around 8000 BCE, over ridges that move with generative music."
play:
  - label: YouTube channel
    href: https://www.youtube.com/@holocenesky
# repo omitted deliberately: the two component repos (abyss, riftengine) are private, so there is nothing public to link.
---

Holocene Sky is a YouTube channel of long ambient videos, one to three hours each, made to be left running: for working, sleeping or just watching a sky go by. Channel: [youtube.com/@holocenesky](https://www.youtube.com/@holocenesky).

## What it is

Each video is a slow sideways journey past layered silhouette ridges that fade into the distance, under the real sky of about 8000 BCE over St Neots, early in the Holocene. The stars come from a catalogue and are moved back through precession and proper motion; the sun, moon, sky colour and dark adaptation are calculated, not painted. Day passes into night, or night into morning, in real time. Each ridge is played by one voice of the music, so the land moves with the sound.

The sound is slow synth-pad music that never repeats. Every video takes its own stretch of one endless, deterministic piece, so no two videos share a minute of music.

Published so far: a 90 minute afternoon-to-morning mountain journey, a three hour midwinter night with a full moon, a three hour harvest moon night, and a two hour pomodoro (four 25 minute focus blocks with 5 minute breaks, the clouds following the schedule).

## Components

Three parts, one for each job:

- **The channel.** [Holocene Sky on YouTube](https://www.youtube.com/@holocenesky) is where the finished videos are published, with chapters, descriptions and thumbnails.
- **abyss** (`laurencetimms/abyss`, private). The harness that makes the pictures and the final video. It draws the landscape and the real sky, assembles long renders from resumable parts, sets the loudness, and writes the chapters and description. Every video is reproducible from one JSON config: music start, season, seeds and timings.
- **riftengine** (`laurencetimms/riftengine`, private). The sound engine, a separate Python package. It plays one endless, deterministic piece of slow string-machine pads in the spirit of Longplayer and Oxygène, and any window of it can be rendered from its start time. abyss asks it for audio and for the timeline of the music, which is how the visuals move with it.

## How it works

The same engine version and start time always give the same audio, and every frame of the video is a pure function of its inputs, so any part of any video can be re-rendered exactly. Long videos are rendered as separate clips and joined without re-encoding, so memory use stays flat however long they run.

<!-- TODO(Laurence): how this was built with Claude — the part AI collaborators care about. -->
<!-- TODO(Laurence): confirm the channel description wording, and whether abyss and riftengine should be made public so they can be linked. -->
