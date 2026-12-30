---
name: still-outsmarted
description: Build 9:16 vertical White Paper + Black Pencil puzzle reels for @still_outsmarted using HyperFrames, GSAP, FFmpeg, and Whisper. Full style spec, procedural SVG/SFX asset creation playbook, pre-build brief, distinct prop silhouette checks, determinism guardrails, anti-scroll motion rules, and automated 2fps motion audit.
---
# @still_outsmarted Puzzle Reel Pipeline

Follow this workflow to plan, direct, build, and verify crisp, retention-optimized `1080 × 1920` (`30 fps`) vertical puzzle reels for **@still_outsmarted** autonomously from a single reference video — aiming for **1–2 renders max** (Puzzle 01 took 6; Puzzle 27 took 3).

---

## 1. Mandatory Pre-Build Brief & Reference Inspection
Before writing any animation code:
1. **Download & probe** the reference video (`ffprobe` for exact duration, resolution, fps, audio sample rate).
2. **Extract contact sheet** (`fps=1/5,scale=270:480,tile=5x5`) to study pacing and scene order.
3. **Extract full-resolution PNG frames** (`ffmpeg -ss <t> -i ref.mp4 -frames:v 1 frame.png`) whenever multiple props, ropes, shapes, or diagrams appear together! *Lesson from Puzzle 27:* small tiles hide subtle silhouette differences (e.g., Rope 1 thin→thick vs Rope 2 thick→thin→thick hourglass). Match every distinct prop silhouette and align tint washes/brackets mathematically to its exact feature breakpoint.
4. **Transcribe with word-level timestamps** (Whisper) and detect audio transients in Python.
5. **Write a brief scene map** covering:
   - **Core trick:** why the obvious naive intuition fails
   - **Exact state transitions and math proof**
   - **The 6-beat retention arc** (locked to exact Whisper timestamps, not estimates):
     1. **Hook** (`0–5s`)
     2. **Constraint Setup** (`5–25s`)
     3. **Mid-Video Comment/Follow CTA** (`25–35s`)
     4. **Wrong Intuition + Strikethrough** (`35–55s`)
     5. **Core Reframe + Step-by-Step Live Visual Proof** (`55–110s`)
     6. **Exact Payoff Equation/Comparison + Closing Loop CTA** (last `10–15s`)

---

## 2. Brand & Reusable Assets
- **Handle:** `@still_outsmarted`
- **Logo:** `/home/antigravity/AI Video Editor/puzzle-01-pencil/logo.png` — copy into every new project folder as `./logo.png` (note: HyperFrames prints a harmless warning about `3.7 MB > 2 MB` inline limit; local renders load `./logo.png` fine).
- **Starter template files to copy & adapt:**
  - `/home/antigravity/AI Video Editor/puzzle-01-pencil/theme.css`
  - `/home/antigravity/AI Video Editor/puzzle-01-pencil/layout.css`
  - `/home/antigravity/AI Video Editor/puzzle-01-pencil/primitives.js` (circular/radial diagrams, hatch patterns, tangent-aligned curved arrows, bullet caps)
  - `/home/antigravity/AI Video Editor/puzzle-27/primitives.js` (parametric wavy ropes, clip-path burn/ash trails, flickering flames, sparks, curly brackets, lighter/clock/watch/phone icons)
- **Workspace root:** `/home/antigravity/AI Video Editor/` (final exports go to `export/`).
- **GitHub repo:** `https://github.com/jithujsam/still-outsmarted-reels`

---

## 3. Detailed Visual Style System (White Paper + Black Pencil)

### Paper Canvas & Tactile Textures
- **Background fill:** `radial-gradient(circle at 50% 42%, #FAF8F3 0%, #F7F4EE 58%, #ECE6D9 100%)`
- **Drafting dot grid (`#draft-dots`):** `44×44` SVG pattern, `<circle cx="22" cy="22" r="1.15" fill="#1C1D20" opacity="0.075" />`
- **Paper grain (`#grain-filter`):** `<feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" seed="11" />` + `<feColorMatrix type="saturate" values="0" />` on a full-canvas `<rect opacity="0.036" />` (`≤ 8%` total texture opacity).
- **Pencil tooth filter (`#pencil-tooth`):** `<feTurbulence type="fractalNoise" baseFrequency="0.055" numOctaves="2" seed="7" result="noise" />` + `<feDisplacementMap in="SourceGraphic" in2="noise" scale="1.2–1.35" />` — crisp graphite edge, never messy scribbles.
- **Linework:** `#1C1D20` graphite; `3.2–3.5 px` outer contours, `2.0–2.6 px` inner strokes, `1.1 px` optional faint double-stroke ghost ring (`opacity: 0.24`).
- **Tactile card shadows:** Hard offset editorial paper shadows (`3px 4px 0 rgba(28, 29, 32, 0.12)` or `4px 5px 0 rgba(28, 29, 32, 0.12)`), never blurry dark-mode glows.
- **Card surface:** `#FDFBF7` with `1.5–2.8 px solid #1C1D20` border.

### Locked Semantic Color Palette
Use consistently across every puzzle so returning viewers read diagrams instantaneously:
- **Cobalt Blue (`#2563EB`, soft `rgba(37, 99, 235, 0.12)`):** Option A / Primary variable / Empty or baseline states / `"fast"` / first 30m segment
- **Amber / Ochre (`#D97706`, soft `rgba(217, 119, 6, 0.16)`):** Option B / Target object / Active counter / Bullets / Active flames / `"slow"` / remaining 30m
- **Crimson Red (`#DC2626`, soft `rgba(220, 38, 38, 0.14)`):** Wrong intuition / Hazard / Clicked chamber / Crossed-out icons / Strikethroughs / `"≠"`
- **Forest Green (`#15803D`, soft `rgba(21, 128, 61, 0.13)`):** Solved / Safe / Optimal state / Final 15m segment / Follow checkmark
- **Impact Cut Frame (optional dramatic beat):** Pure Matte Black (`#0A0A0C`) with crisp `#F7F4EE` italic serif text + expanding white flash ring + decaying X/Y shake (`~0.25s`, e.g., `±22px → 0`).

### Colored-Pencil Hatch Patterns (`<pattern>`)
- **Amber hatch (`hatch-amber`):** `8×8`, rotated `42°`, `rgba(217, 119, 6, 0.24)` base + `2.4px` `#D97706` strokes (`0.6` opacity).
- **Red hatch (`hatch-red`):** `9×9`, rotated `-40°`, `rgba(220, 38, 38, 0.14)` base + `1.6px` `#DC2626` strokes (`0.45` opacity).
- **Cobalt hatch (`hatch-cobalt`):** `10×10`, rotated `45°`, `rgba(37, 99, 235, 0.10)` base + `1.3px` `#2563EB` strokes (`0.28` opacity).
- **Diagonal pencil fill:** Parallel `1.6px` `#1C1D20` strokes spaced `15px` apart (`opacity: 0.75`), clipped inside the prop's exact contour `<clipPath>`.

### Typography (HyperFrames Auto-Resolved — 0 Lint Errors)
- **Serif display & math (`--font-serif`):** `"EB Garamond", "Liberation Serif", Georgia, serif`
- **Body & captions (`--font-sans`):** `"Inter", "Liberation Sans", sans-serif`
- **Mono badges, ticks & labels (`--font-mono`):** `"JetBrains Mono", "Liberation Mono", monospace`
- *Never use unmapped OS fonts like `Bitstream Charter` (causes lint error).*
- **Fractions:** ALWAYS render real stacked vertical fractions (`.frac-stack` with `.num`, animated left-to-right `.bar`, `.den`), never inline slashes (`"2/6"`) in main math displays.

### Caption Pill & CTA Card Specs
- **Caption Pill (`#caption-pill`):** Centered inside `Y = 1580–1740 px`, `max-width: 900px`, `padding: 18px 28px`, `border-radius: 16px`, `background: #FDFBF7`, `border: 1.5px solid #1C1D20`, `font-size: 32px`, `font-weight: 700`, `line-height: 1.28`, shadow `3px 4px 0 rgba(28, 29, 32, 0.14)`. Hide during matte-black impact cut frames.
- **CTA Cards (Mid-Video & Closing Loop):** Header and hero hidden. Centered `244×244` circular frame (`border: 4px solid #1C1D20`, `background: #FDFBF7`, `overflow: visible`, shadow `4px 6px 0 rgba(28, 29, 32, 0.12)`) containing `./logo.png` (`border-radius: 999px; object-fit: cover`). Bottom rim crimson `#DC2626` `74×74` `"+"` badge (`border: 4px solid #F7F4EE`) bounce-morphs into forest green `#15803D` `"✓"` on `"follow"`. Below ring: `@still_outsmarted` (`32px JetBrains Mono bold`) + subtitle (`36–38px EB Garamond muted`: `"Follow for more puzzles"` / `"Like & follow for more"`). Ambient expanding ring pulse every `~1.4s` + `"+"` scale breathe (`1.0 ↔ 1.12`). Fade cleanly to `#F7F4EE` over final `0.6s`.

---

## 4. Procedural Asset Creation Playbook (SVG Props, Icons & SFX)
Build **every** visual asset from clean, parameterized flat-vector SVG primitives in `primitives.js` (never stock images or photorealism) so assets scale infinitely at `1080×1920`, animate smoothly with GSAP, and match the drafting-paper pencil aesthetic automatically:

1. **Multi-Layer Hand-Drawn Prop Formula:**
   - **Fill layer:** Soft cream `#FDFBF7` (or `#F7F4EE`) so props separate cleanly from the drafting dot grid.
   - **Semantic wash layer (optional):** Translucent cobalt/amber/red tint clipped inside the prop contour, aligned mathematically to the exact feature breakpoint.
   - **Hatch texture layer:** Diagonal pencil strokes (`<pattern>` or clipped `<line>` array) for tactile illustrated depth.
   - **Main graphite contour:** `#1C1D20` stroke (`3.2–3.5px`), `stroke-linecap="round"`, `stroke-linejoin="round"`, with `filter="url(#pencil-tooth)"` and pre-measured `stroke-dasharray`/`stroke-dashoffset` for clockwise `0% → 100%` draw-on animations.
   - **Optional sheen/ghost:** Tiny `#FEF3C7` highlight arc (`opacity: 0.75`) on brass/amber caps, or faint `1.1px` double-stroke ghost ring (`opacity: 0.24`) on outer rims.
2. **Parametric Distinct Silhouettes (When Multiple Props Exist):**
   - Pass a **shape profile function** (e.g., `thicknessFn(u)` for ropes, `angle` arrays for gears/chambers, `faceValue` for dice/cards) into a shared builder rather than cloning identical paths!
   - Sample `48–56` points along `u ∈ [0, 1]` with subtle organic `Math.sin(...)` micro-variation so lines feel drafted, not rigid CAD rectangles.
   - Example (Puzzle 27): Rope 1 uses a sigmoid flare (`thin → thick` around `u = 0.53`); Rope 2 uses a Gaussian pinch (`thick → thin middle → thick` hourglass centered at `u = 0.49`).
3. **Tangent-Aligned Curved Arrows (`arrowheadPath`):**
   - Never hard-code arrowhead polygon points! Compute the tip and wings directly from the arc endpoint angle `endDeg`, circle radius `r`, unit tangent `(-sin θ, cos θ)` (CW) or `(sin θ, -cos θ)` (CCW), and radial normal `(cos θ, sin θ)` so arrowheads sit **flush** on the curve.
4. **Curly Brackets & Callouts (`buildBracket`):**
   - Build symmetric SVG quadratic-Bézier brackets (`M x1 y ... Q mid y+18, mid y+26 ...`) parameterized by `(x1, x2, y, color, text)` so every bracket spans exact prop segments cleanly.
5. **Organic Secondary Props & Effects (Anchored at Local `(0, 0)`):**
   - **Layered flames:** Soft radial amber halo ellipse + `#D97706` outer contour (`#1C1D20` outline) + `#FDE68A` inner core, driven deterministically by `sin/cos` harmonics of `tl.time()`.
   - **Sparks / ember bursts:** Circle ring + `6` radial lines expanding via `scale: 0.4 → 1.7` and `opacity: 0.95 → 0`.
   - **Tactile pencil icons** (lighter, clock, watch, phone, coin, lock, switch): Simple rounded `<rect>` + `<circle>` + `<line>` primitives (`#FDFBF7` fill, `#1C1D20` `3px` stroke, `#ECE6D9` muted secondary fills, `#D97706` tiny focal accents). Add optional draw-on crimson diagonal `<line>` slashes (`stroke-dasharray="160"`) for `"no clock / no watch / no phone"` constraints.
   - **Dynamic reveal/wipe (`<clipPath>`):** Animate clip `<rect>` position/width inside `onUpdate` + `__seekTo`, pair with a dashed charcoal ash/guide line underneath, and hide `body` (`opacity: 0`) when `w <= 2`.
6. **Procedural / CC0 Sound Effect Assets:**
   - First extract lossless audio (`audio/original.aac`) — keep VO and existing SFX 100% untouched.
   - If a new animation beat needs a crisp foley hit (e.g., bullet-load seat click, spark pop, pencil scratch):
     - **Option A (CC0 recordings):** Search Openverse API (`https://api.openverse.org/v1/audio/?q=<query>&license=cc0`), verify license on source page, download short clip.
     - **Option B (Python synthesis):** Build clean `44.1 kHz` mono WAV transients using `wave`/`struct`/`math` (e.g., short descending filtered noise whoosh + damped metallic sine harmonics `240 / 1680 / 3420 Hz` for brass-into-steel clicks).
     - Mix subtly onto the original track with `ffmpeg ... amix=inputs=2:duration=first:dropout_transition=0:normalize=0`.
7. **Reuse Checklist for New Puzzles (e.g., 18, 25, 26):**
   - Put all new puzzle-specific SVG builders inside `puzzle-XX/primitives.js` using clean local `(0, 0)` coordinates and returning `{ group, setState, ... }` handles.
   - Promote generally useful primitives (brackets, flames, icons, arrows, stacked fractions, hatch patterns) back into `templates/` inside `still-outsmarted-reels` so every future puzzle builds faster.

---

## 5. Strict Spacing, Geometry & Empty-State Guardrails (`1080 × 1920`)
- **Strict `X = 540` center lock:** Never combine translate + scale + rotate on one SVG node. Always use 3 nested wrappers:
  1. `#hero-pos` — pure translate `(540, Y)`
  2. `#hero-scale` — pure scale around local `(0, 0)` with `svgOrigin: "0 0"`
  3. `#hero-rotor` — pure rotation around local `(0, 0)` with `svgOrigin: "0 0"`
- **Fixed vertical bands:**
  - Header block (`PUZZLE XX` pill + title `56px` serif uppercase): `Y = 90–225 px`
  - Minimum `48 px` vertical gap between header and diagram stage
  - Pointers (`▼`): centered at `X = 540`, `24–30 px` **outside/above** the rim (fade out during extreme close-up zooms)
  - Radial labels: `cylinder_radius + 46 px`
  - Outer arcs & curved arrows: `cylinder_radius + 92 px` (outside all numbers)
  - Labels above flickering/active objects (e.g., `"FIRST ROPE"` / `"SECOND ROPE"`): keep `y: -96` or higher so flame tips never touch letters
  - Minimum `56 px` gap above Math/Logic panel (`Y = 1030–1500 px`, `1090–1490 px` for taller hero diagrams)
  - Subtitle pill: `Y = 1580–1740 px` (bottom `180 px` completely empty for Reels/Shorts UI safe zone)
- **Snug pill containers:** Never apply `background`/`border`/`padding` directly to `.math-row` (`left: 0; right: 0`) — wrap inside a `display: inline-flex` inner pill div (e.g., `.proof-pill`).
- **Asymmetric timeline ticks:** Never put `"minutes"` at `left: 50%` when the bar split is asymmetric (e.g., `0 — 30 — 45`, where `30` is at `66.7%`); center it between `0` and the first major tick (`253px` on a `760px` bar).
- **No empty placeholder cards:** Never display an empty rounded container waiting for rows — reveal the card smoothly as Row 1 enters.
- **SVG layering & cleanup:**
  - Place fixed indicator overlays (e.g., crimson clicked-chamber ring) **after** `#hero-rotor` in SVG DOM order so they render visibly on top of opaque fills.
  - Clear dotted ash trails / guide lines when replacement labels (`"30 minutes"`, `"15 minutes"`) appear.

---

## 6. Anti-Scroll Motion Rule (Zero Static Holds > 2.5s)
Never leave the hero diagram visually frozen for more than **2.5 seconds** during narration:
- **Opening build:** Draw outer boundary stroke first (`0% → 100%`, closed), then interior elements sequentially with short stagger (`0.2–0.3s`).
- **Tension / setup beats:** Slow continuous camera push (`1.00 → 1.04–1.08`) or heartbeat glow pulse (`1.00 ↔ 1.06`) on key objects while constraints are read.
- **Camera-drop loading:** When introducing objects (e.g., `"two bullets"`), load sequentially in `~1s` total scaling **big → normal** (`2.35 → 1.0`) and **light → dark** (`brightness(1.85) saturate(0.55) → brightness(1) saturate(1)`).
- **Randomization / state changes:** Hide sensitive states during spins/shuffles/flips, use cubic ease-out deceleration (`900°`–`1080°`), physically land in a shifted orientation when proving randomness, and add a crisp close-up or matte-black impact cut on pivotal reveals.
- **Live proof stepping:** ALWAYS animate the hero diagram in sync with each row of a table or timeline bar (moving highlight ring, flashing cell, live rope burn + synchronized bar fill).
- **Strikethrough dismissal:** Draw crimson strikethrough left-to-right AND simultaneously dim the entire dismissed pill/container to `0.30` opacity.
- **Important motion-audit insight from Puzzle 27:** A tiny localized flicker alone (e.g., a `15px` flame) covers `< 0.5%` of the frame and can score `< 0.08` mean abs diff! During any narration hold `> 2s`, always add **one subtle macro motion**: slow camera scale drift (`1.00 ↔ 1.035`), gentle bar/pill breathe (`1.00 ↔ 1.04`), early subtle burn/progress, or preview entrance of the next prop on cue.

---

## 7. Audio, Whisper & SFX Workflow
1. Extract lossless original audio: `ffmpeg -y -i ref.mp4 -vn -c:a copy audio/original.aac`
2. Extract 16kHz mono WAV for Whisper: `ffmpeg -y -i ref.mp4 -vn -ac 1 -ar 16000 audio/transcript_16k.wav`
3. Transcribe with word timestamps: `~/.local/bin/whisper audio/transcript_16k.wav --model base --language en --word_timestamps True --output_format json --output_dir audio`
4. Scan WAV peaks in Python to lock visual cuts/shakes to exact SFX transients (e.g., click, spin, follow ding).
5. Mix any optional extra CC0/synthesized SFX subtly using FFmpeg `amix=inputs=2:duration=first:normalize=0`. Never alter voiceover pacing or trim silences.

---

## 8. HyperFrames + GSAP Guardrails & Deterministic Seeking
- Register `window.__timelines[compositionId] = tl`.
- **Never rely on `onComplete` inside `tl.set()`** for clip-path/SVG state updates — HyperFrames seeks randomly/backward during rendering. Put all procedural state syncs (captions, flame flicker, clip-path `setBurn`) as pure deterministic updates inside **both** `gsap.timeline({ paused: true, onUpdate })` AND `window.__seekTo(t)`.
- **Avoid `scale` tweens with `svgOrigin` on `<text>` elements** inside transformed `<g>` groups (can jump visually onto the header in headless Chrome) — use `attr: { opacity }` pulses instead or wrap `<text>` in its own centered `<g>`.
- Add `immediateRender: false` to every `tl.fromTo` except the earliest-positioned one.
- **Avoid CSS `transform`** (even `transform: scaleX(0)`) on any element animated by GSAP — initialize exclusively via `gsap.set`.
- **SVG text visibility toggles:** Prefer `attr: { opacity: "0" | "1" }` consistently when toggling child `<text>` inside an animated `<g>` so states never fight CSS vs SVG attributes.
- Note: `hyperframes render` must run with `Cwd` set to the composition folder containing `index.html`.

---

## 9. Pre-Render QA & Automated Post-Render Motion Audit
1. **Lint:** `hyperframes lint` (must be `0 error(s)`).
2. **Snapshot QA:** `hyperframes snapshot --at <key_timestamps>` across **every** scene & transition (split into 2 calls for long videos) and visually inspect every `contact-sheet.jpg` with `view_file` for overlaps, slivers, alignment, font mapping, and silhouette accuracy.
3. **Render & lossless mux:**
   ```bash
   hyperframes render -f 30 -o render-silent.mp4
   ffmpeg -y -i render-silent.mp4 -i audio/original.aac -c:v copy -c:a copy -shortest "/home/antigravity/AI Video Editor/export/<slug>.mp4"
   ```
4. **Automated `2 fps` Motion Audit (mandatory before delivery):**
   - Sample at `2 fps`, downscale to `180×320` grayscale, crop out bottom caption strip (`y < 250`).
   - Compute mean absolute frame difference between consecutive frames.
   - Flag any static hero stretch `>= 2.5s` where `diff < 0.08`.
   - **Target:** `< 35%` total frozen hero time AND **`0` static stretches `>= 2.5s`**. (If any stretch is flagged, add subtle macro motion and re-render before delivering.)

---

## 10. Final Delivery Format
Always highlight the finished MP4 link with emojis so the user immediately sees where to click:
`👉 🎬 **[CLICK HERE to open <filename>.mp4](file:///home/antigravity/AI%20Video%20Editor/export/<filename>.mp4)** ⬅️`
Include exact path, resolution/fps/duration/size, audio details, lint result, and motion audit score.