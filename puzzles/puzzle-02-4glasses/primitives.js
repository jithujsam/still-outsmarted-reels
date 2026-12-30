/* ============================================================================
 * Puzzle 02: The Blind Bartender's 4 Glasses — White Paper + Black Pencil SVG
 * Reusable flat-vector primitives (@still_outsmarted)
 * Strict X = 540 center lock via nested wrappers:
 *   #hero-pos (translate 540, Y) -> #hero-scale (scale 0,0) -> #hero-rotor
 * ============================================================================ */

window.GlassPrimitives = (function () {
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

  function arrowheadPath(r, endDeg, clockwise = true, size = 15) {
    const rad = (endDeg * Math.PI) / 180;
    const x = r * Math.cos(rad);
    const y = r * Math.sin(rad);
    const tx = clockwise ? -Math.sin(rad) : Math.sin(rad);
    const ty = clockwise ? Math.cos(rad) : -Math.cos(rad);
    const nx = Math.cos(rad);
    const ny = Math.sin(rad);
    const tipX = x + tx * (size * 0.45);
    const tipY = y + ty * (size * 0.45);
    const w1x = x - tx * (size * 0.85) + nx * (size * 0.58);
    const w1y = y - ty * (size * 0.85) + ny * (size * 0.58);
    const w2x = x - tx * (size * 0.85) - nx * (size * 0.58);
    const w2y = y - ty * (size * 0.85) - ny * (size * 0.58);
    return `M ${w1x.toFixed(1)} ${w1y.toFixed(1)} L ${tipX.toFixed(1)} ${tipY.toFixed(1)} L ${w2x.toFixed(1)} ${w2y.toFixed(1)}`;
  }

  function ensureDefs(svgRoot) {
    let defs = svgRoot.querySelector("defs");
    if (defs) return defs;
    defs = el("defs", {}, svgRoot);

    const pencilFilter = el("filter", { id: "pencil-tooth", x: "-6%", y: "-6%", width: "112%", height: "112%" }, defs);
    el("feTurbulence", { type: "fractalNoise", baseFrequency: "0.052", numOctaves: "2", seed: "9", result: "noise" }, pencilFilter);
    el("feDisplacementMap", { in: "SourceGraphic", in2: "noise", scale: "1.25", xChannelSelector: "R", yChannelSelector: "G" }, pencilFilter);

    const amberHatch = el("pattern", { id: "hatch-amber", width: "8", height: "8", patternUnits: "userSpaceOnUse", patternTransform: "rotate(42)" }, defs);
    el("rect", { width: "8", height: "8", fill: "rgba(217, 119, 6, 0.22)" }, amberHatch);
    el("line", { x1: "0", y1: "0", x2: "0", y2: "8", stroke: "#D97706", "stroke-width": "2.0", opacity: "0.52" }, amberHatch);

    const cobaltHatch = el("pattern", { id: "hatch-cobalt", width: "10", height: "10", patternUnits: "userSpaceOnUse", patternTransform: "rotate(-45)" }, defs);
    el("rect", { width: "10", height: "10", fill: "rgba(37, 99, 235, 0.09)" }, cobaltHatch);
    el("line", { x1: "0", y1: "0", x2: "0", y2: "10", stroke: "#2563EB", "stroke-width": "1.3", opacity: "0.24" }, cobaltHatch);

    const greenHatch = el("pattern", { id: "hatch-green", width: "9", height: "9", patternUnits: "userSpaceOnUse", patternTransform: "rotate(40)" }, defs);
    el("rect", { width: "9", height: "9", fill: "rgba(21, 128, 61, 0.14)" }, greenHatch);
    el("line", { x1: "0", y1: "0", x2: "0", y2: "9", stroke: "#15803D", "stroke-width": "1.6", opacity: "0.35" }, greenHatch);

    return defs;
  }

  // Exact square corner coordinates relative to table center (0, 0)
  // 0: TL, 1: TR, 2: BR, 3: BL
  const CORNERS = [
    { id: 0, name: "TL", x: -125, y: -125, badgeX: -125, badgeY: -214 },
    { id: 1, name: "TR", x:  125, y: -125, badgeX:  125, badgeY: -214 },
    { id: 2, name: "BR", x:  125, y:  125, badgeX:  125, badgeY:  216 },
    { id: 3, name: "BL", x: -125, y:  125, badgeX: -125, badgeY:  216 },
  ];

  // Builds a single glass node centered at (0, 0) with radius 44 px
  // Visual states: "U" (cobalt UP open rim), "D" (amber DOWN inverted dome), "?" (blind/unknown), win ring optional
  function buildGlass(parent, prefix, idx, initState = "U") {
    const c = CORNERS[idx];
    const outer = el("g", { id: `${prefix}-glass-pos-${idx}`, transform: `translate(${c.x}, ${c.y})` }, parent);
    const flip = el("g", { id: `${prefix}-glass-flip-${idx}` }, outer);

    // Subtle green win ring halo (behind glass)
    const winRing = el("circle", {
      id: `${prefix}-win-ring-${idx}`,
      cx: "0", cy: "0", r: "56",
      fill: "rgba(21, 128, 61, 0.14)",
      stroke: "#15803D", "stroke-width": "3.8",
      opacity: "0",
    }, flip);

    // Selection dashed square bracket around corner
    const selBracket = el("g", { id: `${prefix}-sel-${idx}`, opacity: "0" }, outer);
    const b = 56, l = 17;
    const bPath = [
      `M ${-b} ${-b + l} L ${-b} ${-b} L ${-b + l} ${-b}`,
      `M ${b - l} ${-b} L ${b} ${-b} L ${b} ${-b + l}`,
      `M ${b} ${b - l} L ${b} ${b} L ${b - l} ${b}`,
      `M ${-b + l} ${b} L ${-b} ${b} L ${-b} ${b - l}`,
    ].join(" ");
    el("path", { d: bPath, fill: "none", stroke: "#1C1D20", "stroke-width": "3.5", "stroke-linecap": "round", "stroke-linejoin": "round" }, selBracket);

    // --- State U: Open UP glass (Cobalt Blue #2563EB) ---
    const gU = el("g", { id: `${prefix}-g${idx}-U`, opacity: initState === "U" ? "1" : "0" }, flip);
    el("circle", { cx: "0", cy: "0", r: "44", fill: "#FDFBF7", stroke: "#2563EB", "stroke-width": "4.2", filter: "url(#pencil-tooth)" }, gU);
    el("circle", { cx: "0", cy: "0", r: "44", fill: "url(#hatch-cobalt)" }, gU);
    el("circle", { cx: "0", cy: "0", r: "34", fill: "#FFFFFF", stroke: "#2563EB", "stroke-width": "2.0", opacity: "0.75" }, gU);
    el("path", { d: arcPath(28, -145, -35), fill: "none", stroke: "#2563EB", "stroke-width": "2.0", "stroke-linecap": "round", opacity: "0.55" }, gU);
    const txtU = el("text", { x: "0", y: "15", "text-anchor": "middle", fill: "#2563EB", "font-size": "44", "font-weight": "700", "font-family": "var(--font-serif)" }, gU);
    txtU.textContent = "U";

    // --- State D: Inverted DOWN glass (Amber #D97706) ---
    const gD = el("g", { id: `${prefix}-g${idx}-D`, opacity: initState === "D" ? "1" : "0" }, flip);
    el("circle", { cx: "0", cy: "0", r: "44", fill: "url(#hatch-amber)", stroke: "#D97706", "stroke-width": "4.0", "stroke-dasharray": "7 5", filter: "url(#pencil-tooth)" }, gD);
    el("circle", { cx: "0", cy: "0", r: "27", fill: "#FDFBF7", stroke: "#D97706", "stroke-width": "2.8" }, gD);
    const txtD = el("text", { x: "0", y: "14", "text-anchor": "middle", fill: "#B45309", "font-size": "40", "font-weight": "700", "font-family": "var(--font-serif)" }, gD);
    txtD.textContent = "D";

    // --- State ?: Blind / Unknown / Spinning (Graphite #1C1D20) ---
    const gQ = el("g", { id: `${prefix}-g${idx}-Q`, opacity: initState === "?" ? "1" : "0" }, flip);
    el("circle", { cx: "0", cy: "0", r: "44", fill: "#ECE6D9", stroke: "#1C1D20", "stroke-width": "3.0", "stroke-dasharray": "6 6", filter: "url(#pencil-tooth)" }, gQ);
    const txtQ = el("text", { x: "0", y: "15", "text-anchor": "middle", fill: "#1C1D20", "font-size": "44", "font-weight": "700", "font-family": "var(--font-serif)", "font-style": "italic" }, gQ);
    txtQ.textContent = "?";

    // External corner label badge (cleanly >= 38px outside glass rim)
    const badge = el("text", {
      id: `${prefix}-badge-${idx}`,
      x: String(c.badgeX),
      y: String(c.badgeY),
      "text-anchor": "middle",
      "dominant-baseline": "central",
      fill: initState === "U" ? "#2563EB" : initState === "D" ? "#D97706" : "#5C5E66",
      "font-size": "24",
      "font-weight": "700",
      "font-family": "var(--font-mono)",
      opacity: "0",
    }, parent);
    badge.textContent = initState;

    function setState(st) {
      gU.setAttribute("opacity", st === "U" ? "1" : "0");
      gD.setAttribute("opacity", st === "D" ? "1" : "0");
      gQ.setAttribute("opacity", st === "?" ? "1" : "0");
      badge.textContent = st;
      badge.setAttribute("fill", st === "U" ? "#2563EB" : st === "D" ? "#D97706" : "#5C5E66");
    }

    function setWin(on) {
      winRing.setAttribute("opacity", on ? "1" : "0");
    }

    function setSel(on, color = "#1C1D20") {
      selBracket.setAttribute("opacity", on ? "1" : "0");
      selBracket.querySelector("path").setAttribute("stroke", color);
    }

    return { outer, flip, gU, gD, gQ, badge, winRing, selBracket, setState, setWin, setSel };
  }

  // Minimalist Blindfold pencil icon
  function buildBlindfold(parent) {
    const g = el("g", { id: "blindfold-icon", opacity: "0", transform: "translate(0, -342)", filter: "url(#pencil-tooth)" }, parent);
    // Straps curving outward
    el("path", { d: "M -62 -2 C -88 -8, -104 2, -112 10", fill: "none", stroke: "#1C1D20", "stroke-width": "3.5", "stroke-linecap": "round" }, g);
    el("path", { d: "M 62 -2 C 88 -8, 104 2, 112 10", fill: "none", stroke: "#1C1D20", "stroke-width": "3.5", "stroke-linecap": "round" }, g);
    // Mask body
    el("path", {
      d: "M -64 -18 Q 0 -30, 64 -18 Q 70 0, 56 18 Q 28 24, 12 10 Q 0 0, -12 10 Q -28 24, -56 18 Q -70 0, -64 -18 Z",
      fill: "#1C1D20", stroke: "#1C1D20", "stroke-width": "2.4", "stroke-linejoin": "round",
    }, g);
    // Subtle light cloth highlight line
    el("path", { d: "M -42 -10 Q -14 -16, 0 -12", fill: "none", stroke: "#F7F4EE", "stroke-width": "2.2", "stroke-linecap": "round", opacity: "0.45" }, g);
    // Label
    const lbl = el("text", { x: "0", y: "44", "text-anchor": "middle", fill: "#5C5E66", "font-size": "20", "font-weight": "700", "font-family": "var(--font-mono)", "letter-spacing": "0.14em" }, g);
    lbl.textContent = "BLINDFOLDED";
    return g;
  }

  // Desk Service Bell icon with green soundwaves
  function buildBell(parent, id, x, y, scale = 1.0) {
    const g = el("g", { id, opacity: "0", transform: `translate(${x}, ${y}) scale(${scale})`, filter: "url(#pencil-tooth)" }, parent);
    // Soundwave arcs
    const waves = el("g", { id: `${id}-waves`, opacity: "0" }, g);
    el("path", { d: arcPath(54, -145, -105), fill: "none", stroke: "#15803D", "stroke-width": "3.2", "stroke-linecap": "round" }, waves);
    el("path", { d: arcPath(54, -75, -35), fill: "none", stroke: "#15803D", "stroke-width": "3.2", "stroke-linecap": "round" }, waves);
    el("path", { d: arcPath(68, -148, -108), fill: "none", stroke: "#15803D", "stroke-width": "2.2", "stroke-linecap": "round", opacity: "0.65" }, waves);
    el("path", { d: arcPath(68, -72, -32), fill: "none", stroke: "#15803D", "stroke-width": "2.2", "stroke-linecap": "round", opacity: "0.65" }, waves);
    // Bell plunger button
    el("line", { x1: "0", y1: "-46", x2: "0", y2: "-34", stroke: "#1C1D20", "stroke-width": "4" }, g);
    el("rect", { x: "-10", y: "-52", width: "20", height: "8", rx: "3", fill: "#15803D", stroke: "#1C1D20", "stroke-width": "2.4" }, g);
    // Dome
    el("path", { d: "M -38 0 A 38 36 0 0 1 38 0 Z", fill: "url(#hatch-green)", stroke: "#15803D", "stroke-width": "3.6", "stroke-linejoin": "round" }, g);
    // Highlight
    el("path", { d: arcPath(26, -150, -110), fill: "none", stroke: "#FFFFFF", "stroke-width": "3", "stroke-linecap": "round", opacity: "0.7" }, g);
    // Base rim
    el("rect", { x: "-46", y: "0", width: "92", height: "12", rx: "5", fill: "#1C1D20" }, g);
    return { g, waves };
  }

  // Reusable connector line between any two corner indices (0..3)
  function buildConnector(parent, id, i, j, color = "#1C1D20", width = 6, dash = "12 8") {
    const a = CORNERS[i], b = CORNERS[j];
    const line = el("line", {
      id, x1: String(a.x), y1: String(a.y), x2: String(b.x), y2: String(b.y),
      stroke: color, "stroke-width": String(width), "stroke-linecap": "round",
      "stroke-dasharray": dash, opacity: "0", filter: "url(#pencil-tooth)",
    }, parent);
    return line;
  }

  // Full reusable table assembly (works for both Hero table and Mini-tables!)
  function buildTable(svgRoot, prefix, initStates = ["U", "D", "U", "U"], showRim = true) {
    ensureDefs(svgRoot);
    const group = el("g", { id: `${prefix}-table` }, svgRoot);

    // Outer table surface
    const rim = el("circle", {
      id: `${prefix}-rim`, cx: "0", cy: "0", r: "270",
      fill: "#FDFBF7", stroke: "#1C1D20", "stroke-width": "4.0",
      filter: "url(#pencil-tooth)",
    }, group);
    const innerGroove = el("circle", {
      id: `${prefix}-groove`, cx: "0", cy: "0", r: "250",
      fill: "none", stroke: "#1C1D20", "stroke-width": "1.2",
      "stroke-dasharray": "14 10", opacity: "0.26",
    }, group);
    // Subtle square guide connecting 4 corners
    const sqGuide = el("rect", {
      id: `${prefix}-sq-guide`, x: "-125", y: "-125", width: "250", height: "250",
      fill: "none", stroke: "#1C1D20", "stroke-width": "1.6",
      "stroke-dasharray": "8 8", opacity: "0.22",
    }, group);

    // Diagonal proof halos (for Turn 2: "every adjacent pair touches 1 from each diagonal")
    const diagAHalo = el("line", {
      id: `${prefix}-diagA-halo`, x1: "-125", y1: "-125", x2: "125", y2: "125",
      stroke: "rgba(37, 99, 235, 0.25)", "stroke-width": "108", "stroke-linecap": "round", opacity: "0",
    }, group);
    const diagBHalo = el("line", {
      id: `${prefix}-diagB-halo`, x1: "125", y1: "-125", x2: "-125", y2: "125",
      stroke: "rgba(217, 119, 6, 0.25)", "stroke-width": "108", "stroke-linecap": "round", opacity: "0",
    }, group);

    // Center wood pivot mark
    el("circle", { cx: "0", cy: "0", r: "7", fill: "#1C1D20", opacity: "0.25" }, group);

    // Reusable pair connectors
    const connDiagA = buildConnector(group, `${prefix}-conn-diagA`, 0, 2, "#1C1D20", 6, "12 8");
    const connDiagB = buildConnector(group, `${prefix}-conn-diagB`, 1, 3, "#DC2626", 6, "12 8");
    const connAdjTop = buildConnector(group, `${prefix}-conn-adjTop`, 0, 1, "#1C1D20", 6, "12 8");
    const connAdjBot = buildConnector(group, `${prefix}-conn-adjBot`, 2, 3, "#1C1D20", 6, "12 8");

    // 4 Glasses
    const glasses = [0, 1, 2, 3].map((i) => buildGlass(group, prefix, i, initStates[i]));

    function setStates(arr) {
      arr.forEach((st, i) => glasses[i].setState(st));
    }

    function setWins(on) {
      glasses.forEach((g) => g.setWin(on));
    }

    return {
      group, rim, innerGroove, sqGuide, diagAHalo, diagBHalo,
      connDiagA, connDiagB, connAdjTop, connAdjBot, glasses,
      setStates, setWins,
    };
  }

  // Crimson curved spin arrows OUTSIDE table rim (R = 270 + 42 = 312 px)
  function buildSpinArrows(parent) {
    const g = el("g", { id: "spin-arrows", opacity: "0", filter: "url(#pencil-tooth)" }, parent);
    const arcs = [
      { s: -55, e: 30 },
      { s: 125, e: 210 },
    ];
    arcs.forEach((a, i) => {
      el("path", {
        id: `spin-arc-${i}`, d: arcPath(312, a.s, a.e),
        fill: "none", stroke: "#DC2626", "stroke-width": "5", "stroke-linecap": "round",
      }, g);
      el("path", {
        d: arrowheadPath(312, a.e, true, 16),
        fill: "none", stroke: "#DC2626", "stroke-width": "5", "stroke-linecap": "round", "stroke-linejoin": "round",
      }, g);
    });
    return g;
  }

  // Chaotic zigzag random-guessing arrows (Scene 6)
  function buildRandomZigzag(parent) {
    const g = el("g", { id: "random-zigzag", opacity: "0", filter: "url(#pencil-tooth)" }, parent);
    el("path", {
      d: "M -125 -125 L 125 125 L -125 125 L 125 -125 L 0 0 L -125 -125",
      fill: "none", stroke: "#DC2626", "stroke-width": "4.2", "stroke-dasharray": "10 7", "stroke-linejoin": "round",
    }, g);
    return g;
  }

  return {
    el, ensureDefs, arcPath, arrowheadPath, CORNERS,
    buildTable, buildSpinArrows, buildBlindfold, buildBell, buildRandomZigzag,
  };
})();
