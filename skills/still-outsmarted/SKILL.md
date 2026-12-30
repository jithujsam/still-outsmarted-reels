---
name: still-outsmarted
description: Build 9:16 vertical White Paper + Black Pencil puzzle reels for @still_outsmarted using HyperFrames, GSAP, FFmpeg, and Whisper. Use when creating, editing, polishing, or rendering @still_outsmarted puzzle videos (e.g., Puzzle 01, 18, 25, 26, 27) with exact audio sync, zero-collision geometry, and reusable templates.
---
# @still_outsmarted Puzzle Reel Pipeline

Follow this workflow to produce crisp, retention-optimized `1080 × 1920` (`30 fps`) vertical puzzle reels for **@still_outsmarted** on the first try.

## 1. Brand & Reusable Assets
- **Handle:** `@still_outsmarted`
- **Logo:** `/home/antigravity/AI Video Editor/puzzle-01-pencil/logo.png` — copy into every new project folder as `./logo.png` and render inside the circular CTA frame (with coral `#DC2626` `+` badge that bounce-morphs into forest green `#15803D` `✓` on `"follow"`, plus expanding ambient ring pulses every `1.4s`).
- **Template files to copy & adapt:**
  - `/home/antigravity/AI Video Editor/puzzle-01-pencil/theme.css`
  - `/home/antigravity/AI Video Editor/puzzle-01-pencil/layout.css`
  - `/home/antigravity/AI Video Editor/puzzle-01-pencil/primitives.js`
- **Workspace root:** `/home/antigravity/AI Video Editor/` (final exports go to `export/`).

## 2. Visual System (White Paper + Black Pencil)
- **Paper background:** Warm `#F7F4EE` drafting paper with faint dot grid & organic grain (`≤ 8%` opacity).
- **Primary linework:** Graphite `#1C1D20` with subtle `#pencil-tooth` SVG turbulence filter (`scale: 1.35`).
- **Accent palette (sparingly):**
  - Bullets / Option 2 / `"don't spin"`: Warm amber `#D97706` (diagonal hatch)
  - Clicked/danger/strikethrough/bullet hit: Crimson `#DC2626`
  - Empty chambers / Option 1 / `"spin"`: Cobalt blue `#2563EB` (diagonal hatch)
  - Safe / Follow checkmark: Forest green `#15803D`
  - Impact click hard-cut frame: Pure matte black `#0A0A0C` with crisp off-white italic serif text + decaying X/Y shake (`~0.25s`)
- **Fonts (HyperFrames auto-resolved — 0 lint errors):**
  - Serif display/math: `"EB Garamond", "Liberation Serif", Georgia, serif`
  - Body/captions: `"Inter", "Liberation Sans", sans-serif`
  - Mono badges/labels: `"JetBrains Mono", "Liberation Mono", monospace`
  - *Never use unmapped OS fonts like `Bitstream Charter`.*
- **Fractions:** Always render real stacked vertical fractions (`.frac-stack` with `.num`, animated `.bar`, `.den`) — never slash text `"2/6"` in main math displays.

## 3. Zero-Collision 4-Band Layout & Geometry (`1080 × 1920`)
- **Strict `X = 540` center lock:** Never combine translate + scale + rotate on one SVG node. Always use 3 nested wrappers:
  1. `#hero-pos` — pure translate `(540, Y)`
  2. `#hero-scale` — pure scale around local `(0, 0)` with `svgOrigin: "0 0"`
  3. `#hero-rotor` — pure rotation around local `(0, 0)` with `svgOrigin: "0 0"`
- **Fixed vertical bands (`≥ 48px` gaps):**
  - Header block (`PUZZLE XX` badge + title): `Y = 90–225 px`
  - Pointer triangle (`▼`): centered at `X = 540`, `28 px` **above** outer rim (fade it out during extreme close-up zooms)
  - Radial numbers: `cylinder_radius + 46 px`
  - Outer arcs & curved arrows: `cylinder_radius + 92 px` (cleanly outside all numbers)
  - Math / logic panel: `Y = 1030–1500 px` (no empty placeholder card before rows arrive!)
  - Subtitle pill: `Y = 1580–1740 px` (bottom `180 px` completely empty for Reels/Shorts UI)
- **SVG Layering & Arrowheads:**
  - Always place fixed indicator overlays (e.g., red clicked-chamber ring) **after** `#hero-rotor` in SVG DOM order so they render visibly on top.
  - Always compute curved arrowheads mathematically along the **exact arc endpoint tangent** (`arrowheadPath`) so arrowheads never float detached.

## 4. Audio, Whisper & SFX Workflow
1. Extract lossless original audio: `ffmpeg -y -i ref.mp4 -vn -c:a copy audio/original.aac`
2. Extract 16kHz mono WAV for Whisper: `ffmpeg -y -i ref.mp4 -vn -ac 1 -ar 16000 audio/transcript_16k.wav`
3. Transcribe with exact word timestamps: `~/.local/bin/whisper audio/transcript_16k.wav --model base --language en --word_timestamps True --output_format json --output_dir audio`
4. Scan WAV peaks in Python to lock visual cuts/shakes to exact SFX transients (e.g., click, spin, follow ding).
5. When adding subtle extra SFX (e.g., bullet-load drop/seat clicks), either fetch CC0 clips via Openverse API (`https://api.openverse.org/v1/audio/?q=...&license=cc0`) or synthesize clean metallic transients in Python and mix subtly with FFmpeg `amix=inputs=2:duration=first:normalize=0`. Never alter voiceover pacing or trim silences.

## 5. Motion & HyperFrames Checklist
- **No static holds > 2.5s:** Keep subtle breathing pulses, stroke draw-ons, radar sweeps, or slow scale pushes active through every line of narration.
- **Loading bullets / objects:** When the VO introduces items (e.g., `"two bullets"`), load them sequentially in `~1s` total scaling **big → normal** (`2.35 → 1.0`) and **light → dark** (`brightness(1.85) saturate(0.55) → brightness(1) saturate(1)`) as if dropping from close to the camera.
- **HyperFrames GSAP rules:**
  - Register `window.__timelines[compositionId] = tl`.
  - Wire `onUpdate: () => updateCaptions(tl.time())` inside `gsap.timeline({ paused: true, onUpdate })` so captions sync on every runtime seek.
  - Add `immediateRender: false` to every `tl.fromTo` except the earliest-positioned one.
  - Avoid CSS `transform` on elements animated by GSAP (use `gsap.set(..., { yPercent, scaleX })`).
- **QA before full render:** Run `hyperframes lint` (must be `0 error(s)`) and `hyperframes snapshot --at <key_timestamps>`, then visually inspect `contact-sheet.jpg` with `view_file` before running `hyperframes render -f 30`.

## 6. Final Delivery Format
Always mux the video and audio losslessly:
```bash
ffmpeg -y -i render-silent.mp4 -i audio_track.m4a -c:v copy -c:a copy -shortest "/home/antigravity/AI Video Editor/export/<slug>.mp4"
```
Always highlight the finished MP4 link with emojis so the user immediately sees where to click:
`👉 🎬 **[CLICK HERE to open <filename>.mp4](file:///home/antigravity/AI%20Video%20Editor/export/<filename>.mp4)** ⬅️`