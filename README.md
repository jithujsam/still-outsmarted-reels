# still-outsmarted-reels

Reusable **White Paper + Black Pencil** `1080 × 1920` (`30 fps`) vertical puzzle reel pipeline for **@still_outsmarted** using HyperFrames, GSAP, FFmpeg, and Whisper.

This repository is the **single source of truth** so any new session can immediately pick up the exact visual system, geometry lock rules, reusable primitives, and QA workflow and produce consistent, one-shot reels.

## Completed Puzzles
| Puzzle | Composition | Duration | Renders | Motion Audit | Key Reusable Primitives |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Puzzle 01: Russian Roulette** | `puzzles/puzzle-01/` | `138.62s` | 6 | — | Revolver cylinder, amber bullets, hatch patterns, tangent arrows, impact cut shake |
| **Puzzle 27: Rope Burning (45 min)** | `puzzles/puzzle-27/` | `120.51s` | 3 | `19.2%` frozen · `0` holds `≥2.5s` | Distinct wavy ropes (`thin→thick` & hourglass), clip-path ash burn, flames, brackets, time-tool icons |
| **Puzzle 02: The 4 Glasses (5 Turns)** | `puzzles/puzzle-02-4glasses/` | `97.15s` | **1 (one-shot)** | **`3.6%` frozen · `0` holds `≥2.5s`** | Turntable, `U`/`D`/`?` glasses, blindfold, bell, split mini-tables, pure deterministic `render(t)` |

## Repository Structure
- `PUZZLES.md` — Master tracker (`Puzzle #`, `Title`, `Header Pill`, `Status`, `Key Metrics`) to prevent numbering mix-ups.
- `skills/still-outsmarted/SKILL.md` — Full pipeline specification, style guide, post-Puzzle 02 rules (no follow requests, clean `PAUSE TO SOLVE`, `1.0x` pacing with `+0.6s` holds only on dense proof/split beats), deterministic `render(t)` pattern, and raised caption safe zone (`Y: 1455–1605 px`).
- `templates/`
  - `theme.css` — Warm drafting paper (`#F7F4EE`), graphite (`#1C1D20`), locked semantic accents (`#2563EB`, `#D97706`, `#DC2626`, `#15803D`), auto-resolved fonts (`EB Garamond`, `Inter`, `JetBrains Mono`).
  - `layout.css` — Fixed 4-band `1080 × 1920` layout (`Header Y: 90–225`, `Hero Y: 280–1020`, `Logic Panel Y: 1075–1400`, **raised Caption Pill `Y: 1455–1605`**, bottom `315 px` clear).
  - `primitives.js` — Circular/radial diagrams, hatch patterns, tangent-aligned curved arrows.
  - `rope-primitives.js` — Parametric uneven ropes, burn clip-paths, flames, sparks, brackets, icons.
  - `glass-primitives.js` — Top-down turntable, square-corner `U`/`D`/`?` glasses, blindfold, desk bell, spin arrows, symmetrical split mini-tables.
  - `qa_motion.py` — Automated `2 fps` grayscale hero motion & bitrate audit (`< 5%` frozen, `0` holds `≥ 2.5s`, `≥ 2.2 Mbps`).
  - `logo.png` — Official `@still_outsmarted` mascot avatar.
- `puzzles/` — Complete HyperFrames compositions for Puzzle 01, Puzzle 27, and Puzzle 02 (large rendered MP4s/WAVs/caches are `.gitignore`d).

## Quick Start (New Session Handoff)
Start every new session inside the project with:
> *"Pull `main` and read `skills/still-outsmarted/SKILL.md` + `README.md` first."*

1. Check `PUZZLES.md` for the next unused `Puzzle #` and `Header Pill`.
2. Read `skills/still-outsmarted/SKILL.md`.
3. Copy `templates/theme.css`, `templates/layout.css`, `templates/logo.png`, and the closest `primitives.js` into a new folder under `AI Video Editor/puzzle-XX/`.
4. Probe audio (`ffprobe`) → transcribe word timestamps (`whisper --word_timestamps True`) → run Phase 1 storyboard snapshot QA (`hyperframes lint && hyperframes snapshot`).
5. Build full deterministic `render(t)` animation + subtle procedural SFX (`amix`), render, mux losslessly, and run `python3 templates/qa_motion.py <export.mp4>`.

```bash
cd "puzzles/puzzle-02-4glasses"
hyperframes lint
hyperframes snapshot --at 2.0,15.5,26.0,49.5,61.5,72.0,83.8,94.2
hyperframes render -f 30 -o render-silent.mp4
ffmpeg -y -i render-silent.mp4 -i audio/master_with_sfx.m4a -c:v copy -c:a copy -shortest puzzle-02-final.mp4
```
