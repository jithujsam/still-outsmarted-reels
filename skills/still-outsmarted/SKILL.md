---
name: still-outsmarted
description: Build 9:16 vertical White Paper + Black Pencil puzzle reels for @still_outsmarted using HyperFrames, GSAP, FFmpeg, and Whisper. Full style spec, procedural SVG/SFX asset creation playbook, two-phase storyboard gate, deterministic render(t) pattern, raised caption safe zone, anti-scroll motion rules, and automated 2fps motion audit.
---
# @still_outsmarted Puzzle Reel Pipeline

Follow this workflow to plan, direct, build, and verify crisp, retention-optimized `1080 × 1920` (`30 fps`) vertical puzzle reels for **@still_outsmarted** autonomously from a reference video or voiceover — built to **one-shot** every new reel (Puzzle 01: 6 renders → Puzzle 27: 3 renders → Puzzle 02: **1 render, `3.6%` frozen time**).

---

## 1. Two-Phase Execution Gate & Pre-Build Brief
Always inspect audio/video first before animating:
1. **Check `PUZZLES.md` first** to confirm the next unused `Puzzle #` and `Header Pill` (never reuse or misnumber a posted reel).
2. **Download & probe** the reference video or voiceover (`ffprobe` for exact duration, resolution, fps, sample rate, channels).
3. **If a reference video is given:** extract a contact sheet (`fps=1/5,scale=270:480,tile=5x5`) AND full-resolution PNG frames (`ffmpeg -ss <t> -i ref.mp4 -frames:v 1 frame.png`) whenever multiple props appear together so subtle silhouette differences are never missed (e.g., Puzzle 27 Rope 1 `thin→thick` vs Rope 2 `thick→thin→thick` hourglass).
4. **Transcribe with word-level timestamps** (Whisper) and scan audio peaks in Python to lock key cuts/SFX to exact transients. Fix any obvious Whisper mishearings in caption text (e.g., `"Summer facing"` → `"Some are facing"`).
5. **Write a brief scene map** covering:
   - **Core trick:** why naive intuition fails
   - **Exact state transitions and math proof** (verify branch outcomes mathematically — e.g., flipping 1U+1D adjacent forces 2U opposite + 2D opposite!)
   - **The 6-beat retention arc** locked to exact Whisper timestamps:
     1. **Hook** (`0–5s`) — `1.0x` pacing; optional full-card editorial image used in Scene 1 only
     2. **Constraint Setup** (`5–25s`) — `1.0x` pacing
     3. **Mid-Video Pause** (`25–35s`) — short clean deadpan **`PAUSE TO SOLVE`** beat only (**NO comment-begging, NO follow requests**)
     4. **Wrong Intuition + Crimson Strikethrough** (`35–55s`)
     5. **Core Reframe + Step-by-Step Live Visual Proof** (`55–110s`) — use side-by-side symmetrical mini-tables (`X = 295` & `X = 785`, `scale: 0.56`) for any Case A vs Case B branch split; add **`+0.5–0.8s` breathing holds *only* on dense proof/split beats** (never apply a uniform `0.9x` stretch)
     6. **Exact Payoff + Clean Outro** (last `10–15s`) — `1.0x` pacing; **NO follow requests anywhere** (no mid-video or outro `"follow for more"`)
6. **Phase 1 → Approval → Phase 2 (when requested):** Build the SVG assets + deterministic scene switcher, run `hyperframes lint`, snapshot every scene & branch into contact sheets, verify math/clearances, and pause for approval before rendering the full animated MP4.

---

## 2. Brand & Reusable Assets
- **Handle:** `@still_outsmarted`
- **GitHub Repo (Single Source of Truth):** `https://github.com/jithujsam/still-outsmarted-reels`
- **Logo:** `templates/logo.png` (copy into each project folder as `./logo.png`). *Note: HyperFrames logs a harmless warning about `3.7 MB > 2 MB` inline limit; local renders load `./logo.png` cleanly.*
- **Starter templates in repo `templates/`:**
  - `theme.css` — White Paper + Black Pencil color & font tokens
  - `layout.css` — Fixed 4-band layout with **raised caption bar (`Y: 1455–1605 px`)**
  - `primitives.js` — Circular/radial diagrams, hatch patterns, tangent-aligned curved arrows, bullet caps
  - `rope-primitives.js` — Parametric wavy ropes, clip-path burn/ash trails, flickering flames, sparks, curly brackets, lighter/clock/watch/phone icons
  - `glass-primitives.js` — Top-down turntable, square-corner `U`/`D`/`?` glasses, blindfold icon, desk bell with soundwaves, crimson spin arrows, symmetrical split mini-tables
- **Workspace root:** `/home/antigravity/AI Video Editor/` (final exports go to `export/`).

---

## 3. Detailed Visual Style System (White Paper + Black Pencil)

### Paper Canvas & Tactile Textures
- **Background fill:** `radial-gradient(circle at 50% 42%, #FAF8F3 0%, #F7F4EE 58%, #ECE6D9 100%)`
- **Drafting dot grid (`#draft-dots`):** `44×44` SVG pattern, `<circle cx="22" cy="22" r="1.15" fill="#1C1D20" opacity="0.075" />`
- **Paper grain (`#grain-filter`):** `<feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" seed="11" />` + `<feColorMatrix type="saturate" values="0" />` on a full-canvas `<rect opacity="0.036" />` (`≤ 8%` total texture opacity).
- **Pencil tooth filter (`#pencil-tooth`):** `<feTurbulence type="fractalNoise" baseFrequency="0.052–0.055" numOctaves="2" seed="7–9" result="noise" />` + `<feDisplacementMap in="SourceGraphic" in2="noise" scale="1.2–1.35" />`
- **Linework:** `#1C1D20` graphite; `3.2–4.0 px` outer contours, `2.0–2.8 px` inner strokes, `1.1–1.2 px` faint double-stroke/groove rings (`opacity: 0.24`).
- **Card surface & shadows:** `#FDFBF7`, `1.5–2.8 px solid #1C1D20` border, hard offset editorial shadows (`3px 4px 0 rgba(28, 29, 32, 0.12)`).

### Locked Semantic Color Palette
- **Cobalt Blue (`#2563EB`, soft `rgba(37, 99, 235, 0.12)`):** Option A / Primary variable / Empty or `U` (UP) states / `"fast"` / first 30m segment
- **Amber / Ochre (`#D97706`, soft `rgba(217, 119, 6, 0.16)`):** Option B / Target object / `D` (DOWN) states / Bullets / Flames / `"slow"` / remaining 30m
- **Crimson Red (`#DC2626`, soft `rgba(220, 38, 38, 0.14)`):** Wrong intuition / Table spin warning / Hazard / Clicked chamber / Crossed-out icons / Strikethroughs / `"≠"`
- **Forest Green (`#15803D`, soft `rgba(21, 128, 61, 0.13)`):** Solved / Safe / All-match win / Bell ring / Final 15m / Follow checkmark
- **Impact Cut Frame (optional):** Pure Matte Black (`#0A0A0C`) with crisp `#F7F4EE` italic serif text + expanding white flash ring + decaying X/Y shake (`~0.25s`).

### Colored-Pencil Hatch Patterns (`<pattern>`)
- **Amber (`hatch-amber`):** `8×8`, rotated `42°`, `rgba(217, 119, 6, 0.22–0.24)` + `2.0–2.4px` `#D97706` lines
- **Red (`hatch-red`):** `9×9`, rotated `-40°`, `rgba(220, 38, 38, 0.14)` + `1.6px` `#DC2626` lines
- **Cobalt (`hatch-cobalt`):** `10×10`, rotated `±45°`, `rgba(37, 99, 235, 0.09–0.10)` + `1.3px` `#2563EB` lines
- **Green (`hatch-green`):** `9×9`, rotated `40°`, `rgba(21, 128, 61, 0.14)` + `1.6px` `#15803D` lines

### Typography (HyperFrames Auto-Resolved — 0 Lint Errors)
- **Serif display & math:** `"EB Garamond", "Liberation Serif", Georgia, serif`
- **Body & captions:** `"Inter", "Liberation Sans", sans-serif`
- **Mono badges, ticks & labels:** `"JetBrains Mono", "Liberation Mono", monospace`
- *Never use unmapped OS fonts like `Bitstream Charter`.*
- **Fractions:** Always render real stacked vertical fractions (`.frac-stack` with `.num`, `.bar`, `.den`), never inline slashes (`"2/6"`).

### Raised Caption Pill & CTA Card Specs
- **Caption Pill (`#caption-pill`):** Centered inside **raised `#caption-zone` at `Y = 1455–1605 px`** (keeps bottom `315 px` clear for Reels/Shorts UI while leaving `≥ 55–90 px` open paper below `#math-panel`!). `max-width: 900px`, `padding: 18px 28px`, `border-radius: 16px`, `background: #FDFBF7`, `border: 1.5px solid #1C1D20`, `font-size: 32px`, `font-weight: 700`, shadow `3px 4px 0 rgba(28, 29, 32, 0.14)`. Hide during matte-black impact cuts.
- **CTA Card (`@still_outsmarted`):** Header & hero hidden. Centered `244×244` circular frame (`border: 4px solid #1C1D20`, `background: #FDFBF7`, `overflow: visible`) containing `./logo.png`. Bottom rim crimson `#DC2626` `74×74` `"+"` badge bounce-morphs into forest green `#15803D` `"✓"` on `"follow"`. Handle `@still_outsmarted` (`32px JetBrains Mono bold`) + subtitle (`36–38px EB Garamond muted`). Expanding ambient ring every `~1.4s` + `"+"` breathe. Fade cleanly to `#F7F4EE` over final `0.6s`.

---

## 4. Procedural Asset Creation Playbook
1. **Multi-layer hand-drawn prop formula:** `#FDFBF7` fill → clipped semantic tint wash → diagonal pencil hatch → `#1C1D20` contour with `#pencil-tooth` + pre-measured `stroke-dasharray` draw-on → optional sheen/ghost stroke.
2. **Parametric distinct silhouettes:** Pass a profile function (e.g., `thicknessFn(u)` for ropes) instead of cloning identical shapes.
3. **Tangent-aligned curved arrowheads (`arrowheadPath`):** Compute tip & wings directly from arc endpoint angle `endDeg`, radius `r`, unit tangent, and radial normal so arrowheads never float detached.
4. **Curly brackets & icons:** Symmetric quadratic-Bézier brackets (`buildBracket`), layered deterministic flames, radial spark bursts, simple flat-vector pencil icons with draw-on crimson slashes, and `<clipPath>` wipes hiding `body` when `w <= 2`.
5. **Symmetrical split-branch mini-tables:** Place left mini-table at `translate(295, 650) scale(0.56)` and right mini-table at `translate(785, 650) scale(0.56)` (exact center `540 px`) with dashed forked connectors above and `br-pill` outcome badges below. Keep `U`/`D` glyphs bold (`40–44px`) so `0.56` scale remains sharp on mobile.
6. **Hide outer labels during fast spins:** Always fade outer corner `?` / number badges out during rapid turntable spins (`spinU`) so nothing clips or clutters mid-rotation.

---

## 5. Strict Spacing & Geometry Guardrails (`1080 × 1920`)
- **Strict `X = 540` center lock:** Always use 3 nested SVG wrappers: `#hero-pos` (pure translate) → `#hero-scale` (pure scale around `0,0`) → `#hero-rotor` (pure rotation around `0,0`).
- **Band coordinates (updated from Puzzle 02):**
  - Header block: `Y = 90–225 px` (`≥ 48 px` gap below header)
  - Hero diagram stage: `Y = 280–1020 px` (center `660 px`)
  - Logic / turn-tracker panel: **`Y = 1075–1400 px`** (keeps `≥ 55 px` clean gap above raised captions!)
  - Raised caption pill: **`Y = 1455–1605 px`** (bottom `315 px` clear for Reels/Shorts UI)
- **Snug pill containers:** Never put `background`/`border` directly on full-width `.math-row` — wrap inside an `inline-flex` inner div.
- **No empty placeholder cards:** Reveal each card/turn pill dynamically only when narration arrives.
- **SVG layering:** Place fixed overlays (e.g., crimson clicked-chamber ring) **after** `#hero-rotor` in SVG DOM order.

---

## 6. Anti-Scroll Motion Rule (Zero Static Holds > 2.5s)
- **Opening build:** Outer boundary stroke draw-on (`0% → 100%`, closed), then interior elements sequentially (`stagger: 0.08–0.20s`).
- **Macro motion beats:** Always pair small localized animations (flame flicker, icon blink) with subtle macro motion (slow scale drift `1.00 ↔ 1.04`, pill/bar breathe, early burn start, or next-prop entrance) so `2 fps` grayscale diff stays well above `0.08`.
- **Flips, spins & dismissals:** `scaleX` squash-and-pop glass flips swapping state at midpoint (`0.5`), `expo.out` turntable spins, crimson strikethrough + dim to `0.30` opacity on wrong intuition.

---

## 7. Deterministic `render(t)` Architecture (Recommended — One-Shot Pattern)
From **Puzzle 02**, the cleanest, bug-free, zero-drift way to animate long HyperFrames compositions is:
1. Write pure easing helpers (`clamp01`, `p01`, `easeOut3`, `easeOut4`, `easeInOut3`, `easeOutExpo`, `easeOutBack`).
2. Write a pure `render(t)` function that calls `resetAll(t)` and computes every SVG attribute, transform, opacity, flip state, caption pill, and shake offset strictly from `t`.
3. Register a single GSAP timeline spanning the exact audio duration:
   ```js
   const tl = gsap.timeline({ paused: true, onUpdate: () => render(tl.time()) });
   tl.to({}, { duration: TOTAL_DURATION }, 0);
   window.__seekTo = (t) => { tl.seek(t, false); render(t); };
   window.__timelines = window.__timelines || {};
   window.__timelines[COMP_ID] = tl;
   ```
This guarantees **100% deterministic random/backward seeking**, zero `immediateRender` leaks, and zero `onComplete` race conditions.

---

## 8. Audio, Whisper & SFX Workflow
1. Extract lossless audio (for reference videos: `ffmpeg -y -i ref.mp4 -vn -c:a copy audio/original.aac`; for standalone voiceovers: keep original `.mp3`/`.wav` untouched).
2. Extract 16kHz mono WAV: `ffmpeg -y -i <audio_in> -vn -ac 1 -ar 16000 audio/transcript_16k.wav`
3. Transcribe with exact word timestamps: `~/.local/bin/whisper audio/transcript_16k.wav --model base --language en --word_timestamps True --output_format json --output_dir audio`
4. Generate subtle procedural SFX in Python (`44.1 kHz` mono WAV: whooshes, ticks, pencil scratches, metallic desk bell chimes, pop clicks) or fetch CC0 clips via Openverse API.
5. Mix subtly beneath the untouched voiceover: `ffmpeg -y -i vo.mp3 -i sfx.wav -filter_complex "[0:a]volume=1.0[v];[1:a]volume=0.72[s];[v][s]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[out]" -map "[out]" -c:a aac -b:a 160k audio/master_with_sfx.m4a`

---

## 9. Pre-Render QA, Motion Audit & Delivery
1. `hyperframes lint` (must be `0 error(s)`).
2. `hyperframes snapshot --at <key_timestamps>` across every scene & branch, visually inspect `contact-sheet.jpg` with `view_file` (verify **raised caption clearance**, no slivers, exact math, bold glyphs).
3. Render & lossless mux (run with `Cwd` = composition folder):
   ```bash
   hyperframes render -f 30 -o render-silent.mp4
   ffmpeg -y -i render-silent.mp4 -i audio/master_with_sfx.m4a -c:v copy -c:a copy -shortest "/home/antigravity/AI Video Editor/export/<slug>.mp4"
   ```
4. **Automated `2 fps` Motion & Bitrate Audit:** Run `python3 templates/qa_motion.py "/home/antigravity/AI Video Editor/export/<slug>.mp4"` (crops above the raised caption strip: `scale=180:320,crop=180:240:0:0,format=gray`).
   - Par: **`< 5%` frozen hero time** (`diff < 0.08`), **`0` static stretches `≥ 2.5s`**, and **bitrate `≥ 2.2 Mbps`**.
5. **Update `PUZZLES.md`** with the completed reel's `Puzzle #`, `Title`, `Header Pill`, `Status`, and `Key Metrics`.
6. **Final Delivery Format:** Highlight the finished MP4 link with emojis:
   `👉 🎬 **[CLICK HERE to open <filename>.mp4](file:///home/antigravity/AI%20Video%20Editor/export/<filename>.mp4)** ⬅️`

---

## 10. New Patterns & Tooling (Post-Puzzle 04 & 05)

### Character SVGs, Orientation & Same-Scene Continuity (Puzzle 04)
- **Strict upright orientation (`rotate(0deg)`):** Never rotate side-view character icons to follow a circle tangent. Flip horizontally only (`scaleX(1)` right / `scaleX(-1)` left) based on `vx`, keeping previous facing during vertical moves.
- **Smooth editorial profiles:** Draw character heads with clean Bézier curves and **no** `#pencil-tooth` displacement filter so silhouettes stay crisp on mobile.
- **Rim clearance:** Orbit perimeter characters cleanly outside the boundary ring (`FOX_ORBIT`) so strokes never slice through them.
- **Short hook photo cuts:** Show editorial hook photos (e.g., Patrick Jane) only until the person's name finishes in the voiceover (`~1.35s`), then immediately transition into the puzzle diagram.
- **Same-scene twists & matching stamps:** Keep payoff/twist states inside the exact same diagram/pond (e.g., desaturated water + B&W `× ×`-eye dead duck + happy fox + matching `SAFE` green / `DIED` crimson stamps).
- **Zero blink effects:** Avoid full-screen opacity flashes (`#ink-flash`), rapid jitter tremors, or high-frequency pulse blinks.

### Hybrid Design-Tool Style Option (Puzzle 05)
- Keep the warm White Paper + Black Pencil identity, upgraded with:
  - **Pure CSS `radial-gradient()` corner washes** (never heavy `filter: blur(95px)`, which slows software Chromium rendering ~3×).
  - **Full-canvas `1px` hairline alignment guides** + **corner-anchor selection boxes (`□`)** framing key equations/answers.
  - **`{ curly brace }` framing** on section chips and cold closes, plus numbered `01–04` step badges.

### Audio, SFX Workflow (Mandatory Default — Puzzle 06+)
Use **[`templates/sfx_pipeline.py`](../../templates/sfx_pipeline.py)** on every new reel instead of ad-hoc scripts:
1. **earshot (`github.com/Leonxlnx/earshot` — MIT, CPU-only, 922 designs):** Primary source for film/UI sounds (`python3 templates/sfx_pipeline.py --earshot-film-set audio/film_sfx` or `--earshot-make "soft paper slide" -o audio/slide.wav`). Zero API key, no model download for base install.
2. **Openverse (`openverse.org` — CC0/PDM only):** Use `--fetch-openverse "<query>" --out <path>` for real whooshes/hits/foley. Always verify `license` is `cc0` or `pdm`; script retries with backoff on HTTP `429`.
3. **Real SFX discipline (`clipwing.pro/skills/real-sfx`):** Place effects on the exact animation frame, duck SFX cleanly beneath the voiceover, keep a separate `audio/sfx.wav` stem, and avoid doubling already-baked SFX.
4. **Procedural fallback:** Only if `earshot` and Openverse are unavailable, use `--cues cues.json --duration <sec> --out audio/sfx.wav`.
- **Smooth promo/segment cuts:** Always splice with matched **`0.45s` `xfade=transition=fade` + `0.45s` `acrossfade=d=0.45:c1=tri:c2=tri`** inside the silence gap (never hard cuts with `0.04s` fades).

### Rendering & Whisper Fallbacks
- If `hyperframes` CLI is absent, render deterministically with Playwright + Chromium piping JPEGs into `ffmpeg` using `-loglevel error` (prevents `stderr` pipe deadlock) and `-b:v 2600k -minrate 2200k`.
- If `faster-whisper` fails with PyAV `metadata_errors`, decode the 16 kHz mono WAV via stdlib `wave` into a `numpy.float32` array and pass the array directly to `model.transcribe()`.