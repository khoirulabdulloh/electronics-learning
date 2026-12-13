/* Circuit drawings for the Electronics Learning site: a realistic Arduino Uno (top view),
   a breadboard, parts (LED, resistor, push button) and wires, plus a "pin map".

   Usage (inline SVG with an id, then):
     Circuit.wiring(svgElement, {
       uno: { x: 10, y: 60 },                       // board position
       bb:  { x: 330, y: 50, cols: 30 },            // breadboard position
       parts: [ { type: "res", from: "3c", to: "7c", ohm: 220, label: "R1" },
                { type: "led", anode: "7e", cathode: "8e", color: "#E2412E", label: "LED1" },
                { type: "button", a: "4e", b: "6e", label: "S1" },     // button across the gap: legs in a/b columns, rows e and f
                { type: "buzzer", plus: "10e", minus: "12e", label: "BZ1" },
                { type: "servo", col: 20, row: "c", at: [480, 60] },   // 3-pin plug in columns 20-22 (GND, +5V, signal); body at [x, y] from the breadboard corner
                { type: "l293d", col: 8 },                              // chip across the gap, notch on the right: pins 8…1 in row e (cols 8…15), pins 9…16 in row f
                { type: "motor", a: "13c", b: "10d", at: [480, 80] },  // two leads into holes; body to the right of the breadboard
                { type: "seg7", col: 14 },                              // 7-segment display across the gap, columns 14-18: top pins g f COM a b, bottom pins e d COM c dp
                { type: "module", kind: "lcd" | "keypad" | "joystick" | "ioexp" | "rtc", col: 14, row: "c", pins: ["GND", "VCC", "SDA", "SCL"], at: [380, 40], text: ["Hello", ""] } ],
                                                                         // a module with a row of pins plugged into the breadboard and a cable to its body
       wires: also { from: "D2", to: "14j", via: 9 }: from a top pin, go down in column 9 and then along the target row (to reach the bottom half without crossing)
       wires: [ { from: "D9", to: "3a", color: "#D9621E", lane: 1, n: 1 },  // n = number badge
                { from: "8a", to: "T-8", color: "#1B2A41", n: 2 },
                { from: "GND", to: "T-28", color: "#1B2A41", lane: 0, n: 3 } ]
     });
     Circuit.pinmap(svgElement, { pins: [ { pin: "D9", text: "LED circuit (through 220 Ω)", color: "#D9621E" }, ... ] });

   Holes: "<column><row>" like "7e" (rows a–j), rails: "T-5", "T+5" (top), "B+5", "B-5" (bottom).
   Uno pins: D0–D13, A0–A5, GND (top header), GND2 / GND3 (power header), 5V, 3V3, VIN, AREF, SDA, SCL. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, a, parent, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in a) e.setAttribute(k, a[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }

  /* ---------------- Arduino Uno (local size 270 × 200) ---------------- */
  var TOP1 = ["SCL", "SDA", "AREF", "GND", "D13", "D12", "D11", "D10", "D9", "D8"];
  var TOP2 = ["D7", "D6", "D5", "D4", "D3", "D2", "D1", "D0"];
  var BOT1 = ["NC", "IOREF", "RESET", "3V3", "5V", "GND2", "GND3", "VIN"];
  var BOT2 = ["A0", "A1", "A2", "A3", "A4", "A5"];
  var PWM = { D3: 1, D5: 1, D6: 1, D9: 1, D10: 1, D11: 1 };
  function label(p) {
    if (p === "D1") return "TX 1"; if (p === "D0") return "RX 0";
    if (p === "GND2" || p === "GND3") return "GND"; if (p === "3V3") return "3.3V"; if (p === "NC") return "";
    if (p[0] === "D") return (PWM[p] ? "~" : "") + p.slice(1);
    return p;
  }
  function unoPins() {
    var m = {};
    TOP1.forEach(function (p, i) { m[p] = [86 + i * 10, 10, "top"]; });
    TOP2.forEach(function (p, i) { m[p] = [190 + i * 10, 10, "top"]; });
    BOT1.forEach(function (p, i) { m[p] = [108 + i * 10, 190, "bot"]; });
    BOT2.forEach(function (p, i) { m[p] = [196 + i * 10, 190, "bot"]; });
    return m;
  }
  var PINS = unoPins();
  function drawUno(parent, x, y, s, highlight) {
    var g = el("g", { transform: "translate(" + x + "," + y + ") scale(" + (s || 1) + ")" }, parent);
    el("rect", { x: 0, y: 0, width: 270, height: 200, rx: 10, fill: "#00878F", stroke: "#006A71", "stroke-width": 1.5 }, g);
    [[16, 190], [66, 10], [244, 44], [258, 182]].forEach(function (h) { el("circle", { cx: h[0], cy: h[1], r: 5, fill: "#fff", stroke: "#D9B54A", "stroke-width": 1.5 }, g); });
    // USB-B and power jack
    el("rect", { x: -14, y: 26, width: 54, height: 48, rx: 2, fill: "#C5CCD6", stroke: "#8C99AB", "stroke-width": 1.5 }, g);
    el("rect", { x: -6, y: 36, width: 34, height: 28, rx: 2, fill: "#AEB6C2" }, g);
    el("rect", { x: -8, y: 138, width: 48, height: 42, rx: 3, fill: "#1B2A41" }, g);
    el("circle", { cx: 12, cy: 159, r: 10, fill: "#2E3B4E" }, g);
    el("circle", { cx: 12, cy: 159, r: 3, fill: "#C5CCD6" }, g);
    // reset button, small chips, crystal
    el("rect", { x: 14, y: 6, width: 18, height: 18, rx: 2, fill: "#D3DFEC" }, g);
    el("circle", { cx: 23, cy: 15, r: 6, fill: "#C62F2F" }, g);
    el("text", { x: 36, y: 18, "font-size": 6, fill: "#fff", "font-weight": 700 }, g, "RESET");
    el("rect", { x: 56, y: 70, width: 20, height: 20, rx: 2, fill: "#1B2A41" }, g);
    el("rect", { x: 92, y: 98, width: 26, height: 10, rx: 5, fill: "#D3DFEC" }, g);
    el("rect", { x: 46, y: 140, width: 26, height: 22, rx: 2, fill: "#1B2A41" }, g);
    // main chip (DIP)
    el("rect", { x: 138, y: 120, width: 112, height: 28, rx: 2, fill: "#1B2A41" }, g);
    el("circle", { cx: 146, cy: 134, r: 3, fill: "#3B4656" }, g);
    for (var k = 0; k < 14; k++) { el("rect", { x: 142 + k * 7.6, y: 116, width: 3, height: 4, fill: "#B8C2CF" }, g); el("rect", { x: 142 + k * 7.6, y: 148, width: 3, height: 4, fill: "#B8C2CF" }, g); }
    el("text", { x: 196, y: 137, "font-size": 7, fill: "#8C99AB", "text-anchor": "middle", "letter-spacing": 0.5 }, g, "ATMEGA328P");
    // ICSP
    el("rect", { x: 250, y: 82, width: 14, height: 22, rx: 1, fill: "#1B2A41" }, g);
    // LEDs
    el("rect", { x: 112, y: 52, width: 8, height: 5, rx: 1, fill: "#F2C230" }, g); el("text", { x: 124, y: 57, "font-size": 6, fill: "#fff", "font-weight": 700 }, g, "L");
    el("rect", { x: 112, y: 62, width: 8, height: 5, rx: 1, fill: "#F2A830" }, g); el("text", { x: 124, y: 67, "font-size": 6, fill: "#fff", "font-weight": 700 }, g, "TX");
    el("rect", { x: 112, y: 72, width: 8, height: 5, rx: 1, fill: "#F2A830" }, g); el("text", { x: 124, y: 77, "font-size": 6, fill: "#fff", "font-weight": 700 }, g, "RX");
    el("rect", { x: 232, y: 60, width: 8, height: 5, rx: 1, fill: "#5BE37D" }, g); el("text", { x: 244, y: 65, "font-size": 6, fill: "#fff", "font-weight": 700 }, g, "ON");
    el("text", { x: 196, y: 100, "font-size": 24, fill: "#fff", "text-anchor": "middle", "font-weight": 800 }, g, "UNO");
    el("text", { x: 172, y: 50, "font-size": 6.5, fill: "#E0F3F4", "text-anchor": "middle", "font-weight": 700 }, g, "DIGITAL (PWM ~)");
    // headers
    el("rect", { x: 80, y: 3, width: 102, height: 14, fill: "#1B2A41" }, g);
    el("rect", { x: 184, y: 3, width: 82, height: 14, fill: "#1B2A41" }, g);
    el("rect", { x: 102, y: 183, width: 82, height: 14, fill: "#1B2A41" }, g);
    el("rect", { x: 190, y: 183, width: 62, height: 14, fill: "#1B2A41" }, g);
    Object.keys(PINS).forEach(function (p) {
      var q = PINS[p], hi = highlight && highlight[p];
      el("rect", { x: q[0] - 3, y: q[1] - 3, width: 6, height: 6, fill: hi ? hi : "#D9B54A" }, g);
      var t = label(p);
      if (!t) return;
      if (q[2] === "top") el("text", { x: q[0] + 2.2, y: 22, "font-size": 6, fill: hi ? "#FFE45C" : "#fff", "font-weight": 700, transform: "rotate(90 " + (q[0] + 2.2) + " 22)" }, g, t);
      else el("text", { x: q[0] + 2.2, y: 178, "font-size": 6, fill: hi ? "#FFE45C" : "#fff", "font-weight": 700, transform: "rotate(-90 " + (q[0] + 2.2) + " 178)" }, g, t);
    });
    return g;
  }

  /* ---------------- breadboard ---------------- */
  var ROWS = "abcdefghij";
  function bbGeom(cols) {
    return {
      cols: cols, w: 52 + (cols - 1) * 14, h: 256,
      x: function (c) { return 26 + (c - 1) * 14; },
      rowY: function (r) { var i = ROWS.indexOf(r); return i < 5 ? 56 + i * 14 : 142 + (i - 5) * 14; },
      rail: { "T-": 16, "T+": 30, "B+": 224, "B-": 238 }
    };
  }
  function hole(G, name) {
    var m = /^(T-|T\+|B\+|B-)(\d+)$/.exec(name);
    if (m) return [G.x(+m[2]), G.rail[m[1]]];
    var h = /^(\d+)([a-j])$/.exec(name);
    if (!h) throw new Error("Unknown hole " + name);
    return [G.x(+h[1]), G.rowY(h[2])];
  }
  function drawBB(parent, x, y, cols) {
    var G = bbGeom(cols || 30), g = el("g", { transform: "translate(" + x + "," + y + ")" }, parent);
    el("rect", { x: 0, y: 0, width: G.w, height: G.h, rx: 8, fill: "#F4F1EA", stroke: "#C9C2B3", "stroke-width": 1.5 }, g);
    el("rect", { x: 0, y: 120, width: G.w, height: 14, fill: "#E3DDD0" }, g);
    el("line", { x1: 14, y1: 7, x2: G.w - 14, y2: 7, stroke: "#2563C9", "stroke-width": 2 }, g);
    el("line", { x1: 14, y1: 39, x2: G.w - 14, y2: 39, stroke: "#C62F2F", "stroke-width": 2 }, g);
    el("line", { x1: 14, y1: 215, x2: G.w - 14, y2: 215, stroke: "#C62F2F", "stroke-width": 2 }, g);
    el("line", { x1: 14, y1: 247, x2: G.w - 14, y2: 247, stroke: "#2563C9", "stroke-width": 2 }, g);
    [["−", 16, "#2563C9"], ["+", 30, "#C62F2F"], ["+", 224, "#C62F2F"], ["−", 238, "#2563C9"]].forEach(function (r) {
      el("text", { x: 8, y: r[1] + 4, "font-size": 11, "font-weight": 700, fill: r[2], "text-anchor": "middle" }, g, r[0]);
      el("text", { x: G.w - 8, y: r[1] + 4, "font-size": 11, "font-weight": 700, fill: r[2], "text-anchor": "middle" }, g, r[0]);
    });
    var holes = el("g", { fill: "#3B4656" }, g);
    for (var c = 1; c <= G.cols; c++) {
      var hx = G.x(c);
      for (var r = 0; r < 10; r++) el("rect", { x: hx - 2.5, y: G.rowY(ROWS[r]) - 2.5, width: 5, height: 5, rx: 1 }, holes);
      if (c % 6 !== 0) ["T-", "T+", "B+", "B-"].forEach(function (k) { el("rect", { x: hx - 2.5, y: G.rail[k] - 2.5, width: 5, height: 5, rx: 1 }, holes); });
      if (c === 1 || c % 5 === 0) {
        el("text", { x: hx, y: 48, "font-size": 7, fill: "#8A8270", "text-anchor": "middle" }, g, String(c));
        el("text", { x: hx, y: 210, "font-size": 7, fill: "#8A8270", "text-anchor": "middle" }, g, String(c));
      }
    }
    for (var i = 0; i < 10; i++) {
      el("text", { x: 14, y: G.rowY(ROWS[i]) + 2.5, "font-size": 7, fill: "#8A8270", "text-anchor": "middle" }, g, ROWS[i]);
      el("text", { x: G.w - 14, y: G.rowY(ROWS[i]) + 2.5, "font-size": 7, fill: "#8A8270", "text-anchor": "middle" }, g, ROWS[i]);
    }
    return G;
  }

  var BAND = ["#1B1B1B", "#7A4B1C", "#C62F2F", "#E8792B", "#F2C230", "#2EA44F", "#2563C9", "#7A4BC2", "#8C99AB", "#FFFFFF"];
  function bands(ohm) {
    var e = 0, v = ohm;
    while (v >= 100) { v = v / 10; e++; }
    v = Math.round(v);
    return [BAND[Math.floor(v / 10)], BAND[v % 10], BAND[e]];
  }

  function drawPart(g, G, ox, oy, p) {
    function H(n) { var q = hole(G, n); return [ox + q[0], oy + q[1]]; }
    if (p.type === "res") {
      var a = H(p.from), b = H(p.to), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, len = Math.min(30, Math.hypot(b[0] - a[0], b[1] - a[1]) - 10);
      var horiz = Math.abs(b[1] - a[1]) < 1;
      el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: "#8C99AB", "stroke-width": 2.5 }, g);
      var body = el("g", { transform: "translate(" + mx + "," + my + ")" + (horiz ? "" : " rotate(90)") }, g);
      el("rect", { x: -len / 2, y: -5.5, width: len, height: 11, rx: 4, fill: "#E8D3A8", stroke: "#8C6D3A" }, body);
      bands(p.ohm || 220).forEach(function (c, i) { el("rect", { x: -len / 2 + 5 + i * 5, y: -5.5, width: 3, height: 11, fill: c }, body); });
      el("rect", { x: len / 2 - 8, y: -5.5, width: 3, height: 11, fill: "#C9A227" }, body);
      [a, b].forEach(function (q) { el("circle", { cx: q[0], cy: q[1], r: 2.8, fill: "#8C99AB" }, g); });
      if (p.label) el("text", { x: mx, y: my - 9, "font-size": 8, "font-weight": 700, fill: "#5C4A2A", "text-anchor": "middle", "paint-order": "stroke", stroke: "#F4F1EA", "stroke-width": 3 }, g, p.label + (p.ohm ? " " + (p.ohm >= 1000 ? p.ohm / 1000 + "k" : p.ohm) + "Ω" : ""));
    } else if (p.type === "led") {
      var an = H(p.anode), ca = H(p.cathode), cx = (an[0] + ca[0]) / 2, up = p.up !== false ? -1 : 1, cy = an[1] + up * 16;
      el("path", { d: "M" + an[0] + " " + an[1] + " L" + (cx - 3) + " " + cy, stroke: "#8C99AB", "stroke-width": 2.5 }, g);
      el("path", { d: "M" + ca[0] + " " + ca[1] + " L" + (cx + 3) + " " + cy, stroke: "#8C99AB", "stroke-width": 2.5 }, g);
      el("circle", { cx: cx, cy: cy, r: 10, fill: p.color || "#E2412E", stroke: "#1B2A41", "stroke-width": 1.5, opacity: 0.95 }, g);
      el("path", { d: "M" + (cx + 7) + " " + (cy - 7) + " V" + (cy + 7), stroke: "#1B2A41", "stroke-width": 1.5 }, g); // flat side = cathode
      el("circle", { cx: cx - 3, cy: cy - 3, r: 3, fill: "#fff", opacity: 0.5 }, g);
      [an, ca].forEach(function (q) { el("circle", { cx: q[0], cy: q[1], r: 2.8, fill: "#8C99AB" }, g); });
      el("text", { x: an[0] - 4, y: an[1] + up * -6 + 3, "font-size": 9, "font-weight": 800, fill: "#C62F2F", "text-anchor": "end", "paint-order": "stroke", stroke: "#F4F1EA", "stroke-width": 3 }, g, "+");
      if (p.label) el("text", { x: cx, y: cy + up * 18 + 3, "font-size": 8, "font-weight": 700, fill: "#1B2A41", "text-anchor": "middle", "paint-order": "stroke", stroke: "#F4F1EA", "stroke-width": 3 }, g, p.label);
    } else if (p.type === "pot" || p.type === "tmp36") {
      /* three legs in one row, e.g. legs: ["3h", "4h", "5h"]; body drawn above the legs (towards the middle gap) */
      var L = p.legs.map(H), mx3 = (L[0][0] + L[2][0]) / 2, top3 = L[0][1] - 26;
      L.forEach(function (q) { el("line", { x1: q[0], y1: q[1], x2: q[0], y2: top3 + 16, stroke: "#8C99AB", "stroke-width": 2.5 }, g); });
      if (p.type === "pot") {
        el("rect", { x: mx3 - 17, y: top3 - 14, width: 34, height: 30, rx: 5, fill: "#2563C9", stroke: "#1B2A41", "stroke-width": 1.5 }, g);
        el("circle", { cx: mx3, cy: top3 + 1, r: 10, fill: "#E9EDF2", stroke: "#1B2A41", "stroke-width": 1.5 }, g);
        el("line", { x1: mx3, y1: top3 + 1, x2: mx3 + 6, y2: top3 - 7, stroke: "#1B2A41", "stroke-width": 2.5 }, g);
      } else {
        el("path", { d: "M" + (mx3 - 15) + " " + (top3 + 14) + " V" + (top3 - 2) + " a15 15 0 0 1 30 0 V" + (top3 + 14) + " Z", fill: "#1B2A41" }, g);
        el("text", { x: mx3, y: top3 + 10, "font-size": 6, fill: "#B8C2CF", "text-anchor": "middle", "font-weight": 700 }, g, "TMP36");
      }
      L.forEach(function (q) { el("circle", { cx: q[0], cy: q[1], r: 2.8, fill: "#8C99AB" }, g); });
      if (p.label) el("text", { x: mx3 + 22, y: top3 - 6, "font-size": 8, "font-weight": 700, fill: "#1B2A41", "paint-order": "stroke", stroke: "#F4F1EA", "stroke-width": 3 }, g, p.label);
      if (p.pins) p.pins.forEach(function (t, i) { el("text", { x: L[i][0], y: L[i][1] + 12, "font-size": 6.5, "font-weight": 700, fill: "#5C4A2A", "text-anchor": "middle", "paint-order": "stroke", stroke: "#F4F1EA", "stroke-width": 3 }, g, t); });
    } else if (p.type === "ldr") {
      var la = H(p.from), lb = H(p.to), lmx = (la[0] + lb[0]) / 2, lmy = (la[1] + lb[1]) / 2;
      el("line", { x1: la[0], y1: la[1], x2: lb[0], y2: lb[1], stroke: "#8C99AB", "stroke-width": 2.5 }, g);
      el("circle", { cx: lmx, cy: lmy, r: 10, fill: "#F2D3A0", stroke: "#8C6D3A", "stroke-width": 1.5 }, g);
      el("path", { d: "M" + (lmx - 6) + " " + (lmy - 5) + " h12 M" + (lmx - 6) + " " + (lmy - 1.5) + " h12 M" + (lmx - 6) + " " + (lmy + 2) + " h12 M" + (lmx - 6) + " " + (lmy + 5.5) + " h12", stroke: "#C0392B", "stroke-width": 1.4 }, g);
      [la, lb].forEach(function (q) { el("circle", { cx: q[0], cy: q[1], r: 2.8, fill: "#8C99AB" }, g); });
      if (p.label) el("text", { x: lmx, y: lmy - 13, "font-size": 8, "font-weight": 700, fill: "#5C4A2A", "text-anchor": "middle", "paint-order": "stroke", stroke: "#F4F1EA", "stroke-width": 3 }, g, p.label);
    } else if (p.type === "button") {
      var ca2 = +/^\d+/.exec(p.a)[0], cb = +/^\d+/.exec(p.b)[0];
      var tl = H(ca2 + "e"), br = H(cb + "f");
      el("rect", { x: tl[0] - 6, y: tl[1] - 6, width: br[0] - tl[0] + 12, height: br[1] - tl[1] + 12, rx: 4, fill: "#B8C2CF", stroke: "#1B2A41", "stroke-width": 1.5 }, g);
      el("circle", { cx: (tl[0] + br[0]) / 2, cy: (tl[1] + br[1]) / 2, r: Math.min(br[0] - tl[0], br[1] - tl[1]) / 2 - 1, fill: "#1B2A41" }, g);
      [ca2 + "e", cb + "e", ca2 + "f", cb + "f"].forEach(function (n) { var q = H(n); el("circle", { cx: q[0], cy: q[1], r: 2.8, fill: "#8C99AB" }, g); });
      if (p.label) el("text", { x: br[0] + 10, y: (tl[1] + br[1]) / 2 + 3, "font-size": 8, "font-weight": 700, fill: "#1B2A41", "paint-order": "stroke", stroke: "#F4F1EA", "stroke-width": 3 }, g, p.label);
    } else if (p.type === "buzzer") {
      var bp = H(p.plus), bm = H(p.minus), bx = (bp[0] + bm[0]) / 2, bup = p.up !== false ? -1 : 1, bcy = bp[1] + bup * 18;
      el("path", { d: "M" + bp[0] + " " + bp[1] + " L" + (bx - 4) + " " + bcy, stroke: "#8C99AB", "stroke-width": 2.5 }, g);
      el("path", { d: "M" + bm[0] + " " + bm[1] + " L" + (bx + 4) + " " + bcy, stroke: "#8C99AB", "stroke-width": 2.5 }, g);
      el("circle", { cx: bx, cy: bcy, r: 13, fill: "#1B2A41", stroke: "#000", "stroke-width": 1.5 }, g);
      el("circle", { cx: bx, cy: bcy, r: 3.5, fill: "#3B4656" }, g);
      el("text", { x: bx - 7, y: bcy - 3, "font-size": 8, "font-weight": 800, fill: "#fff", "text-anchor": "middle" }, g, "+");
      [bp, bm].forEach(function (q) { el("circle", { cx: q[0], cy: q[1], r: 2.8, fill: "#8C99AB" }, g); });
      el("text", { x: bp[0] - 4, y: bp[1] + bup * -6 + 3, "font-size": 9, "font-weight": 800, fill: "#C62F2F", "text-anchor": "end", "paint-order": "stroke", stroke: "#F4F1EA", "stroke-width": 3 }, g, "+");
      if (p.label) el("text", { x: bx + 17, y: bcy + 3, "font-size": 8, "font-weight": 700, fill: "#1B2A41", "paint-order": "stroke", stroke: "#F4F1EA", "stroke-width": 3 }, g, p.label);
    } else if (p.type === "servo") {
      /* 3-pin plug in one row (brown GND, red +5V, orange signal), ribbon cable to the servo body */
      var sc = p.col, sr = p.row || "c", h0 = H(sc + sr), h2 = H((sc + 2) + sr), sb = [ox + p.at[0], oy + p.at[1]];
      var SC = ["#7A4B1C", "#C62F2F", "#E8792B"];
      var down = sb[1] + 30 > h0[1];
      SC.forEach(function (c, i) {
        var y1 = h0[1] - 5 + i * 5, y2 = sb[1] + 30 + i * 5, xb = sb[0] - 10 - (down ? i : 2 - i) * 5;
        el("path", { d: "M" + h2[0] + " " + y1 + " H" + xb + " V" + y2 + " H" + sb[0], stroke: c, "stroke-width": 3, fill: "none" }, g);
      });
      el("rect", { x: h0[0] - 6, y: h0[1] - 9, width: h2[0] - h0[0] + 18, height: 18, rx: 2, fill: "#1B2A41" }, g);
      [0, 1, 2].forEach(function (i) { var q = H((sc + i) + sr); el("circle", { cx: q[0], cy: q[1], r: 2.8, fill: "#8C99AB" }, g); });
      el("rect", { x: sb[0], y: sb[1], width: 70, height: 84, rx: 4, fill: "#2563C9", stroke: "#1B2A41", "stroke-width": 1.5 }, g);
      el("rect", { x: sb[0] - 8, y: sb[1] + 14, width: 86, height: 8, rx: 2, fill: "#2563C9", stroke: "#1B2A41", "stroke-width": 1.5 }, g);
      el("circle", { cx: sb[0] + 35, cy: sb[1] + 52, r: 11, fill: "#F4F1EA", stroke: "#1B2A41", "stroke-width": 1.5 }, g);
      el("path", { d: "M" + (sb[0] + 31) + " " + (sb[1] + 52) + " L" + (sb[0] + 33) + " " + (sb[1] + 20) + " a2 2 0 0 1 4 0 L" + (sb[0] + 39) + " " + (sb[1] + 52) + " Z", fill: "#F4F1EA", stroke: "#1B2A41", "stroke-width": 1.5 }, g);
      el("circle", { cx: sb[0] + 35, cy: sb[1] + 52, r: 3.5, fill: "#8C99AB" }, g);
      el("text", { x: sb[0] + 35, y: sb[1] + 78, "font-size": 8, "font-weight": 700, fill: "#fff", "text-anchor": "middle" }, g, p.label || "SERVO");
      ["GND", "5V", "SIG"].forEach(function (t, i) { var q = H((sc + i) + sr); el("text", { x: q[0], y: q[1] + 18, "font-size": 6.5, "font-weight": 700, fill: "#5C4A2A", "text-anchor": "middle", "paint-order": "stroke", stroke: "#F4F1EA", "stroke-width": 3 }, g, t); });
    } else if (p.type === "l293d") {
      /* motor driver chip across the gap, notch on the RIGHT: pin 1 top right; pins 1…8 along row e (right to left), 9…16 along row f (left to right) */
      var c0 = p.col, e0 = H(c0 + "e"), f7 = H((c0 + 7) + "f");
      el("rect", { x: e0[0] - 7, y: e0[1] - 4, width: f7[0] - e0[0] + 14, height: f7[1] - e0[1] + 8, rx: 2, fill: "#1B2A41" }, g);
      el("path", { d: "M" + (f7[0] + 7) + " " + ((e0[1] + f7[1]) / 2 - 6) + " a6 6 0 0 0 0 12", fill: "#3B4656" }, g);
      el("circle", { cx: f7[0] - 1, cy: e0[1] + 6, r: 2, fill: "#8C99AB" }, g);
      el("text", { x: (e0[0] + f7[0]) / 2, y: (e0[1] + f7[1]) / 2 + 3.5, "font-size": 9, "font-weight": 700, fill: "#B8C2CF", "text-anchor": "middle", "letter-spacing": 1 }, g, p.label || "L293D");
      for (var k2 = 0; k2 < 8; k2++) {
        var qe = H((c0 + k2) + "e"), qf = H((c0 + k2) + "f");
        el("rect", { x: qe[0] - 2.5, y: qe[1] - 7, width: 5, height: 5, fill: "#B8C2CF" }, g);
        el("rect", { x: qf[0] - 2.5, y: qf[1] + 2, width: 5, height: 5, fill: "#B8C2CF" }, g);
        el("text", { x: qe[0], y: qe[1] + 6, "font-size": 5.5, fill: "#B8C2CF", "text-anchor": "middle" }, g, String(8 - k2));
        el("text", { x: qf[0], y: qf[1] - 1, "font-size": 5.5, fill: "#B8C2CF", "text-anchor": "middle" }, g, String(9 + k2));
      }
    } else if (p.type === "seg7") {
      /* common-cathode 7-segment display across the gap; pins: top row e (left to right) g f COM a b, bottom row f: e d COM c dp */
      var s0 = p.col, tlh = H(s0 + "d"), brh = H((s0 + 4) + "g");
      el("rect", { x: tlh[0] - 9, y: tlh[1] - 8, width: brh[0] - tlh[0] + 18, height: brh[1] - tlh[1] + 16, rx: 3, fill: "#2A2F38", stroke: "#000", "stroke-width": 1.2 }, g);
      var cx7 = (tlh[0] + brh[0]) / 2, cy7 = (tlh[1] + brh[1]) / 2, sw = 18, sh = 18;
      var SEG = { a: [[-sw / 2 + 3, -sh], [sw / 2 - 3, -sh]], b: [[sw / 2, -sh + 3], [sw / 2, -3]], c: [[sw / 2, 3], [sw / 2, sh - 3]], d: [[-sw / 2 + 3, sh], [sw / 2 - 3, sh]],
                  e: [[-sw / 2, 3], [-sw / 2, sh - 3]], f: [[-sw / 2, -sh + 3], [-sw / 2, -3]], g: [[-sw / 2 + 3, 0], [sw / 2 - 3, 0]] };
      var lit = p.on || "";
      Object.keys(SEG).forEach(function (k) { var q = SEG[k]; el("line", { x1: cx7 + q[0][0], y1: cy7 + q[0][1], x2: cx7 + q[1][0], y2: cy7 + q[1][1], stroke: lit.indexOf(k) >= 0 ? "#FF4A3D" : "#4A3436", "stroke-width": 4.5, "stroke-linecap": "round" }, g); });
      el("circle", { cx: cx7 + sw / 2 + 6, cy: cy7 + sh, r: 2.5, fill: "#4A3436" }, g);
      ["g", "f", "−", "a", "b"].forEach(function (t, i) { var q = H((s0 + i) + "d"); el("text", { x: q[0], y: q[1] - 1, "font-size": 7, "font-weight": 700, fill: "#B8C2CF", "text-anchor": "middle" }, g, t); });
      ["e", "d", "−", "c", "dp"].forEach(function (t, i) { var q = H((s0 + i) + "g"); el("text", { x: q[0], y: q[1] + 6, "font-size": 7, "font-weight": 700, fill: "#B8C2CF", "text-anchor": "middle" }, g, t); });
      if (p.label) el("text", { x: brh[0] + 14, y: cy7 + 3, "font-size": 8, "font-weight": 700, fill: "#1B2A41", "paint-order": "stroke", stroke: "#F4F1EA", "stroke-width": 3 }, g, p.label);
    } else if (p.type === "module") {
      /* a row of pins in the breadboard (a plug) and a cable to the module body */
      var mc = p.col, mr = p.row || "c", np = p.pins.length, m0 = H(mc + mr), mN = H((mc + np - 1) + mr), mb2 = [ox + p.at[0], oy + p.at[1]];
      var MCOL = p.colors || ["#1B2A41", "#C62F2F", "#2563C9", "#1E8C5A", "#D9621E", "#7A4BC2", "#D4A400", "#8C99AB"];
      var ent = mb2[1] + (p.cableY != null ? p.cableY : 20), mdown = ent > m0[1];
      p.pins.forEach(function (nm, i) {
        var y1 = m0[1] - (np - 1) * 2 + i * 4, y2 = ent + i * 4, xb = mb2[0] - 10 - (mdown ? i : np - 1 - i) * 4;
        el("path", { d: "M" + mN[0] + " " + y1 + " H" + xb + " V" + y2 + " H" + mb2[0], stroke: MCOL[i % MCOL.length], "stroke-width": 2.5, fill: "none" }, g);
      });
      el("rect", { x: m0[0] - 6, y: m0[1] - 9, width: mN[0] - m0[0] + 18, height: 18, rx: 2, fill: "#1B2A41" }, g);
      p.pins.forEach(function (nm, i) {
        var q = H((mc + i) + mr);
        el("circle", { cx: q[0], cy: q[1], r: 2.8, fill: "#8C99AB" }, g);
        el("text", { x: q[0], y: q[1] + 18, "font-size": 6, "font-weight": 700, fill: "#5C4A2A", "text-anchor": "middle", "paint-order": "stroke", stroke: "#F4F1EA", "stroke-width": 3 }, g, nm);
      });
      var bx2 = mb2[0], by2 = mb2[1];
      if (p.kind === "lcd") {
        el("rect", { x: bx2, y: by2, width: 250, height: 100, rx: 5, fill: "#1E7A3C", stroke: "#0F4D24", "stroke-width": 1.5 }, g);
        el("rect", { x: bx2 + 14, y: by2 + 18, width: 222, height: 64, rx: 3, fill: "#1B2A41" }, g);
        el("rect", { x: bx2 + 22, y: by2 + 26, width: 206, height: 48, fill: p.lit === false ? "#3E5C2E" : "#8ED14F" }, g);
        var txt = p.text || ["", ""];
        for (var rr = 0; rr < 2; rr++) for (var cc = 0; cc < 16; cc++) {
          var chx = bx2 + 25 + cc * 12.6, chy = by2 + 29 + rr * 22;
          el("rect", { x: chx, y: chy, width: 11, height: 18, fill: "#000", opacity: 0.07 }, g);
          var ch = (txt[rr] || "")[cc];
          if (ch && ch !== " ") el("text", { x: chx + 5.5, y: chy + 14, "font-size": 14, "font-family": "Consolas, monospace", "font-weight": 700, fill: "#1E2A12", "text-anchor": "middle" }, g, ch);
        }
        el("text", { x: bx2 + 125, y: by2 + 13, "font-size": 8, "font-weight": 700, fill: "#CDEBD6", "text-anchor": "middle" }, g, p.label || "LCD 16×2 with I2C board");
      } else if (p.kind === "keypad") {
        el("rect", { x: bx2, y: by2, width: 110, height: 130, rx: 6, fill: "#1B2A41" }, g);
        "123A456B789C*0#D".split("").forEach(function (k, i) {
          var kx = bx2 + 8 + (i % 4) * 25, ky = by2 + 8 + Math.floor(i / 4) * 30;
          el("rect", { x: kx, y: ky, width: 21, height: 25, rx: 3, fill: /[A-D]/.test(k) ? "#F2C230" : "#E9EDF2" }, g);
          el("text", { x: kx + 10.5, y: ky + 17, "font-size": 11, "font-weight": 800, fill: "#1B2A41", "text-anchor": "middle" }, g, k);
        });
      } else if (p.kind === "ioexp" || p.kind === "rtc") {
        /* I2C modules: "ioexp" = 16-bit IO expander board (TCA9535 class), "rtc" = DS3231 clock board with a coin cell */
        var io = p.kind === "ioexp", bw = 150, bh = 84;
        el("rect", { x: bx2, y: by2, width: bw, height: bh, rx: 5, fill: io ? "#5B3A8C" : "#1E4F9A", stroke: io ? "#33205A" : "#0F2B57", "stroke-width": 1.5 }, g);
        el("rect", { x: bx2 + 12, y: by2 + 24, width: io ? 44 : 40, height: io ? 30 : 34, rx: 2, fill: "#1B1F27" }, g);
        el("text", { x: bx2 + 34, y: by2 + 43, "font-size": 7, "font-weight": 700, fill: "#C9CFD8", "text-anchor": "middle" }, g, io ? "TCA9535" : "DS3231");
        el("text", { x: bx2 + bw / 2, y: by2 + 14, "font-size": 8, "font-weight": 800, fill: "#fff", "text-anchor": "middle" }, g, p.label || (io ? "IO expander · 0x20" : "RTC clock · 0x68"));
        if (io) {
          ["P0", "P1"].forEach(function (nm, r) {
            el("text", { x: bx2 + 66, y: by2 + 38 + r * 24, "font-size": 7, "font-weight": 700, fill: "#E6DDF5" }, g, nm);
            for (var k = 0; k < 8; k++) el("rect", { x: bx2 + 80 + k * 8, y: by2 + 31 + r * 24, width: 5, height: 9, fill: "#D9B54A" }, g);
          });
          el("text", { x: bx2 + 34, y: by2 + 72, "font-size": 6.5, "font-weight": 700, fill: "#E6DDF5", "text-anchor": "middle" }, g, "A2 A1 A0 = GND");
        } else {
          el("circle", { cx: bx2 + 104, cy: by2 + 46, r: 26, fill: "#C9CFD8", stroke: "#8C99AB", "stroke-width": 2 }, g);
          el("text", { x: bx2 + 104, y: by2 + 49, "font-size": 8, "font-weight": 800, fill: "#4A5A72", "text-anchor": "middle" }, g, "CR2032");
          el("rect", { x: bx2 + 14, y: by2 + 64, width: 26, height: 12, rx: 1, fill: "#1B1F27" }, g);
          el("text", { x: bx2 + 27, y: by2 + 72.5, "font-size": 5.5, fill: "#C9CFD8", "text-anchor": "middle" }, g, "24C32");
        }
      } else if (p.kind === "joystick") {
        el("rect", { x: bx2, y: by2, width: 74, height: 74, rx: 5, fill: "#1E3F8A", stroke: "#0F1F45", "stroke-width": 1.5 }, g);
        el("circle", { cx: bx2 + 37, cy: by2 + 37, r: 27, fill: "#2A2F38" }, g);
        el("circle", { cx: bx2 + 37, cy: by2 + 37, r: 15, fill: "#1B1B1B", stroke: "#555", "stroke-width": 2 }, g);
        el("text", { x: bx2 + 37, y: by2 + 70, "font-size": 7, "font-weight": 700, fill: "#CFE0FF", "text-anchor": "middle" }, g, p.label || "JOYSTICK");
      }
    } else if (p.type === "motor") {
      var mb = [ox + p.at[0], oy + p.at[1]], MC = ["#C62F2F", "#1B2A41"];
      [p.a, p.b].forEach(function (hn, i) {
        var q = H(hn), sy = mb[1] + 20 + i * 14;
        el("path", { d: "M" + mb[0] + " " + sy + " H" + (mb[0] - 14 - i * 8) + " V" + q[1] + " H" + q[0], stroke: MC[i], "stroke-width": 2.5, fill: "none" }, g);
        el("circle", { cx: q[0], cy: q[1], r: 2.8, fill: "#8C99AB" }, g);
      });
      el("rect", { x: mb[0], y: mb[1], width: 56, height: 54, rx: 10, fill: "#C5CCD6", stroke: "#1B2A41", "stroke-width": 1.5 }, g);
      el("rect", { x: mb[0] + 56, y: mb[1] + 21, width: 14, height: 12, fill: "#AEB6C2", stroke: "#1B2A41", "stroke-width": 1.2 }, g);
      el("rect", { x: mb[0] + 70, y: mb[1] + 25, width: 10, height: 4, fill: "#8C99AB" }, g);
      el("text", { x: mb[0] + 28, y: mb[1] + 31, "font-size": 11, "font-weight": 800, fill: "#1B2A41", "text-anchor": "middle" }, g, "M");
      if (p.label) el("text", { x: mb[0] + 28, y: mb[1] + 68, "font-size": 8, "font-weight": 700, fill: "#1B2A41", "text-anchor": "middle" }, g, p.label);
    }
  }

  function wiring(svg, spec) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var vb = (svg.getAttribute("viewBox") || "0 0 800 360").split(/\s+/).map(Number);
    el("rect", { x: vb[0], y: vb[1], width: vb[2], height: vb[3], fill: "#fff" }, svg);
    var u = spec.uno, b = spec.bb;
    drawUno(svg, u.x, u.y, 1, spec.highlight);
    var G = drawBB(svg, b.x, b.y, b.cols || 30);
    var partsG = el("g", {}, svg), wiresG = el("g", { fill: "none", "stroke-linejoin": "round", "stroke-linecap": "round" }, svg), dots = el("g", {}, svg), badges = el("g", {}, svg);
    function P(name) {
      if (PINS[name]) return { x: u.x + PINS[name][0], y: u.y + PINS[name][1], pin: PINS[name][2] };
      var q = hole(G, name); return { x: b.x + q[0], y: b.y + q[1], pin: null };
    }
    var top = Math.min(u.y, b.y);
    (spec.wires || []).forEach(function (w) {
      var A = P(w.from), B = P(w.to), d;
      if (A.pin === "top" && w.via) {
        var vly = top - 10 - (w.lane || 0) * 9, vx = b.x + G.x(w.via);
        d = "M" + A.x + " " + A.y + " V" + vly + " H" + vx + " V" + B.y + " H" + B.x;
      } else if (A.pin === "top") {
        var ly = top - 10 - (w.lane || 0) * 9;
        d = "M" + A.x + " " + A.y + " V" + ly + " H" + B.x + " V" + B.y;
      } else if (A.pin === "bot") {
        var by = Math.max(u.y + 200, b.y + G.h) + 10 + (w.lane || 0) * 9;
        d = "M" + A.x + " " + A.y + " V" + by + " H" + B.x + " V" + B.y;
      } else if (Math.abs(A.x - B.x) < 1) {
        d = "M" + A.x + " " + A.y + " V" + B.y;
      } else {
        d = "M" + A.x + " " + A.y + " V" + (A.y + (B.y - A.y) / 2) + " H" + B.x + " V" + B.y;
      }
      el("path", { d: d, stroke: "#00000033", "stroke-width": 6.5, transform: "translate(1,1.5)" }, wiresG);
      el("path", { d: d, stroke: w.color || "#1B2A41", "stroke-width": 4.5 }, wiresG);
      [A, B].forEach(function (q) { el("circle", { cx: q.x, cy: q.y, r: 3.2, fill: w.color || "#1B2A41", stroke: "#fff", "stroke-width": 1 }, dots); });
      if (w.n) {
        var bx, byy;
        if (A.pin === "top") { bx = (A.x + B.x) / 2; byy = top - 10 - (w.lane || 0) * 9; }
        else if (A.pin === "bot") { bx = (A.x + B.x) / 2; byy = Math.max(u.y + 200, b.y + G.h) + 10 + (w.lane || 0) * 9; }
        else { bx = B.x + 12; byy = (A.y + B.y) / 2; }
        if (w.badge) { bx = w.badge[0]; byy = w.badge[1]; }
        el("circle", { cx: bx, cy: byy, r: 8, fill: w.color || "#1B2A41", stroke: "#fff", "stroke-width": 1.5 }, badges);
        el("text", { x: bx, y: byy + 3.5, "font-size": 10, "font-weight": 800, fill: "#fff", "text-anchor": "middle" }, badges, String(w.n));
      }
    });
    (spec.parts || []).forEach(function (p) { drawPart(partsG, G, b.x, b.y, p); });
    svg.insertBefore(partsG, wiresG.nextSibling); // parts on top of wires, under the dots and badges
    svg.appendChild(dots); svg.appendChild(badges);
  }

  /* ---------------- pin map: the board bigger, used pins marked, with labels ---------------- */
  function pinmap(svg, spec) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var vb = (svg.getAttribute("viewBox") || "0 0 800 420").split(/\s+/).map(Number), W = vb[2], Hh = vb[3];
    el("rect", { x: 0, y: 0, width: W, height: Hh, fill: "#fff" }, svg);
    var s = spec.scale || 2, ux = (W - 270 * s) / 2, uy = spec.y != null ? spec.y : (Hh - 200 * s) / 2;
    var hi = {};
    spec.pins.forEach(function (p) { hi[p.pin] = p.color || "#D9621E"; });
    drawUno(svg, ux, uy, s, hi);
    var tops = spec.pins.filter(function (p) { return PINS[p.pin][2] === "top"; }).sort(function (a, b) { return PINS[a.pin][0] - PINS[b.pin][0]; });
    var bots = spec.pins.filter(function (p) { return PINS[p.pin][2] === "bot"; }).sort(function (a, b) { return PINS[a.pin][0] - PINS[b.pin][0]; });
    function place(list, isTop) {
      var n = list.length, boxW = Math.min(200, (W - 20) / Math.max(n, 1) - 10);
      var items = list.map(function (p, i) {
        return { p: p, px: ux + PINS[p.pin][0] * s, py: uy + PINS[p.pin][1] * s, bx: 10 + (W - 20) * (i + 0.5) / n };
      });
      /* give each line its own height so lines never run on top of each other:
         lines going right: the left-most is furthest from the board; lines going left: the right-most is */
      var right = items.filter(function (q) { return q.bx >= q.px; }).sort(function (a, b) { return a.px - b.px; });
      var left = items.filter(function (q) { return q.bx < q.px; }).sort(function (a, b) { return b.px - a.px; });
      right.forEach(function (q, k) { q.lv = k; }); left.forEach(function (q, k) { q.lv = k; });
      items.forEach(function (q) {
        var p = q.p, c = p.color || "#D9621E", byy = isTop ? 14 : Hh - 54;
        var hy = isTop ? byy + 48 + q.lv * 7 : byy - 8 - q.lv * 7;
        el("path", { d: "M" + q.px + " " + q.py + " V" + hy + " H" + q.bx + " V" + (isTop ? byy + 40 : byy), stroke: c, "stroke-width": 2.5, fill: "none" }, svg);
        el("circle", { cx: q.px, cy: q.py, r: 6, fill: "none", stroke: c, "stroke-width": 2.5 }, svg);
        el("rect", { x: q.bx - boxW / 2, y: byy, width: boxW, height: 40, rx: 8, fill: "#fff", stroke: c, "stroke-width": 2 }, svg);
        el("text", { x: q.bx, y: byy + 16, "font-size": 12, "font-weight": 800, fill: c, "text-anchor": "middle" }, svg, label(p.pin) === "GND" ? "GND" : "pin " + label(p.pin));
        el("text", { x: q.bx, y: byy + 31, "font-size": 10.5, fill: "#1B2A41", "text-anchor": "middle" }, svg, p.text);
      });
    }
    place(tops, true); place(bots, false);
  }

  window.Circuit = { wiring: wiring, pinmap: pinmap, drawUno: drawUno, pins: PINS };
})();
