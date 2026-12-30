/* ============================================================================
 * White Paper + Black Pencil Rope Burning SVG Primitives (@still_outsmarted)
 * Strict X = 540 px center lock using nested wrappers:
 *   #hero-pos (translate 540, Y) -> #hero-scale (scale 0,0) -> #hero-rotor
 * ============================================================================ */

window.RopePrimitives = (function () {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const ROPE_LEN = 760; // local x: -380 to +380 (centered at X=540 -> 160..920)

  function el(tag, attrs = {}, parent = null) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  // Subtle organic wave centerline
  function ropeCenterY(u) {
    return Math.sin(u * Math.PI * 2.2) * 5.0;
  }

  // Rope 1 thickness: thin "fast" (left/mid) -> thick "slow" (right)
  function rope1HalfThick(u) {
    const t = 1 / (1 + Math.exp(-(u - 0.53) * 18));
    const micro = Math.sin(u * Math.PI * 6.5) * 1.6 * (0.4 + 0.6 * t);
    return 11.5 + t * 18.5 + micro;
  }

  // Rope 2 thickness: thick (left) -> thin pinched middle -> thick (right)
  function rope2HalfThick(u) {
    const pinch = Math.exp(-Math.pow((u - 0.49) / 0.17, 2));
    const micro = Math.sin(u * Math.PI * 5.2 + 0.8) * 1.4;
    return 29.0 - pinch * 17.5 + micro;
  }

  function ropeX(u) {
    return -ROPE_LEN / 2 + u * ROPE_LEN;
  }

  // Closed wavy rope contour path
  function buildRopeContour(thicknessFn, steps = 56) {
    const topPts = [];
    const botPts = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = ropeX(u);
      const cy = ropeCenterY(u);
      const ht = thicknessFn(u);
      topPts.push(`${x.toFixed(1)},${(cy - ht).toFixed(1)}`);
      botPts.push(`${x.toFixed(1)},${(cy + ht).toFixed(1)}`);
    }
    botPts.reverse();
    return `M ${topPts[0]} L ${topPts.slice(1).join(" L ")} L ${botPts.join(" L ")} Z`;
  }

  // Diagonal pencil hatch strokes clipped inside the rope
  function buildRopeHatchLines(parent) {
    const group = el("g", { opacity: "0.75" }, parent);
    for (let x = -390; x <= 410; x += 15) {
      el("line", {
        x1: x,
        y1: -44,
        x2: x - 22,
        y2: 44,
        stroke: "#1C1D20",
        "stroke-width": "1.6",
        "stroke-linecap": "round",
      }, group);
    }
    return group;
  }

  // Center dotted ash trail revealed as rope burns
  function buildAshPath(steps = 40) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      pts.push(`${ropeX(u).toFixed(1)},${ropeCenterY(u).toFixed(1)}`);
    }
    return `M ${pts[0]} L ${pts.slice(1).join(" L ")}`;
  }

  // Layered amber/ochre + inner golden pencil flame icon centered at tip base (0, 0)
  function buildFlame(parent, id) {
    const g = el("g", { id, opacity: "0" }, parent);
    // Soft amber halo glow
    el("ellipse", {
      cx: "0", cy: "-34", rx: "28", ry: "36",
      fill: "rgba(217, 119, 6, 0.22)",
    }, g);
    // Outer amber flame silhouette
    el("path", {
      class: "flame-outer",
      d: "M 0 0 C -22 -6, -24 -32, -8 -52 C -2 -60, 0 -68, 0 -72 C 4 -62, 12 -52, 18 -38 C 26 -20, 20 -4, 0 0 Z",
      fill: "#D97706",
      stroke: "#1C1D20",
      "stroke-width": "2.4",
      "stroke-linejoin": "round",
    }, g);
    // Inner bright golden core
    el("path", {
      class: "flame-inner",
      d: "M 0 -4 C -10 -10, -10 -24, -2 -38 C 0 -42, 1 -46, 2 -48 C 6 -38, 12 -28, 10 -16 C 8 -8, 4 -5, 0 -4 Z",
      fill: "#FDE68A",
    }, g);
    return g;
  }

  // Small ember/spark ring burst at meeting point or ignition
  function buildSpark(parent, id) {
    const g = el("g", { id, opacity: "0" }, parent);
    el("circle", { cx: "0", cy: "0", r: "14", fill: "none", stroke: "#D97706", "stroke-width": "3" }, g);
    for (let i = 0; i < 6; i++) {
      const a = (i * 60 * Math.PI) / 180;
      el("line", {
        x1: (Math.cos(a) * 10).toFixed(1),
        y1: (Math.sin(a) * 10).toFixed(1),
        x2: (Math.cos(a) * 26).toFixed(1),
        y2: (Math.sin(a) * 26).toFixed(1),
        stroke: "#D97706",
        "stroke-width": "2.5",
        "stroke-linecap": "round",
      }, g);
    }
    return g;
  }

  // Build one complete burnable rope with ash trail, clipped body, contour draw-on, hatch, and flames
  function buildRope(parent, defs, prefix, initY, thicknessFn) {
    const group = el("g", { id: `${prefix}-group`, transform: `translate(0, ${initY})`, opacity: "1" }, parent);

    // Label directly above rope (hidden until needed)
    const label = el("text", {
      id: `${prefix}-label`,
      x: "0",
      y: "-96",
      "text-anchor": "middle",
      fill: "#5C5E66",
      "font-size": "24",
      "font-weight": "700",
      "font-family": "var(--font-mono)",
      "letter-spacing": "0.14em",
      opacity: "0",
    }, group);

    // Dotted ash trail underneath
    const ash = el("path", {
      id: `${prefix}-ash`,
      d: buildAshPath(),
      fill: "none",
      stroke: "#5C5E66",
      "stroke-width": "3",
      "stroke-dasharray": "5 10",
      "stroke-linecap": "round",
      opacity: "0",
    }, group);

    // Burn clip rect (x & width animated by GSAP helper)
    const clipId = `${prefix}-burn-clip`;
    const clipPath = el("clipPath", { id: clipId }, defs);
    const clipRect = el("rect", {
      id: `${prefix}-clip-rect`,
      x: String(-ROPE_LEN / 2 - 6),
      y: "-60",
      width: String(ROPE_LEN + 12),
      height: "120",
    }, clipPath);

    // Contour clip for hatch lines
    const hatchClipId = `${prefix}-hatch-clip`;
    const contourD = buildRopeContour(thicknessFn);
    const hClip = el("clipPath", { id: hatchClipId }, defs);
    el("path", { d: contourD }, hClip);

    // Burnable rope body container
    const body = el("g", { id: `${prefix}-body`, "clip-path": `url(#${clipId})` }, group);

    // Paper cream fill inside rope
    const fill = el("path", {
      id: `${prefix}-fill`,
      d: contourD,
      fill: "#FDFBF7",
      opacity: "0",
    }, body);

    // Subtle colored wash tint overlays (fast cobalt / slow amber)
    const fastTint = el("rect", {
      id: `${prefix}-fast-tint`,
      x: "-385",
      y: "-45",
      width: "405",
      height: "90",
      fill: "rgba(37, 99, 235, 0.14)",
      "clip-path": `url(#${hatchClipId})`,
      opacity: "0",
    }, body);
    const slowTint = el("rect", {
      id: `${prefix}-slow-tint`,
      x: "20",
      y: "-45",
      width: "365",
      height: "90",
      fill: "rgba(217, 119, 6, 0.20)",
      "clip-path": `url(#${hatchClipId})`,
      opacity: "0",
    }, body);

    // Internal diagonal hatch strokes
    const hatchWrap = el("g", { id: `${prefix}-hatch`, "clip-path": `url(#${hatchClipId})`, opacity: "0" }, body);
    buildRopeHatchLines(hatchWrap);

    // Outer wavy contour stroke (drawn 0% -> 100%, closed)
    const contour = el("path", {
      id: `${prefix}-contour`,
      d: contourD,
      fill: "none",
      stroke: "#1C1D20",
      "stroke-width": "3.2",
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
      "stroke-dasharray": "1720",
      "stroke-dashoffset": "1720",
      filter: "url(#pencil-tooth)",
    }, body);

    // Flames (placed AFTER body so they sit crisply on top of the rope end)
    const flameL = buildFlame(group, `${prefix}-flame-l`);
    const flameR = buildFlame(group, `${prefix}-flame-r`);
    const sparkL = buildSpark(group, `${prefix}-spark-l`);
    const sparkR = buildSpark(group, `${prefix}-spark-r`);

    function setBurn(uL, uR) {
      const xL = ropeX(uL);
      const xR = ropeX(uR);
      const w = Math.max(0, xR - xL);
      body.setAttribute("opacity", w <= 2 ? "0" : "1");
      clipRect.setAttribute("x", (xL - 2).toFixed(1));
      clipRect.setAttribute("width", (w + 4).toFixed(1));
      flameL.setAttribute("transform", `translate(${xL.toFixed(1)}, ${(ropeCenterY(uL) - 4).toFixed(1)})`);
      flameR.setAttribute("transform", `translate(${xR.toFixed(1)}, ${(ropeCenterY(uR) - 4).toFixed(1)})`);
      sparkL.setAttribute("transform", `translate(${xL.toFixed(1)}, ${ropeCenterY(uL).toFixed(1)})`);
      sparkR.setAttribute("transform", `translate(${xR.toFixed(1)}, ${ropeCenterY(uR).toFixed(1)})`);
    }
    setBurn(0, 1);

    return { group, label, ash, body, fill, fastTint, slowTint, hatchWrap, contour, clipRect, flameL, flameR, sparkL, sparkR, setBurn };
  }

  // Crisp curly bracket below rope between x1 and x2
  function buildBracket(parent, id, x1, x2, y, color, text, subY = 38) {
    const g = el("g", { id, opacity: "0" }, parent);
    const mid = (x1 + x2) / 2;
    const d = `M ${x1} ${y} L ${x1} ${y + 12} Q ${x1} ${y + 18}, ${x1 + 8} ${y + 18} L ${mid - 8} ${y + 18} Q ${mid} ${y + 18}, ${mid} ${y + 26} Q ${mid} ${y + 18}, ${mid + 8} ${y + 18} L ${x2 - 8} ${y + 18} Q ${x2} ${y + 18}, ${x2} ${y + 12} L ${x2} ${y}`;
    el("path", {
      d, fill: "none", stroke: color, "stroke-width": "3", "stroke-linecap": "round",
    }, g);
    const t = el("text", {
      x: String(mid), y: String(y + subY + 14),
      "text-anchor": "middle",
      fill: color,
      "font-size": "27",
      "font-weight": "700",
      "font-family": "var(--font-mono)",
    }, g);
    t.textContent = text;
    return { g, text: t };
  }

  // Crisp pencil icons: Lighter, Clock, Watch, Phone
  function buildLighter(parent) {
    const g = el("g", { id: "lighter-icon", opacity: "0", transform: "translate(0, 260)", filter: "url(#pencil-tooth)" }, parent);
    el("rect", { x: "-26", y: "-24", width: "52", height: "74", rx: "8", fill: "#FDFBF7", stroke: "#1C1D20", "stroke-width": "3" }, g);
    el("rect", { x: "-18", y: "-44", width: "36", height: "20", rx: "4", fill: "#ECE6D9", stroke: "#1C1D20", "stroke-width": "2.6" }, g);
    el("rect", { x: "6", y: "-38", width: "10", height: "14", rx: "2", fill: "#D97706", stroke: "#1C1D20", "stroke-width": "1.8" }, g);
    el("path", { d: "M -6 -48 C -14 -58, -10 -74, 0 -86 C 10 -74, 14 -58, 6 -48 Z", fill: "#D97706", stroke: "#1C1D20", "stroke-width": "2" }, g);
    el("line", { x1: "-16", y1: "0", x2: "16", y2: "0", stroke: "#1C1D20", "stroke-width": "1.6", opacity: "0.4" }, g);
    return g;
  }

  function buildTimeToolIcons(parent) {
    const wrap = el("g", { id: "no-tools-group", opacity: "0", transform: "translate(0, 225)" }, parent);

    function slash(parentG, id) {
      return el("line", {
        id, x1: "-54", y1: "-54", x2: "54", y2: "54",
        stroke: "#DC2626", "stroke-width": "7.5", "stroke-linecap": "round",
        "stroke-dasharray": "160", "stroke-dashoffset": "160",
      }, parentG);
    }

    // Clock (left)
    const clk = el("g", { id: "icon-clock", transform: "translate(-220, 0)", opacity: "0" }, wrap);
    el("circle", { cx: "0", cy: "0", r: "46", fill: "#FDFBF7", stroke: "#1C1D20", "stroke-width": "3.2", filter: "url(#pencil-tooth)" }, clk);
    for (let i = 0; i < 12; i++) {
      const a = (i * 30 * Math.PI) / 180;
      el("line", {
        x1: (Math.cos(a) * 35).toFixed(1), y1: (Math.sin(a) * 35).toFixed(1),
        x2: (Math.cos(a) * 41).toFixed(1), y2: (Math.sin(a) * 41).toFixed(1),
        stroke: "#1C1D20", "stroke-width": i % 3 === 0 ? "2.5" : "1.5",
      }, clk);
    }
    el("line", { x1: "0", y1: "0", x2: "0", y2: "-26", stroke: "#1C1D20", "stroke-width": "3.2", "stroke-linecap": "round" }, clk);
    el("line", { x1: "0", y1: "0", x2: "20", y2: "8", stroke: "#1C1D20", "stroke-width": "3", "stroke-linecap": "round" }, clk);
    el("circle", { cx: "0", cy: "0", r: "4", fill: "#1C1D20" }, clk);
    slash(clk, "slash-clock");

    // Watch (center)
    const wtc = el("g", { id: "icon-watch", transform: "translate(0, 0)", opacity: "0" }, wrap);
    el("rect", { x: "-16", y: "-58", width: "32", height: "28", rx: "4", fill: "#ECE6D9", stroke: "#1C1D20", "stroke-width": "2.6" }, wtc);
    el("rect", { x: "-16", y: "30", width: "32", height: "28", rx: "4", fill: "#ECE6D9", stroke: "#1C1D20", "stroke-width": "2.6" }, wtc);
    el("circle", { cx: "0", cy: "0", r: "34", fill: "#FDFBF7", stroke: "#1C1D20", "stroke-width": "3.2", filter: "url(#pencil-tooth)" }, wtc);
    el("line", { x1: "0", y1: "0", x2: "0", y2: "-19", stroke: "#1C1D20", "stroke-width": "3", "stroke-linecap": "round" }, wtc);
    el("line", { x1: "0", y1: "0", x2: "15", y2: "6", stroke: "#1C1D20", "stroke-width": "2.6", "stroke-linecap": "round" }, wtc);
    el("rect", { x: "33", y: "-6", width: "8", height: "12", rx: "2", fill: "#1C1D20" }, wtc);
    slash(wtc, "slash-watch");

    // Phone (right)
    const phn = el("g", { id: "icon-phone", transform: "translate(220, 0)", opacity: "0" }, wrap);
    el("rect", { x: "-30", y: "-50", width: "60", height: "100", rx: "10", fill: "#FDFBF7", stroke: "#1C1D20", "stroke-width": "3.2", filter: "url(#pencil-tooth)" }, phn);
    el("rect", { x: "-22", y: "-36", width: "44", height: "66", rx: "4", fill: "#ECE6D9", stroke: "#1C1D20", "stroke-width": "1.6" }, phn);
    const pTxt = el("text", { x: "0", y: "2", "text-anchor": "middle", fill: "#1C1D20", "font-size": "15", "font-weight": "700", "font-family": "var(--font-mono)" }, phn);
    pTxt.textContent = "12:00";
    el("circle", { cx: "0", cy: "40", r: "3.5", fill: "#1C1D20" }, phn);
    slash(phn, "slash-phone");

    return wrap;
  }

  function buildStage(svgRoot) {
    const defs = el("defs", {}, svgRoot);
    const pencilFilter = el("filter", { id: "pencil-tooth", x: "-5%", y: "-5%", width: "110%", height: "110%" }, defs);
    el("feTurbulence", { type: "fractalNoise", baseFrequency: "0.05", numOctaves: "2", seed: "5", result: "noise" }, pencilFilter);
    el("feDisplacementMap", { in: "SourceGraphic", in2: "noise", scale: "1.2", xChannelSelector: "R", yChannelSelector: "G" }, pencilFilter);

    // 3 nested wrappers for guaranteed X = 540 center lock
    const pos = el("g", { id: "hero-pos", transform: "translate(540, 620)" }, svgRoot);
    const scale = el("g", { id: "hero-scale" }, pos);
    const rotor = el("g", { id: "hero-rotor" }, scale);

    // Physical midpoint vertical dashed line (moves with active rope)
    const midLine = el("g", { id: "midpoint-line", opacity: "0" }, rotor);
    el("line", {
      x1: "0", y1: "-188", x2: "0", y2: "-48",
      stroke: "#D97706", "stroke-width": "2.6", "stroke-dasharray": "7 7",
    }, midLine);
    const midLbl = el("text", {
      id: "midpoint-lbl", x: "0", y: "-204", "text-anchor": "middle",
      fill: "#D97706", "font-size": "24", "font-weight": "700", "font-family": "var(--font-mono)",
    }, midLine);
    midLbl.textContent = "middle";
    const midQ = el("text", {
      id: "midpoint-q", x: "0", y: "-198", "text-anchor": "middle",
      fill: "#D97706", "font-size": "52", "font-weight": "700", "font-family": "var(--font-serif)",
      opacity: "0",
    }, midLine);
    midQ.textContent = "?";

    // Two distinct wavy hatched ropes (Rope 1 thin->thick, Rope 2 thick->thin->thick hourglass)
    const rope1 = buildRope(rotor, defs, "rope1", -115, rope1HalfThick);
    const rope2 = buildRope(rotor, defs, "rope2", 115, rope2HalfThick);

    // Brackets for uneven density explanation (fast cobalt / slow amber)
    const bFast = buildBracket(rotor, "bracket-fast", -380, 16, -52, "#2563EB", "fast");
    const bSlow = buildBracket(rotor, "bracket-slow", 24, 380, -52, "#D97706", "slow");

    // Brackets for wrong intuition (10 min | 50 min)
    const b10 = buildBracket(rotor, "bracket-10", -380, -4, 58, "#2563EB", "10 minutes");
    const b50 = buildBracket(rotor, "bracket-50", 4, 380, 58, "#D97706", "50 minutes");

    // Brackets for Rope 2 mid-burn during full dual-rope proof
    const bBurned = buildBracket(rotor, "bracket-burned", -380, 58, 178, "#2563EB", "30 min burned");
    const bLeft = buildBracket(rotor, "bracket-left", 66, 380, 178, "#D97706", "30 min left");

    // Meeting point marker for off-center uneven proof
    const meetDot = el("g", { id: "meet-marker", opacity: "0", transform: "translate(122, 0)" }, rotor);
    el("circle", { cx: "0", cy: "0", r: "14", fill: "#F7F4EE", stroke: "#15803D", "stroke-width": "4" }, meetDot);
    el("circle", { id: "meet-pulse", cx: "0", cy: "0", r: "14", fill: "none", stroke: "#15803D", "stroke-width": "3", opacity: "0" }, meetDot);

    // Rope result text labels (appear when ropes vanish into ash in full solution)
    const r1Done = el("text", {
      id: "rope1-done", x: "0", y: "-105", "text-anchor": "middle",
      fill: "#2563EB", "font-size": "44", "font-weight": "700", "font-family": "var(--font-serif)",
      opacity: "0",
    }, rotor);
    r1Done.textContent = "30 minutes";

    const r2Done = el("text", {
      id: "rope2-done", x: "0", y: "125", "text-anchor": "middle",
      fill: "#15803D", "font-size": "44", "font-weight": "700", "font-family": "var(--font-serif)",
      opacity: "0",
    }, rotor);
    r2Done.textContent = "15 minutes";

    // Lighter & No-Time-Tools icons
    const lighter = buildLighter(rotor);
    const tools = buildTimeToolIcons(rotor);

    return {
      pos, scale, rotor, midLine, midLbl, midQ,
      rope1, rope2, bFast, bSlow, b10, b50, bBurned, bLeft,
      meetDot, r1Done, r2Done, lighter, tools,
      ropeX, ropeCenterY,
    };
  }

  return { el, buildStage, ropeX, ropeCenterY };
})();
