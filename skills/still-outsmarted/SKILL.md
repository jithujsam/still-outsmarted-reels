---
name: still-outsmarted
description: Build 9:16 vertical White Paper + Black Pencil puzzle reels for @still_outsmarted using HyperFrames, GSAP, FFmpeg, and Whisper. Includes pre-build scene mapping, locked color semantics, anti-scroll motion rules, zero-collision geometry, and automated post-render motion audit.
---
# @still_outsmarted Puzzle Reel Pipeline

Follow this workflow to plan, direct, build, and verify crisp, retention-optimized `1080 × 1920` (`30 fps`) vertical puzzle reels for **@still_outsmarted** autonomously from a single reference video.

## 1. Mandatory Pre-Build Brief (Understand Math First)
Before writing any animation code, always extract the transcript/frames from the reference video and write a brief scene map covering:
- **Core trick:** why the obvious naive intuition fails
- **Exact state transitions and math proof**
- **The 6-beat retention arc:**
  1. **Hook** (`0–5s`)
  2. **Constraint Setup** (`5–25s`)
  3. **Mid-Video Comment/Follow CTA** (`25–35s`)
  4. **Wrong Intuition + Strikethrough** (`35–55s`)
  5. **Core Reframe + Step-by-Step Live Visual Proof** (`55–110s`)
  6. **Exact Payoff Equation/Comparison + Closing Loop CTA** (last `10–15s`)

## 2. Brand & Reusable Assets
- **Handle:** `@still_outsmarted`
- **Logo:** `/home/antigravity/AI Video Editor/puzzle-01-pencil/logo.png` — copy into every new project folder as `./logo.png` and render inside the circular CTA frame (with crimson `#DC2626` `+` badge that bounce-morphs into forest green `#15803D` `✓` on `"follow"`, plus expanding ambient ring pulses every `~1.4s`).
- **Template files to copy & adapt:**
  - `/home/antigravity/AI Video Editor/puzzle-01-pencil/theme.css`
  - `/home/antigravity/AI Video Editor/puzzle-01-pencil/layout.css`
  - `/home/antigravity/AI Video Editor/puzzle-01-pencil/primitives.js`
- **Workspace root:** `/home/antigravity/AI Video Editor/` (final exports go to `export/`).

## 3. Visual System & Locked Semantic Color Meaning (White Paper + Black Pencil)
- **Paper Canvas:** Warm `#F7F4EE` drafting paper with faint dot grid & organic grain (`≤ 8%` opacity).
- **Graphite Linework:** `#1C1D20` with subtle `#pencil-tooth` SVG turbulence filter (`scale: 1.35`).
- **Locked semantic accents** (consistent across every puzzle so returning viewers read diagrams instantaneously):
  - **Cobalt Blue (`#2563EB`):** Option A / Primary variable / Empty or baseline states
  - **Amber / Ochre (`#D97706`):** Option B / Target object / Active counter / Primary heat or bullet accent
  - **Crimson Red (`#DC2626`):** Wrong intuition / Hazard / Clicked chamber / Strikethroughs
  - **Forest Green (`#15803D`):** Solved / Safe / Optimal state / Follow checkmark
  - **Impact Cut Frame (optional dramatic beat):** Pure Matte Black (`#0A0A0C`) with crisp white italic serif text + decaying X/Y screen shake (`~0.25s`)
- **Fonts (HyperFrames auto-resolved — 0 lint errors):**
  - Serif display/math: `"EB Garamond", "Liberation Serif", Georgia, serif`
  - Body/captions: `"Inter", "Liberation Sans", sans-serif`
  - Mono badges/labels: `"JetBrains Mono", "Liberation Mono", monospace`
  - *Never use unmapped OS fonts like `Bitstream Charter`.*
- **Fractions:** ALWAYS render real stacked vertical fractions (`.frac-stack` with `.num`, animated `.bar`, `.den`), never inline slashes (`"2/6"`) in main math displays.

## 4. Strict Spacing, Geometry & Empty-State Guardrails (`1080 × 1920`)
- **Strict `X = 540` center lock:** Keep horizontal center lock across every scene and transform origin. Never combine translate + scale + rotate on one SVG node; always use 3 nested wrappers:
  1. `#hero-pos` — pure translate `(540, Y)`
  2. `#hero-scale` — pure scale around local `(0, 0)` with `svgOrigin: "0 0"`
  3. `#hero-rotor` — pure rotation around local `(0, 0)` with `svgOrigin: "0 0"`
- **Fixed vertical bands:**
  - Header block (`PUZZLE XX` badge + title): `Y = 90–225 px`
  - Minimum `48 px` vertical gap between header and diagram stage
  - Pointer triangle (`▼`): centered at `X = 540`, `24–30 px` **outside/above** the rim (never inside; fade out during extreme close-up zooms)
  - Radial labels: sit outside shapes (`cylinder_radius + 46 px`)
  - Outer arcs & curved arrows: sit outside labels (`cylinder_radius + 92 px`)
  - Minimum `56 px` gap above the math/logic panel (`Y = 1030–1500 px`)
  - Subtitle pill: `Y = 1580–1740 px` (bottom `180 px` completely empty for Reels/Shorts UI safe zone)
- **No empty placeholder cards:** Never display an empty rounded container waiting for rows — reveal and grow the container smoothly as Row 1 enters.
- **SVG Layering & Arrowheads:**
  - Place fixed indicator overlays (e.g., red clicked-chamber ring) **after** `#hero-rotor` in SVG DOM order so they render visibly on top.
  - Compute curved arrowheads mathematically along the **exact arc endpoint tangent** (`arrowheadPath`) so arrowheads never float detached.

## 5. Anti-Scroll Motion Rule (Zero Static Holds > 2.5s)
Never leave the hero diagram visually frozen for more than **2.5 seconds** during narration:
- **Opening build:** Always draw the outer boundary stroke first (`0% → 100%`, closed), then interior elements sequentially with short stagger.
- **Tension / setup beats:** Slow continuous camera push (`1.00 → 1.06`) or subtle heartbeat glow pulse on key objects while constraints are read.
- **Randomization / state changes:** Hide sensitive states during spins/shuffles/flips, use cubic ease-out deceleration, and add a crisp close-up or impact cut on pivotal reveals.
- **Loading bullets / objects:** When the VO introduces items (e.g., `"two bullets"`), load them sequentially in `~1s` total scaling **big → normal** (`2.35 → 1.0`) and **light → dark** (`brightness(1.85) saturate(0.55) → brightness(1) saturate(1)`) as if dropping from close to the camera.
- **Live proof stepping:** ALWAYS animate the hero diagram in sync with each row of a table or timeline (moving highlight ring, flashing cell, progressive stroke draw). Never leave the hero frozen while text updates below.
- **Strikethrough dismissal:** Draw the crimson strikethrough left-to-right AND simultaneously dim the entire dismissed pill/container to `0.30` opacity.
- **Both CTA cards:** Ambient expanding ring pulse every `~1.4s` + subtle `"+"` badge scale breathe until it bounce-morphs into the green checkmark on `"follow"`.

## 6. Audio, Whisper & SFX Workflow
1. Extract lossless original audio: `ffmpeg -y -i ref.mp4 -vn -c:a copy audio/original.aac`
2. Extract 16kHz mono WAV for Whisper: `ffmpeg -y -i ref.mp4 -vn -ac 1 -ar 16000 audio/transcript_16k.wav`
3. Transcribe with exact word timestamps: `~/.local/bin/whisper audio/transcript_16k.wav --model base --language en --word_timestamps True --output_format json --output_dir audio`
4. Scan WAV peaks in Python to lock visual cuts/shakes to exact SFX transients (click, spin, follow ding).
5. When adding subtle extra SFX (e.g., bullet-load drop/seat clicks), either fetch CC0 clips via Openverse API (`https://api.openverse.org/v1/audio/?q=...&license=cc0`) or synthesize clean metallic transients in Python and mix subtly with FFmpeg `amix=inputs=2:duration=first:normalize=0`. Never alter voiceover pacing or trim silences.

## 7. HyperFrames + GSAP Guardrails & Pre-Render QA
- Register `window.__timelines[compositionId] = tl`.
- Wire `onUpdate: () => updateCaptions(tl.time())` inside `gsap.timeline({ paused: true, onUpdate })` so captions sync on every runtime seek.
- Add `immediateRender: false` to every `tl.fromTo` except the earliest-positioned one.
- Avoid CSS `transform` on elements animated by GSAP (use `gsap.set(..., { yPercent, scaleX })`).
- Run `hyperframes lint` (must be `0 error(s)`) and `hyperframes snapshot --at <key_timestamps>`, then visually inspect `contact-sheet.jpg` with `view_file` before running `hyperframes render -f 30`.

## 8. Automated Post-Render Motion Audit (Before Delivering MP4)
Before declaring the rendered MP4 done, run a quick frame-diff check on the hero stage:
- Sample at `2 fps`, downscale to `180×320` grayscale, crop out the bottom caption strip (`y < 250`).
- Compute mean absolute frame difference between consecutive frames.
- Flag any static hero stretch `>= 2.5s` where `diff < 0.08`.
- **Target:** `< 35%` total frozen hero time and **zero** stretches longer than `2.5–3.0s`. If any long freeze is found, add purposeful micro-motion before final export.

## 9. Final Delivery Format
Always mux the video and audio losslessly:
```bash
ffmpeg -y -i render-silent.mp4 -i audio_track.m4a -c:v copy -c:a copy -shortest "/home/antigravity/AI Video Editor/export/<slug>.mp4"
```
Always highlight the finished MP4 link with emojis so the user immediately sees where to click:
`👉 🎬 **[CLICK HERE to open <filename>.mp4](file:///home/antigravity/AI%20Video%20Editor/export/<filename>.mp4)** ⬅️`