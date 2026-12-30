# still-outsmarted-reels

Reusable **White Paper + Black Pencil** 9:16 vertical puzzle reel pipeline for **@still_outsmarted** using HyperFrames, GSAP, FFmpeg, and Whisper.

## Structure
- `skills/still-outsmarted/SKILL.md` — Reusable Antigravity/agent skill capturing the full workflow, geometry lock rules, audio/SFX pipeline, and HyperFrames QA checklist.
- `templates/` — Starter White Paper + Black Pencil assets (`theme.css`, `layout.css`, `primitives.js`, `logo.png`).
- `puzzles/puzzle-01/` — **Puzzle 01: Russian Roulette (Adjacent Bullets)** complete 11-scene HyperFrames composition (`1080 × 1920`, `30 fps`, `138.62s`).

## Quick Start
```bash
cd puzzles/puzzle-01
hyperframes lint
hyperframes snapshot --at 0.7,5.75,17.42,19.2,29.0,39.9,109.5,122.0
hyperframes render -f 30 -o render-silent.mp4
ffmpeg -y -i render-silent.mp4 -i audio_with_load_sfx.m4a -c:v copy -c:a copy -shortest puzzle-01-final.mp4
```
