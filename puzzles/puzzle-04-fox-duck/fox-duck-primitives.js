/* ============================================================================
 * Puzzle 04: The Fox & the Duck — Procedural White Paper + Black Pencil SVGs (v2)
 * Strict X = 540 px center lock:
 *   - #hero-pos    pure translate(540, Y)
 *   - #hero-scale  pure scale around local (0, 0)
 *   - #hero-rotor  pure rotate around local (0, 0)
 *
 * Character heads are drawn as crisp, smooth minimal editorial side-view
 * vector profiles facing RIGHT (+X) by default, centered around (0, 0) so
 * scaleX(1) / scaleX(-1) flips cleanly around center without jumping.
 * ZERO pencil-tooth displacement is applied to the character profiles so every
 * Bézier curve stays silky smooth and sharp on mobile.
 * ============================================================================ */

window.FoxDuckPrimitives = (function () {
  const SVG_NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs = {}, parent = null) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function arcPath(r, startDeg, endDeg) {
    const s = (startDeg * Math.PI) / 180;
    const e = (endDeg * Math.PI) / 180;
    const x1 = r * Math.cos(s);
    const y1 = r * Math.sin(s);
    const x2 = r * Math.cos(e);
    const y2 = r * Math.sin(e);
    const large = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
    const sweep = endDeg > startDeg ? 1 : 0;
    return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} ${sweep} ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  }

  function arrowheadPath(r, endDeg, clockwise = true, size = 14) {
    const rad = (endDeg * Math.PI) / 180;
    const x = r * Math.cos(rad);
    const y = r * Math.sin(rad);
    const tx = clockwise ? -Math.sin(rad) : Math.sin(rad);
    const ty = clockwise ? Math.cos(rad) : -Math.cos(rad);
    const nx = Math.cos(rad);
    const ny = Math.sin(rad);
    const tipX = x + tx * (size * 0.45);
    const tipY = y + ty * (size * 0.45);
    const w1X = x - tx * (size * 0.85) + nx * (size * 0.58);
    const w1Y = y - ty * (size * 0.85) + ny * (size * 0.58);
    const w2X = x - tx * (size * 0.85) - nx * (size * 0.58);
    const w2Y = y - ty * (size * 0.85) - ny * (size * 0.58);
    return `M ${w1X.toFixed(1)} ${w1Y.toFixed(1)} L ${tipX.toFixed(1)} ${tipY.toFixed(1)} L ${w2X.toFixed(1)} ${w2Y.toFixed(1)}`;
  }

  /* --------------------------------------------------------------------------
   * Crisp Minimal Editorial Side-View DUCK Head (faces RIGHT by default)
   * Centered neatly around (0, 0).
   * mode: "normal" | "happy" | "dead"
   * -------------------------------------------------------------------------- */
  function buildDuckHead(parent, idPrefix, opts = {}) {
    const dead = opts.mode === "dead";
    const happy = opts.mode === "happy";
    const withWings = !!opts.withWings;

    const g = el("g", { id: `${idPrefix}-duck` }, parent);

    // Smooth flapping wing silhouette behind head for S6 flying-off state
    if (withWings) {
      const wings = el("g", { id: `${idPrefix}-wings` }, g);
      el("path", {
        id: `${idPrefix}-wing-back`,
        d: "M -8 6 C -26 -16, -48 -28, -56 -14 C -59 -8, -48 -1, -34 6 C -24 10, -14 10, -8 6 Z",
        fill: "#F7F4EE",
        stroke: "#1C1D20",
        "stroke-width": "2.8",
        "stroke-linejoin": "round",
        "stroke-linecap": "round",
      }, wings);
      el("path", {
        id: `${idPrefix}-wing-front`,
        d: "M -4 10 C -18 -18, -36 -44, -26 -50 C -17 -55, -8 -36, 0 -10 C 3 0, 1 8, -4 10 Z",
        fill: "#FFFFFF",
        stroke: "#1C1D20",
        "stroke-width": "3.0",
        "stroke-linejoin": "round",
        "stroke-linecap": "round",
      }, wings);
      // Minimal feather flick accents
      el("path", {
        d: "M -18 -14 C -22 -22, -24 -30, -24 -36",
        fill: "none",
        stroke: "#1C1D20",
        "stroke-width": "1.6",
        "stroke-linecap": "round",
        opacity: "0.35",
      }, wings);
    }

    const headFill = dead ? "#E4E4E7" : "#FFFFFF";
    const neckFill = dead ? "#D4D4D8" : "#F7F4EE";
    const billFill = dead ? "#A1A1AA" : "#D97706";
    const billShade = dead ? "#71717A" : "#B45309";
    const ink = dead ? "#27272A" : "#1C1D20";

    // Classic smooth rounded duck bill (drawn under head seam for clean overlap)
    el("path", {
      d: "M 14 -1 C 26 -3, 38 -1, 42 4 C 44 7, 41 11, 35 12 C 28 13, 19 12, 12 11 Z",
      fill: billFill,
      stroke: ink,
      "stroke-width": "3.0",
      "stroke-linejoin": "round",
    }, g);
    // Subtle lower bill shading strip
    el("path", {
      d: "M 15 8 C 24 9, 34 9, 40 7 C 39 10, 35 11.5, 29 12 C 22 12.2, 17 11.5, 14 10.5 Z",
      fill: billShade,
      opacity: "0.35",
    }, g);
    // Bill parting line + tiny nostril
    el("path", {
      d: happy
        ? "M 16 5 Q 29 8 40 4"
        : dead
          ? "M 16 6 Q 28 6.5 39 7.5"
          : "M 16 5.5 Q 28 6.5 40 5",
      fill: "none",
      stroke: ink,
      "stroke-width": "2.0",
      "stroke-linecap": "round",
    }, g);
    el("ellipse", { cx: "24", cy: "1.2", rx: "1.8", ry: "1.1", fill: ink }, g);

    // Smooth single-contour duck head + subtle neck curve (classic editorial profile)
    el("path", {
      d: "M -18 26 C -19 18, -19 12, -20 5 C -23 -12, -14 -24, 1 -24 C 14 -24, 21 -15, 20 -3 C 20 5, 16 12, 11 15 C 8 17, 7 21, 7 26 C 2 29, -12 29, -18 26 Z",
      fill: headFill,
      stroke: ink,
      "stroke-width": "3.2",
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
    }, g);

    // Subtle soft lower-neck shading band
    el("path", {
      d: "M -17 19 C -10 23, 0 23, 7 19 L 7 25.5 C 1 28.5, -11 28.5, -17 25.5 Z",
      fill: neckFill,
    }, g);

    // Subtle rounded crown highlight
    if (!dead) {
      el("path", {
        d: "M -10 -17 C -4 -20, 4 -20, 9 -16",
        fill: "none",
        stroke: "#1C1D20",
        "stroke-width": "1.2",
        "stroke-linecap": "round",
        opacity: "0.14",
      }, g);
    }

    // Expressions
    if (dead) {
      // Crisp small x x cross eyes (strictly grayscale/ink)
      const crosses = [
        [-2, -7],
        [10, -7],
      ];
      crosses.forEach(([cx, cy]) => {
        el("line", { x1: cx - 3.6, y1: cy - 3.6, x2: cx + 3.6, y2: cy + 3.6, stroke: "#18181B", "stroke-width": "2.6", "stroke-linecap": "round" }, g);
        el("line", { x1: cx + 3.6, y1: cy - 3.6, x2: cx - 3.6, y2: cy + 3.6, stroke: "#18181B", "stroke-width": "2.6", "stroke-linecap": "round" }, g);
      });
    } else if (happy) {
      // Happy smug curved eye
      el("path", {
        d: "M 1 -6 Q 6 -12.5 11 -6",
        fill: "none",
        stroke: ink,
        "stroke-width": "2.8",
        "stroke-linecap": "round",
      }, g);
      // Tiny cheerful cheek blush dot
      el("ellipse", { cx: "3", cy: "3", rx: "3.2", ry: "1.8", fill: "#D97706", opacity: "0.28" }, g);
    } else {
      // Clean crisp eye + tiny white highlight
      el("circle", { cx: "6", cy: "-7", r: "3.9", fill: ink }, g);
      el("circle", { cx: "7.3", cy: "-8.3", r: "1.35", fill: "#FFFFFF" }, g);
    }

    return g;
  }

  /* --------------------------------------------------------------------------
   * Crisp Minimal Editorial Side-View FOX Head (faces RIGHT by default)
   * Centered neatly around (0, 0).
   * mode: "normal" | "angry" | "happy"
   * -------------------------------------------------------------------------- */
  function buildFoxHead(parent, idPrefix, opts = {}) {
    const mode = opts.mode || "normal";
    const angry = mode === "angry";
    const happy = mode === "happy";

    const g = el("g", { id: `${idPrefix}-fox` }, parent);

    // Subtle sparkle marks (happy state)
    if (happy) {
      const sp = el("g", { id: `${idPrefix}-sparkles` }, g);
      const star = (cx, cy, s, col) => el("path", {
        d: `M ${cx} ${cy - s} L ${cx + s * 0.25} ${cy - s * 0.25} L ${cx + s} ${cy} L ${cx + s * 0.25} ${cy + s * 0.25} L ${cx} ${cy + s} L ${cx - s * 0.25} ${cy + s * 0.25} L ${cx - s} ${cy} L ${cx - s * 0.25} ${cy - s * 0.25} Z`,
        fill: col,
        stroke: "#1C1D20",
        "stroke-width": "0.9",
      }, sp);
      star(28, -28, 7.5, "#D97706");
      star(-26, -34, 5.5, "#15803D");
    }

    const furMain = angry ? "#DC2626" : "#D97706";
    const earInner = angry ? "#7F1D1D" : "#1C1D20";
    const cream = angry ? "#FEE2E2" : "#F7F4EE";
    const ink = "#1C1D20";

    // Back sleek pointed ear
    el("path", {
      d: "M -2 -14 C 2 -28, 6 -38, 10 -42 C 13 -35, 14 -24, 13 -12 Z",
      fill: furMain,
      stroke: ink,
      "stroke-width": "2.8",
      "stroke-linejoin": "round",
    }, g);

    // Front sleek pointed ear
    el("path", {
      d: "M -18 -10 C -17 -26, -15 -39, -11 -45 C -5 -37, -1 -25, 1 -12 Z",
      fill: furMain,
      stroke: ink,
      "stroke-width": "3.0",
      "stroke-linejoin": "round",
    }, g);
    // Crisp inner ear shading
    el("path", {
      d: "M -12 -16 C -11 -26, -10 -33, -9 -37 C -6 -31, -4 -23, -4 -15 Z",
      fill: earInner,
      opacity: "0.78",
    }, g);

    // Smooth amber/terracotta fox head silhouette + graceful tapered snout + fluffy cheek curve
    el("path", {
      d: "M -24 -4 C -20 -16, -6 -20, 8 -14 C 18 -10, 30 -3, 42 1 C 45 2, 45 6, 40 8 C 30 11, 20 14, 10 17 C -2 21, -18 22, -26 14 C -30 10, -32 4, -29 -1 C -27 -3, -25 -3, -24 -4 Z",
      fill: furMain,
      stroke: ink,
      "stroke-width": "3.2",
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
    }, g);

    // Clean cream cheek patch (#F7F4EE) sweeping smoothly along lower jaw to snout tip
    el("path", {
      d: "M -26 12 C -22 3, -10 1, 2 3 C 14 5, 26 4, 41 4 C 41 6.5, 38 8, 34 9.5 C 22 13, 12 16, 0 18.5 C -12 20.5, -22 18, -26 12 Z",
      fill: cream,
      stroke: ink,
      "stroke-width": "1.6",
      "stroke-linejoin": "round",
    }, g);

    // Soft cheek fluff stroke hint (no jagged spikes!)
    el("path", {
      d: "M -23 9 C -18 13, -10 15, -2 15",
      fill: "none",
      stroke: ink,
      "stroke-width": "1.3",
      "stroke-linecap": "round",
      opacity: "0.22",
    }, g);

    // Small crisp black nose tip
    el("path", {
      d: "M 39 0.5 C 43.5 0.5, 46 2, 45 5 C 43.5 6.8, 39.5 6.5, 38.5 4.2 Z",
      fill: ink,
    }, g);

    // Expressions
    if (angry) {
      // Furrowed angled brow + tense sharp eye
      el("path", {
        d: "M 3 -12 L 18 -6",
        stroke: "#DC2626",
        "stroke-width": "3.2",
        "stroke-linecap": "round",
      }, g);
      el("path", {
        d: "M 6 -6 L 16 -4 C 15 -1, 10 1, 6 -2 Z",
        fill: ink,
      }, g);
      el("circle", { cx: "11", cy: "-3.2", r: "1.1", fill: "#FFFFFF" }, g);
      // Tense snarling mouth line with subtle teeth notches
      el("path", {
        d: "M 15 11.5 Q 25 8.5 34 9.5",
        fill: "none",
        stroke: ink,
        "stroke-width": "2.4",
        "stroke-linecap": "round",
      }, g);
      el("path", {
        d: "M 20 10 L 22 13.5 L 24 9.6 M 27 9.4 L 29 12.8 L 31 9.5",
        fill: "#FFFFFF",
        stroke: ink,
        "stroke-width": "1.4",
        "stroke-linejoin": "round",
      }, g);
    } else if (happy) {
      // Relaxed closed smiling eye arc
      el("path", {
        d: "M 4 -4 Q 10 -10.5 16 -4",
        fill: "none",
        stroke: ink,
        "stroke-width": "2.8",
        "stroke-linecap": "round",
      }, g);
      // Smug satisfied grin
      el("path", {
        d: "M 14 10.5 Q 26 15 36 8.5",
        fill: "none",
        stroke: ink,
        "stroke-width": "2.4",
        "stroke-linecap": "round",
      }, g);
    } else {
      // Alert minimal fox eye + subtle calm mouth line
      el("circle", { cx: "10", cy: "-4", r: "3.4", fill: ink }, g);
      el("circle", { cx: "11.2", cy: "-5.2", r: "1.2", fill: "#FFFFFF" }, g);
      el("path", {
        d: "M 16 10.5 Q 26 12.5 35 9",
        fill: "none",
        stroke: ink,
        "stroke-width": "2.0",
        "stroke-linecap": "round",
      }, g);
    }

    return g;
  }

  /* --------------------------------------------------------------------------
   * Build the full Lake Hero Stage + Shared Defs + Twist Stage
   * -------------------------------------------------------------------------- */
  function build(svgRoot) {
    const defs = el("defs", {}, svgRoot);

    const pencilFilter = el("filter", { id: "pencil-tooth", x: "-10%", y: "-10%", width: "120%", height: "120%" }, defs);
    el("feTurbulence", { type: "fractalNoise", baseFrequency: "0.052", numOctaves: "2", seed: "7", result: "noise" }, pencilFilter);
    el("feDisplacementMap", { in: "SourceGraphic", in2: "noise", scale: "1.25", xChannelSelector: "R", yChannelSelector: "G" }, pencilFilter);

    const hatchAmber = el("pattern", { id: "hatch-amber", width: "8", height: "8", patternUnits: "userSpaceOnUse", patternTransform: "rotate(42)" }, defs);
    el("rect", { width: "8", height: "8", fill: "rgba(217, 119, 6, 0.22)" }, hatchAmber);
    el("line", { x1: "0", y1: "0", x2: "0", y2: "8", stroke: "#D97706", "stroke-width": "2.1", opacity: "0.62" }, hatchAmber);

    const hatchCobalt = el("pattern", { id: "hatch-cobalt", width: "10", height: "10", patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
    el("rect", { width: "10", height: "10", fill: "rgba(37, 99, 235, 0.11)" }, hatchCobalt);
    el("line", { x1: "0", y1: "0", x2: "0", y2: "10", stroke: "#2563EB", "stroke-width": "1.35", opacity: "0.32" }, hatchCobalt);

    const hatchRed = el("pattern", { id: "hatch-red", width: "9", height: "9", patternUnits: "userSpaceOnUse", patternTransform: "rotate(-40)" }, defs);
    el("rect", { width: "9", height: "9", fill: "rgba(220, 38, 38, 0.16)" }, hatchRed);
    el("line", { x1: "0", y1: "0", x2: "0", y2: "9", stroke: "#DC2626", "stroke-width": "1.7", opacity: "0.52" }, hatchRed);

    const hatchGreen = el("pattern", { id: "hatch-green", width: "9", height: "9", patternUnits: "userSpaceOnUse", patternTransform: "rotate(40)" }, defs);
    el("rect", { width: "9", height: "9", fill: "rgba(21, 128, 61, 0.14)" }, hatchGreen);
    el("line", { x1: "0", y1: "0", x2: "0", y2: "9", stroke: "#15803D", "stroke-width": "1.6", opacity: "0.48" }, hatchGreen);

    // 3 nested wrappers for strict X = 540 center lock
    const pos = el("g", { id: "hero-pos", transform: "translate(540, 640)" }, svgRoot);
    const scale = el("g", { id: "hero-scale" }, pos);
    const rotor = el("g", { id: "hero-rotor" }, scale);

    const LAKE_R = 230;
    const FOX_ORBIT = 282; // cleanly outside rim so lake line NEVER cuts across the fox!
    const INNER_R = 55.2;  // 24m / 100m * 230px
    const TRACK_OUTER = 290;
    const TRACK_MID = 260;

    // Scene 5: Concentric running track lanes (behind lake)
    const trackGroup = el("g", { id: "running-track", opacity: "0", filter: "url(#pencil-tooth)" }, rotor);
    el("circle", { cx: "0", cy: "0", r: String(TRACK_OUTER), fill: "none", stroke: "#1C1D20", "stroke-width": "2.4", "stroke-dasharray": "14 10", opacity: "0.35" }, trackGroup);
    el("circle", { cx: "0", cy: "0", r: String(TRACK_MID), fill: "none", stroke: "#D97706", "stroke-width": "2.2", "stroke-dasharray": "10 8", opacity: "0.45" }, trackGroup);
    el("line", { x1: String(LAKE_R), y1: "0", x2: String(TRACK_OUTER), y2: "0", stroke: "#1C1D20", "stroke-width": "3.0", opacity: "0.55" }, trackGroup);

    // Lake body + double-stroke rim + cobalt water hatch
    const lakeGroup = el("g", { id: "lake-group", filter: "url(#pencil-tooth)" }, rotor);
    el("circle", { id: "lake-fill", cx: "0", cy: "0", r: String(LAKE_R), fill: "#FDFBF7", opacity: "0" }, lakeGroup);
    el("circle", { id: "lake-water", cx: "0", cy: "0", r: String(LAKE_R), fill: "url(#hatch-cobalt)", opacity: "0" }, lakeGroup);
    el("circle", { id: "lake-ghost", cx: "0", cy: "0", r: String(LAKE_R + 7), fill: "none", stroke: "#1C1D20", "stroke-width": "1.2", opacity: "0", "stroke-dasharray": "18 12 28 10" }, lakeGroup);

    // Subtle animated ripple rings inside lake
    const ripple1 = el("circle", { id: "ripple-1", cx: "0", cy: "0", r: "28", fill: "none", stroke: "#2563EB", "stroke-width": "2.0", opacity: "0" }, lakeGroup);
    const ripple2 = el("circle", { id: "ripple-2", cx: "0", cy: "0", r: "14", fill: "none", stroke: "#2563EB", "stroke-width": "1.6", opacity: "0" }, lakeGroup);

    const lakeCircum = 2 * Math.PI * LAKE_R;
    el("circle", {
      id: "lake-rim",
      cx: "0", cy: "0", r: String(LAKE_R),
      fill: "none", stroke: "#1C1D20", "stroke-width": "3.8", "stroke-linecap": "round",
      "stroke-dasharray": lakeCircum.toFixed(1),
      "stroke-dashoffset": lakeCircum.toFixed(1),
      transform: "rotate(-90)",
    }, lakeGroup);

    // Inner r = 24m cobalt circle (Scene 5 & 6)
    const innerCircum = 2 * Math.PI * INNER_R;
    const innerGroup = el("g", { id: "inner-circle-group", opacity: "0", filter: "url(#pencil-tooth)" }, rotor);
    el("circle", { cx: "0", cy: "0", r: String(INNER_R), fill: "rgba(37, 99, 235, 0.14)" }, innerGroup);
    el("circle", {
      id: "inner-rim",
      cx: "0", cy: "0", r: String(INNER_R),
      fill: "none", stroke: "#2563EB", "stroke-width": "4.0", "stroke-linecap": "round",
      "stroke-dasharray": innerCircum.toFixed(1),
      "stroke-dashoffset": "0",
      transform: "rotate(-90)",
    }, innerGroup);
    const innerLbl = el("text", {
      x: "0", y: String(INNER_R + 28),
      "text-anchor": "middle",
      fill: "#2563EB",
      "font-family": "var(--font-mono)",
      "font-size": "21",
      "font-weight": "700",
    }, innerGroup);
    innerLbl.textContent = "r = 24 m";

    // Center dot
    el("circle", { id: "lake-center-dot", cx: "0", cy: "0", r: "5.5", fill: "#1C1D20", opacity: "0" }, rotor);

    // Scene 2: Radius R = 100 m line + label
    const radiusGroup = el("g", { id: "radius-measure", opacity: "0", filter: "url(#pencil-tooth)" }, rotor);
    el("line", { x1: "0", y1: "0", x2: String(LAKE_R), y2: "0", stroke: "#1C1D20", "stroke-width": "2.6", "stroke-dasharray": "9 7" }, radiusGroup);
    const radLbl = el("text", {
      x: "120", y: "-14",
      "text-anchor": "middle",
      fill: "#1C1D20",
      "font-family": "var(--font-mono)",
      "font-size": "24",
      "font-weight": "700",
    }, radiusGroup);
    radLbl.textContent = "R = 100 m";

    // Scene 3: Deadpan pause ticking ring
    const pauseRing = el("circle", {
      id: "pause-ring",
      cx: "0", cy: "0", r: String(LAKE_R + 20),
      fill: "none", stroke: "#2563EB", "stroke-width": "4.5", "stroke-linecap": "round",
      "stroke-dasharray": (2 * Math.PI * (LAKE_R + 20)).toFixed(1),
      "stroke-dashoffset": "0",
      transform: "rotate(-90)",
      opacity: "0",
    }, rotor);

    // Scene 4: Straight-line fail paths (Duck 100m dash vs Fox 314m half-shore red arc)
    const failArcGroup = el("g", { id: "fail-paths", opacity: "0", filter: "url(#pencil-tooth)" }, rotor);
    el("line", { id: "fail-duck-line", x1: "0", y1: "0", x2: "0", y2: String(-LAKE_R), stroke: "#2563EB", "stroke-width": "5.5", "stroke-linecap": "round", "stroke-dasharray": String(LAKE_R), "stroke-dashoffset": String(LAKE_R) }, failArcGroup);
    const halfShoreLen = Math.PI * (LAKE_R + 18);
    el("path", {
      id: "fail-fox-arc",
      d: arcPath(LAKE_R + 18, 90, -90),
      fill: "none", stroke: "#DC2626", "stroke-width": "6.5", "stroke-linecap": "round",
      "stroke-dasharray": halfShoreLen.toFixed(1),
      "stroke-dashoffset": halfShoreLen.toFixed(1),
    }, failArcGroup);
    const failArcHead = el("path", {
      id: "fail-fox-head",
      d: arrowheadPath(LAKE_R + 18, -90, false, 16),
      fill: "none", stroke: "#DC2626", "stroke-width": "5.5", "stroke-linecap": "round", "stroke-linejoin": "round", opacity: "0",
    }, failArcGroup);

    // Scene 6: 76m straight dash line from r=24m to shore
    const dashGroup = el("g", { id: "escape-paths", opacity: "0", filter: "url(#pencil-tooth)" }, rotor);
    el("line", { x1: "0", y1: "0", x2: "0", y2: String(-INNER_R), stroke: "#D97706", "stroke-width": "6.0", "stroke-linecap": "round" }, dashGroup);
    const dashLen = LAKE_R - INNER_R;
    el("line", {
      id: "escape-duck-line",
      x1: "0", y1: String(-INNER_R), x2: "0", y2: String(-LAKE_R),
      stroke: "#15803D", "stroke-width": "6.5", "stroke-linecap": "round",
      "stroke-dasharray": dashLen.toFixed(1), "stroke-dashoffset": dashLen.toFixed(1),
    }, dashGroup);
    el("path", {
      id: "escape-fox-arc",
      d: arcPath(LAKE_R + 18, 90, -90),
      fill: "none", stroke: "#DC2626", "stroke-width": "6.0", "stroke-linecap": "round",
      "stroke-dasharray": halfShoreLen.toFixed(1),
      "stroke-dashoffset": halfShoreLen.toFixed(1),
    }, dashGroup);
    el("line", {
      id: "opposite-line",
      x1: "0", y1: String(-INNER_R), x2: "0", y2: String(LAKE_R),
      stroke: "#1C1D20", "stroke-width": "2.2", "stroke-dasharray": "7 7", opacity: "0",
    }, rotor);

    // Moving Actor wrappers — strictly upright (rotate(0deg)), flip via scaleX(±1) ONLY!
    const duckActor = el("g", { id: "duck-actor", opacity: "0" }, rotor);
    const duckOrient = el("g", { id: "duck-orient" }, duckActor);
    const duckNormal = buildDuckHead(duckOrient, "live-norm", { mode: "normal" });
    const duckHappy = buildDuckHead(duckOrient, "live-fly", { mode: "happy", withWings: false });
    const duckDead = buildDuckHead(duckOrient, "live-dead", { mode: "dead" });
    duckHappy.setAttribute("opacity", "0");
    duckDead.setAttribute("opacity", "0");

    const foxActor = el("g", { id: "fox-actor", opacity: "0" }, rotor);
    const foxOrient = el("g", { id: "fox-orient" }, foxActor);
    const foxNormal = buildFoxHead(foxOrient, "live-norm", { mode: "normal" });
    const foxAngry = buildFoxHead(foxOrient, "live-angry", { mode: "angry" });
    const foxHappy = buildFoxHead(foxOrient, "live-happy", { mode: "happy" });
    foxAngry.setAttribute("opacity", "0");
    foxHappy.setAttribute("opacity", "0");

    // Scene 7 fallback container kept hidden (twist now happens directly inside the pond!)
    const twistGroup = el("g", { id: "twist-diorama", opacity: "0" }, pos);

    // Crisp "LUNCH" stamp (Scene 4)
    const lunchStamp = el("g", { id: "lunch-stamp", transform: "translate(0, -16) rotate(-11)", opacity: "0" }, rotor);
    el("rect", { x: "-156", y: "-52", width: "312", height: "104", rx: "12", fill: "#FDFBF7", stroke: "#DC2626", "stroke-width": "7.0", filter: "url(#pencil-tooth)" }, lunchStamp);
    const lunchTxt = el("text", { x: "0", y: "22", "text-anchor": "middle", fill: "#DC2626", "font-family": "var(--font-mono)", "font-size": "66", "font-weight": "700", "letter-spacing": "0.10em" }, lunchStamp);
    lunchTxt.textContent = "LUNCH";

    // Crisp green "SAFE" stamp (Scene 6 — identical slam animation to LUNCH!)
    const safeStamp = el("g", { id: "safe-stamp", transform: "translate(0, -16) rotate(-9)", opacity: "0" }, rotor);
    el("rect", { x: "-148", y: "-52", width: "296", height: "104", rx: "12", fill: "#FDFBF7", stroke: "#15803D", "stroke-width": "7.0", filter: "url(#pencil-tooth)" }, safeStamp);
    const safeTxt = el("text", { x: "0", y: "22", "text-anchor": "middle", fill: "#15803D", "font-family": "var(--font-mono)", "font-size": "66", "font-weight": "700", "letter-spacing": "0.12em" }, safeStamp);
    safeTxt.textContent = "SAFE";

    // Crisp crimson/dark "DIED" stamp (Scene 7 — matches SAFE / LUNCH stamp!)
    const diedStamp = el("g", { id: "died-stamp", transform: "translate(0, -16) rotate(-10)", opacity: "0" }, rotor);
    el("rect", { x: "-148", y: "-52", width: "296", height: "104", rx: "12", fill: "#FDFBF7", stroke: "#DC2626", "stroke-width": "7.0", filter: "url(#pencil-tooth)" }, diedStamp);
    const diedTxt = el("text", { x: "0", y: "22", "text-anchor": "middle", fill: "#DC2626", "font-family": "var(--font-mono)", "font-size": "66", "font-weight": "700", "letter-spacing": "0.12em" }, diedStamp);
    diedTxt.textContent = "DIED";

    return {
      LAKE_R, FOX_ORBIT, INNER_R, halfShoreLen, dashLen, lakeCircum, innerCircum,
      pos, scale, rotor, trackGroup, lakeGroup, ripple1, ripple2,
      innerGroup, radiusGroup, pauseRing, failArcGroup, failArcHead,
      dashGroup, duckActor, duckOrient, duckNormal, duckHappy, duckDead,
      foxActor, foxOrient, foxNormal, foxAngry, foxHappy, twistGroup,
      lunchStamp, safeStamp, diedStamp,
    };
  }

  return { el, build, arcPath, arrowheadPath, buildDuckHead, buildFoxHead };
})();
