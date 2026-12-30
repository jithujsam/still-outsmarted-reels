/* ============================================================================
 * White Paper + Black Pencil Revolver Cylinder SVG Primitives
 * Strict X = 540 px center lock:
 *   - #cylinder-pos    translates ONLY (540, Y) — no scale/rotate
 *   - #cylinder-scale  scales strictly around local (0, 0) via svgOrigin:"0 0"
 *   - #cylinder-rotor  rotates strictly around local (0, 0) via svgOrigin:"0 0"
 * Exact Radii (scale 1.0):
 *   - Outer cylinder rim:      R = 205 px (diameter 410 px)
 *   - Chamber orbit radius:    orbitR = 124 px, hole R = 48 px
 *   - Radial numbers (1..6):   numR = 251 px (R + 46)
 *   - Outer arcs & NEXT arrow: arcR = 297 px (R + 92)
 * ============================================================================ */

window.PencilCylinder = (function () {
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

  function build(svgRoot) {
    // SVG defs: subtle pencil wobble filter + colored-pencil hatch patterns
    const defs = el("defs", {}, svgRoot);

    const pencilFilter = el("filter", { id: "pencil-tooth", x: "-5%", y: "-5%", width: "110%", height: "110%" }, defs);
    el("feTurbulence", { type: "fractalNoise", baseFrequency: "0.055", numOctaves: "2", seed: "7", result: "noise" }, pencilFilter);
    el("feDisplacementMap", { in: "SourceGraphic", in2: "noise", scale: "1.35", xChannelSelector: "R", yChannelSelector: "G" }, pencilFilter);

    // Amber colored-pencil diagonal hatch
    const amberHatch = el("pattern", { id: "hatch-amber", width: "8", height: "8", patternUnits: "userSpaceOnUse", patternTransform: "rotate(42)" }, defs);
    el("rect", { width: "8", height: "8", fill: "rgba(217, 119, 6, 0.24)" }, amberHatch);
    el("line", { x1: "0", y1: "0", x2: "0", y2: "8", stroke: "#D97706", "stroke-width": "2.4", opacity: "0.6" }, amberHatch);

    // Crimson red pencil hatch (clicked top-center chamber)
    const redHatch = el("pattern", { id: "hatch-red", width: "9", height: "9", patternUnits: "userSpaceOnUse", patternTransform: "rotate(-40)" }, defs);
    el("rect", { width: "9", height: "9", fill: "rgba(220, 38, 38, 0.14)" }, redHatch);
    el("line", { x1: "0", y1: "0", x2: "0", y2: "9", stroke: "#DC2626", "stroke-width": "1.6", opacity: "0.45" }, redHatch);

    // Cobalt blue pencil hatch (empty chambers 3..6)
    const cobaltHatch = el("pattern", { id: "hatch-cobalt", width: "10", height: "10", patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
    el("rect", { width: "10", height: "10", fill: "rgba(37, 99, 235, 0.10)" }, cobaltHatch);
    el("line", { x1: "0", y1: "0", x2: "0", y2: "10", stroke: "#2563EB", "stroke-width": "1.3", opacity: "0.28" }, cobaltHatch);

    // Pure translation wrapper ALWAYS centered at X = 540
    const pos = el("g", { id: "cylinder-pos", transform: "translate(540, 760)" }, svgRoot);
    // Pure scale wrapper around local (0, 0)
    const root = el("g", { id: "cylinder-scale" }, pos);

    // Scene 10 outer arcs at R = 297 px (R + 92, cleanly OUTSIDE numbers at R = 251)
    const arcsGroup = el("g", { id: "verdict-arcs", opacity: "0", filter: "url(#pencil-tooth)" }, root);
    // Indigo/Cobalt arc spanning chambers 3..6 (10deg -> 230deg, len ≈ 1140)
    el("path", {
      id: "arc-cobalt",
      d: arcPath(297, 10, 230),
      fill: "none",
      stroke: "#2563EB",
      "stroke-width": "7",
      "stroke-linecap": "round",
      "stroke-dasharray": "1150",
      "stroke-dashoffset": "1150",
    }, arcsGroup);
    // Amber arc spanning chambers 1..2 (-110deg -> -10deg, len ≈ 518)
    el("path", {
      id: "arc-amber",
      d: arcPath(297, -110, -10),
      fill: "none",
      stroke: "#D97706",
      "stroke-width": "7",
      "stroke-linecap": "round",
      "stroke-dasharray": "530",
      "stroke-dashoffset": "530",
    }, arcsGroup);
    // Travelling ink dot along cobalt arc
    const travelDot = el("circle", {
      id: "verdict-travel-dot",
      cx: "297",
      cy: "0",
      r: "8",
      fill: "#2563EB",
      stroke: "#F7F4EE",
      "stroke-width": "2",
      opacity: "0",
    }, arcsGroup);

    function arrowheadPath(r, endDeg, clockwise = true, size = 14) {
      const rad = (endDeg * Math.PI) / 180;
      const x = r * Math.cos(rad);
      const y = r * Math.sin(rad);
      // Tangent unit vector along circle
      const tx = clockwise ? -Math.sin(rad) : Math.sin(rad);
      const ty = clockwise ? Math.cos(rad) : -Math.cos(rad);
      // Radial outward normal
      const nx = Math.cos(rad);
      const ny = Math.sin(rad);
      // Tip slightly past endpoint, two wings back along -tangent
      const tipX = x + tx * (size * 0.45);
      const tipY = y + ty * (size * 0.45);
      const wing1X = x - tx * (size * 0.85) + nx * (size * 0.58);
      const wing1Y = y - ty * (size * 0.85) + ny * (size * 0.58);
      const wing2X = x - tx * (size * 0.85) - nx * (size * 0.58);
      const wing2Y = y - ty * (size * 0.85) - ny * (size * 0.58);
      return `M ${wing1X.toFixed(1)} ${wing1Y.toFixed(1)} L ${tipX.toFixed(1)} ${tipY.toFixed(1)} L ${wing2X.toFixed(1)} ${wing2Y.toFixed(1)}`;
    }

    // Curved pencil spin arrow (Scene 3 & 4): above right (12 -> 2 o'clock), seamless head!
    const spinArrow = el("g", { id: "spin-arrow", opacity: "0", filter: "url(#pencil-tooth)" }, root);
    const spinArrowPath = el("path", {
      id: "spin-arrow-path",
      d: arcPath(246, -82, -18),
      fill: "none",
      stroke: "#1C1D20",
      "stroke-width": "3.4",
      "stroke-linecap": "round",
      "stroke-dasharray": "285",
      "stroke-dashoffset": "285",
    }, spinArrow);
    el("path", {
      id: "spin-arrow-head",
      d: arrowheadPath(246, -18, true, 16),
      fill: "none",
      stroke: "#1C1D20",
      "stroke-width": "3.4",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      opacity: "0",
    }, spinArrow);

    // Curved "next" arrow (Scene 9): bottom at R = 297 px (R + 92), seamless head!
    const nextArrow = el("g", { id: "next-arrow", opacity: "0", filter: "url(#pencil-tooth)" }, root);
    el("path", {
      id: "next-arrow-path",
      d: arcPath(297, 120, 60),
      fill: "none",
      stroke: "#D97706",
      "stroke-width": "3.6",
      "stroke-linecap": "round",
      "stroke-dasharray": "320",
      "stroke-dashoffset": "320",
    }, nextArrow);
    el("path", {
      id: "next-arrow-head",
      d: arrowheadPath(297, 60, false, 16),
      fill: "none",
      stroke: "#D97706",
      "stroke-width": "3.6",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    }, nextArrow);
    const nextLabel = el("text", {
      x: "0",
      y: "336",
      "text-anchor": "middle",
      fill: "#D97706",
      "font-size": "24",
      "font-weight": "700",
      "font-family": "var(--font-mono)",
      "letter-spacing": "0.14em",
    }, nextArrow);
    nextLabel.textContent = "NEXT";

    // Rotating rotor group around local (0, 0)
    const rotor = el("g", { id: "cylinder-rotor" }, root);

    // Outer cylinder paper fill (soft warm cream card so graphite reads crisply)
    const outerFill = el("circle", {
      id: "outer-fill",
      cx: "0",
      cy: "0",
      r: "205",
      fill: "#FDFBF7",
      opacity: "0",
    }, rotor);

    // Pencil double-stroke ghost ring (ultra-subtle drafted feel)
    const outerGhost = el("circle", {
      id: "outer-ghost",
      cx: "0",
      cy: "0",
      r: "208.5",
      fill: "none",
      stroke: "#1C1D20",
      "stroke-width": "1.1",
      opacity: "0",
      "stroke-dasharray": "18 10 34 8 12 14",
    }, rotor);

    // Subtle drafted tick marks around inner rim (24 marks)
    const ticks = el("g", { id: "draft-ticks", opacity: "0" }, rotor);
    for (let i = 0; i < 24; i++) {
      const a = (i * 15 * Math.PI) / 180;
      const r1 = i % 4 === 0 ? 186 : 194;
      const r2 = 202;
      el("line", {
        x1: (r1 * Math.cos(a)).toFixed(1),
        y1: (r1 * Math.sin(a)).toFixed(1),
        x2: (r2 * Math.cos(a)).toFixed(1),
        y2: (r2 * Math.sin(a)).toFixed(1),
        stroke: "#1C1D20",
        "stroke-width": i % 4 === 0 ? "1.8" : "1.1",
        opacity: i % 4 === 0 ? "0.45" : "0.22",
      }, ticks);
    }

    // Main hand-drawn outer graphite ring (R=205 -> circumference = 1288.05)
    // Start rotation -90deg so clockwise draw-on begins cleanly at 12 o'clock!
    const outerRing = el("circle", {
      id: "outer-ring",
      cx: "0",
      cy: "0",
      r: "205",
      fill: "none",
      stroke: "#1C1D20",
      "stroke-width": "3.4",
      "stroke-linecap": "round",
      "stroke-dasharray": "1290",
      "stroke-dashoffset": "1290",
      transform: "rotate(-90)",
      filter: "url(#pencil-tooth)",
    }, rotor);

    // Center axle pin (circumference of r=26 ≈ 163.36)
    const centerPinGroup = el("g", { id: "center-pin", filter: "url(#pencil-tooth)" }, rotor);
    const centerPinRing = el("circle", {
      id: "center-pin-ring",
      cx: "0",
      cy: "0",
      r: "26",
      fill: "#F7F4EE",
      stroke: "#1C1D20",
      "stroke-width": "2.6",
      "stroke-dasharray": "165",
      "stroke-dashoffset": "165",
    }, centerPinGroup);
    const centerPinDot = el("circle", {
      id: "center-pin-dot",
      cx: "0",
      cy: "0",
      r: "9",
      fill: "#1C1D20",
      opacity: "0",
    }, centerPinGroup);

    // Radial numbers (1..6) at R = 251 px (cylinder_radius + 46)
    const numbersGroup = el("g", { id: "chamber-numbers" }, rotor);

    const chamberAngles = [-90, -30, 30, 90, 150, 210];
    const orbitR = 124;
    const holeR = 48;
    const numR = 251;
    const innerCirc = 2 * Math.PI * holeR; // ~301.6

    const chambers = [];
    for (let i = 0; i < 6; i++) {
      const idx = i + 1;
      const rad = (chamberAngles[i] * Math.PI) / 180;
      const cx = orbitR * Math.cos(rad);
      const cy = orbitR * Math.sin(rad);

      const cg = el("g", { id: `chamber-${idx}`, transform: `translate(${cx.toFixed(1)}, ${cy.toFixed(1)})` }, rotor);

      // Chamber hole stroke (neutral black graphite pencil #1C1D20)
      const ring = el("circle", {
        id: `chamber-ring-${idx}`,
        cx: "0",
        cy: "0",
        r: String(holeR),
        fill: "#F7F4EE",
        stroke: "#1C1D20",
        "stroke-width": "2.4",
        "stroke-dasharray": innerCirc.toFixed(1),
        "stroke-dashoffset": innerCirc.toFixed(1),
        transform: "rotate(-90)",
        filter: "url(#pencil-tooth)",
      }, cg);

      // Expanding halo / pulse ring (hidden at rest)
      const pulse = el("circle", {
        id: `chamber-pulse-${idx}`,
        cx: "0",
        cy: "0",
        r: String(holeR),
        fill: "none",
        stroke: "#D97706",
        "stroke-width": "3.5",
        opacity: "0",
      }, cg);

      // Bullet cap (warm amber/ochre pencil fill + dark outline + inner primer)
      const bullet = el("g", { id: `bullet-${idx}`, opacity: "0" }, cg);
      // Soft amber heartbeat glow halo
      el("circle", {
        id: `bullet-halo-${idx}`,
        cx: "0",
        cy: "0",
        r: "44",
        fill: "rgba(217, 119, 6, 0.22)",
        opacity: "0",
      }, bullet);
      el("circle", {
        cx: "0",
        cy: "0",
        r: "38",
        fill: "#D97706",
        stroke: "#1C1D20",
        "stroke-width": "2.5",
        filter: "url(#pencil-tooth)",
      }, bullet);
      el("circle", {
        cx: "0",
        cy: "0",
        r: "38",
        fill: "url(#hatch-amber)",
      }, bullet);
      el("circle", {
        cx: "0",
        cy: "0",
        r: "13",
        fill: "#92400E",
        stroke: "#1C1D20",
        "stroke-width": "1.8",
      }, bullet);
      // Tiny highlight arc for tactile pencil sheen
      el("path", {
        d: arcPath(28, -145, -95),
        fill: "none",
        stroke: "#FEF3C7",
        "stroke-width": "2.2",
        "stroke-linecap": "round",
        opacity: "0.75",
      }, bullet);

      // "1/4" label inside empty chambers (Scene 9)
      const frac = el("text", {
        id: `frac-${idx}`,
        x: "0",
        y: "10",
        "text-anchor": "middle",
        fill: "#2563EB",
        "font-size": "27",
        "font-weight": "700",
        "font-family": "var(--font-serif)",
        opacity: "0",
      }, cg);
      frac.textContent = "1/4";

      // Crisp selection / radar ring
      const sel = el("circle", {
        id: `sel-${idx}`,
        cx: "0",
        cy: "0",
        r: "54",
        fill: "none",
        stroke: "#1C1D20",
        "stroke-width": "4.5",
        opacity: "0",
        filter: "url(#pencil-tooth)",
      }, cg);

      // Radial number outside rim (R = 251 px) — individual opacity 0 until 0:56
      const nx = numR * Math.cos(rad);
      const ny = numR * Math.sin(rad) + 11;
      const numText = el("text", {
        id: `chamber-num-${idx}`,
        x: nx.toFixed(1),
        y: ny.toFixed(1),
        "text-anchor": "middle",
        fill: "#1C1D20",
        "font-size": "32",
        "font-weight": "700",
        "font-family": "var(--font-serif)",
        opacity: "0",
      }, numbersGroup);
      numText.textContent = String(idx);

      chambers.push({ idx, group: cg, ring, pulse, bullet, frac, sel, numText });
    }

    // Fixed crimson red clicked-chamber marker ON TOP of rotor (12 o'clock top-center!)
    const fixedClickMark = el("g", { id: "fixed-click-mark", opacity: "0", transform: "translate(0, -124)", filter: "url(#pencil-tooth)" }, root);
    el("circle", { cx: "0", cy: "0", r: "48", fill: "url(#hatch-red)", stroke: "#DC2626", "stroke-width": "4.0" }, fixedClickMark);
    el("circle", { id: "fixed-click-pulse", cx: "0", cy: "0", r: "48", fill: "none", stroke: "#DC2626", "stroke-width": "3.0", opacity: "0" }, fixedClickMark);

    // Separate top pointer triangle strictly centered at X = 540, height = 24 px
    const pointer = el("g", { id: "top-pointer", opacity: "0", filter: "url(#pencil-tooth)" }, svgRoot);
    el("polygon", {
      points: "524,0 556,0 540,24",
      fill: "#1C1D20",
    }, pointer);

    return {
      pos, root, rotor, outerFill, outerGhost, ticks, outerRing,
      centerPinRing, centerPinDot, numbersGroup, spinArrow, spinArrowPath,
      nextArrow, arcsGroup, travelDot, fixedClickMark, pointer, chambers
    };
  }

  return { el, build, arcPath };
})();
