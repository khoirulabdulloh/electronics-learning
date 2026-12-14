/* Lab instruments on the page: oscilloscope, multimeter, bench power supply, and auto-checked answer tasks.
   Used by the Instruments course (instruments/). Load after common.js (and i18n.js in <head>).

   Instr.scope(el, opts)  -> api        opts = {
       channels: [{ sig: {shape:"sine"|"square"|"triangle"|"pulse"|"ramp"|"arb"|"dc", freq, vpp, offset, duty, rise, phase (degrees), noise, ripple: {vpp, freq}}, probe: 10, name }],
       start: { ch: [{ vdiv, coupling, probe, pos, on }], tdiv, hpos, trig: { src, edge, level, mode } },
       show: ["vert","horiz","trig","meas","cur","run","save","label"]   (controls to show; default all but save/label) }
     api.state()  -> settings + computed: triggered, clipped[], heightDiv[], periods[], meas[c].{freq,period,vpp,vmax,vmin,vavg,duty,rise},
                     cur.{dt, dv}, saved (last saved picture: {name, state})
     api.setSignal(i, sig), api.onChange(fn)
   Instr.dmm(el, opts)    -> api        el contains an <svg> circuit with test points <g class="tp" data-tp="ID"><circle cx cy r/></g>
       opts.circuit = { v: {tp: volts}, vac: {tp: Vrms}, r: [[tpA, tpB, ohms]], same: [[tpA, tpB]], d: [[anodeTp, cathodeTp, vf]],
                        links: { J1: { a, b, i, vOpen: {tp: volts} } }, power: true, canPower: true }
     api.state() -> { mode, socket, red, black, power, links, fuse, reading: {value, unit, text, ol} }
   Instr.psu(el, opts)    -> api        opts = { loads: [{ id, label, kind: "led"|"r"|"short"|"none", r, vf, imax, pmax }], vset, ilim }
   Instr.gen(el, opts)    -> api        function / arbitrary generator. opts = { start: {shape, freq, vpp, offset, duty, points, load: "hiz"|"50", out},
       loads: [{ id, label, r }] (what the output is connected to; r in ohms), scope: scope api, ch: scope channel, shapes: [...] }
     api.state() -> settings + { conn, r, actual: {vpp, offset, min, max}, sig, errors }   (output impedance 50 ohm)
   Instr.task(el, def)    -> api        def = { id, title, html, example, exampleTitle, exampleNote, setup(slot) -> inst,
                                                inputs: [{ id, label, unit, options }], checks: [{ label, test(ctx) }], hints }
     ctx = { inst, val(id), q(id) -> {v, unit} | null (a value with SI prefix, e.g. "4,7 mA") }
   Instr.parseQ(text), Instr.eng(value, unit), Instr.near(a, b, relTol) are helpers. */
(function () {
  "use strict";
  var tr = window.EL_TR || function (s, v) { return v ? s.replace(/\{(\w+)\}/g, function (m, k) { return v[k] !== undefined ? v[k] : m; }) : s; };
  function L(x) { return window.I18N ? window.I18N.t(x) : (x && typeof x === "object" && x.en !== undefined ? x.en : x); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- numbers with SI prefixes ---------- */
  var PRE = [[1e9, "G"], [1e6, "M"], [1e3, "k"], [1, ""], [1e-3, "m"], [1e-6, "µ"], [1e-9, "n"], [1e-12, "p"]];
  function eng(v, unit, sig) {
    if (v === null || v === undefined || !isFinite(v)) return "?";
    sig = sig || 4;
    var a = Math.abs(v);
    if (a === 0) return "0 " + unit;
    for (var i = 0; i < PRE.length; i++) {
      if (a >= PRE[i][0] * 0.9995 || i === PRE.length - 1) {
        var x = v / PRE[i][0], d = Math.max(0, sig - 1 - Math.floor(Math.log10(Math.abs(x) + 1e-12)));
        return x.toFixed(Math.min(d, 3)) + " " + PRE[i][1] + unit;
      }
    }
  }
  function parseQ(s) {
    if (s === null || s === undefined) return null;
    s = String(s).trim().replace(/\s+/g, " ").replace(/ohms?/i, "Ω").replace(/^(.*\d)\s*u/, "$1µ");
    var m = /^([-+]?\d+(?:[.,]\d+)?(?:e[-+]?\d+)?)\s*([pnµmkKMG]?)\s*(V|A|Ω|Hz|s|F|W|%)?$/.exec(s);
    if (!m) return null;
    var v = parseFloat(m[1].replace(",", ".")), p = m[2], unit = m[3] || "";
    var mul = { p: 1e-12, n: 1e-9, "µ": 1e-6, m: 1e-3, k: 1e3, K: 1e3, M: 1e6, G: 1e9 }[p] || 1;
    return { v: v * mul, unit: unit, prefix: p, num: v };
  }
  function near(a, b, rel) { if (a === null || b === null || !isFinite(a) || !isFinite(b)) return false; return Math.abs(a - b) <= Math.abs(b) * (rel || 0.02) + 1e-15; }

  /* ---------- signals ---------- */
  function wave(s, t) {
    var A = (s.vpp || 0) / 2, off = s.offset || 0, v;
    if (!s.shape || s.shape === "dc") v = off;
    else {
      var x = ((t * s.freq + (s.phase || 0) / 360) % 1 + 1) % 1;
      if (s.shape === "sine") v = off + A * Math.sin(2 * Math.PI * x);
      else if (s.shape === "triangle") v = off + A * (x < 0.5 ? -1 + 4 * x : 3 - 4 * x);
      else if (s.shape === "ramp") v = off + A * (-1 + 2 * x);
      else if (s.shape === "arb") { var pts = s.points && s.points.length ? s.points : [0]; v = off + A * pts[Math.min(pts.length - 1, Math.floor(x * pts.length))]; }
      else {
        var d = s.duty !== undefined ? s.duty : 0.5, r = (s.rise || 0) / 0.8 * s.freq;
        var lo = s.shape === "pulse" ? off : off - A, hi = s.shape === "pulse" ? off + 2 * A : off + A;
        if (r > 0 && x < r) v = lo + (hi - lo) * x / r;
        else if (x < d) v = hi;
        else if (r > 0 && x < d + r) v = hi - (hi - lo) * (x - d) / r;
        else v = lo;
      }
    }
    if (s.ripple) v += s.ripple.vpp / 2 * Math.sin(2 * Math.PI * s.ripple.freq * t);
    if (s.noise) v += (Math.random() - 0.5) * 2 * s.noise;
    return v;
  }
  function sigPeriod(s) { var f = s.ripple ? s.ripple.freq : s.freq; return f ? 1 / f : 0.001; }
  function sigMean(s) { var T = sigPeriod(s), n = 2000, sum = 0, ns = s.noise; s.noise = 0; for (var k = 0; k < n; k++) sum += wave(s, k / n * T); s.noise = ns; return sum / n; }

  /* ---------- 1-2-5 steps ---------- */
  var VSTEPS = [0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10];
  var TSTEPS = [1e-7, 2e-7, 5e-7, 1e-6, 2e-6, 5e-6, 1e-5, 2e-5, 5e-5, 1e-4, 2e-4, 5e-4, 1e-3, 2e-3, 5e-3, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1];
  function stepIdx(list, v) { var b = 0; list.forEach(function (x, i) { if (Math.abs(Math.log(x / v)) < Math.abs(Math.log(list[b] / v))) b = i; }); return b; }
  function short(v, unit) { return eng(v, unit, 3).replace(".00 ", " ").replace(/\.0 /, " "); }

  function knob(label, cls) {
    return '<div class="knob ' + (cls || "") + '"><span class="k-lbl">' + label + '</span><span class="k-row"><button type="button" class="btn k-dn" aria-label="' + esc(label) + ' −">−</button><output class="k-val"></output><button type="button" class="btn k-up" aria-label="' + esc(label) + ' +">+</button></span></div>';
  }
  function seg(cls, items, label) {
    return '<span class="seg mini ' + cls + '" role="group" aria-label="' + esc(label || "") + '">' + items.map(function (it) {
      return '<button type="button" data-v="' + it[0] + '" aria-pressed="false">' + it[1] + "</button>";
    }).join("") + "</span>";
  }
  function setSeg(box, v) { box.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-v") === String(v) ? "true" : "false"); }); }
  function onSeg(box, fn) { box.addEventListener("click", function (e) { var b = e.target.closest("button[data-v]"); if (b) fn(b.getAttribute("data-v")); }); }

  /* =====================================================================
     Oscilloscope
     ===================================================================== */
  var W = 700, H = 560, NX = 10, NY = 8, PX = W / NX, PY = H / NY, NS = 700;
  var COL = ["#F5D90A", "#36C5F0"];
  var MEAS = [["freq", "Freq"], ["period", "Period"], ["vpp", "Vpp"], ["vmax", "Vmax"], ["vmin", "Vmin"], ["vavg", "Vavg"], ["duty", "Duty"], ["rise", "Rise"]];

  function scope(el, opts) {
    opts = opts || {};
    var chans = opts.channels || [{ sig: { shape: "sine", freq: 1000, vpp: 2 } }];
    var nch = chans.length;
    var show = opts.show || ["vert", "horiz", "trig", "meas", "cur", "run"];
    var has = function (k) { return show.indexOf(k) >= 0; };
    var s0 = opts.start || {};
    var st = {
      ch: chans.map(function (c, i) {
        var o = (s0.ch && s0.ch[i]) || {};
        return { on: o.on !== undefined ? o.on : true, vdiv: o.vdiv || 1, coupling: o.coupling || "DC", probe: o.probe || 1, pos: o.pos || 0, label: o.label || "" };
      }),
      tdiv: s0.tdiv || 1e-3, hpos: s0.hpos || 0,
      trig: { src: 0, edge: "rise", level: 0, mode: "auto" },
      run: true, meas: {}, cur: { mode: "off", src: 0, a: 300, b: 700 }
    };
    if (s0.trig) Object.keys(s0.trig).forEach(function (k) { st.trig[k] = s0.trig[k]; });
    (s0.meas || []).forEach(function (m) { st.meas[m] = true; });
    var listeners = [], rec = null, frozen = null, saved = null, status = "", tickTimer = null;

    el.classList.add("scope");
    var chCtl = chans.map(function (c, i) {
      return '<fieldset class="sc-grp ch' + (i + 1) + '"><legend><i class="dot" style="background:' + COL[i] + '"></i>CH' + (i + 1) +
        (nch > 1 ? ' <button type="button" class="btn sc-on" aria-pressed="true">' + tr("On") + "</button>" : "") + "</legend>" +
        knob("V/div", "k-vdiv") + knob(tr("Position"), "k-pos") +
        '<div class="sc-line"><span class="k-lbl">' + tr("Coupling") + "</span>" + seg("sc-cpl", [["DC", "DC"], ["AC", "AC"], ["GND", "GND"]], "Coupling") + "</div>" +
        '<div class="sc-line"><span class="k-lbl">' + tr("Probe") + "</span>" + seg("sc-prb", [["1", "×1"], ["10", "×10"]], "Probe") + "</div>" +
        (has("label") ? '<label class="sc-line"><span class="k-lbl">' + tr("Label") + '</span><input class="sc-lbl" maxlength="18" autocomplete="off"></label>' : "") +
        "</fieldset>";
    }).join("");
    el.innerHTML =
      '<div class="scope-screen ltr">' +
        '<div class="scope-top"></div>' +
        '<canvas width="' + W + '" height="' + H + '" aria-label="Oscilloscope screen"></canvas>' +
        '<div class="scope-meas"></div><div class="scope-cur"></div>' +
      "</div>" +
      '<div class="scope-ctl">' +
        (has("vert") ? chCtl : "") +
        (has("horiz") ? '<fieldset class="sc-grp"><legend>' + tr("Horizontal") + "</legend>" + knob("Time/div", "k-tdiv") + knob(tr("Position"), "k-hpos") + "</fieldset>" : "") +
        (has("trig") ? '<fieldset class="sc-grp"><legend>' + tr("Trigger") + "</legend>" +
          (nch > 1 ? '<div class="sc-line"><span class="k-lbl">' + tr("Source") + "</span>" + seg("sc-tsrc", chans.map(function (c, i) { return [i, "CH" + (i + 1)]; }), "Source") + "</div>" : "") +
          '<div class="sc-line"><span class="k-lbl">' + tr("Edge") + "</span>" + seg("sc-edge", [["rise", "↑ " + tr("Rising")], ["fall", "↓ " + tr("Falling")]], "Edge") + "</div>" +
          knob(tr("Level"), "k-tlev") +
          '<div class="sc-line"><span class="k-lbl">' + tr("Mode") + "</span>" + seg("sc-tmode", [["auto", "Auto"], ["normal", "Normal"]], "Mode") + "</div></fieldset>" : "") +
        (has("meas") ? '<fieldset class="sc-grp sc-wide"><legend>' + tr("Measure") + (nch > 1 ? " (CH1" + (nch > 1 ? ", CH2" : "") + ")" : "") + '</legend><div class="sc-chips">' +
          MEAS.map(function (m) { return '<button type="button" class="chip" data-m="' + m[0] + '" aria-pressed="false">' + m[1] + "</button>"; }).join("") + "</div></fieldset>" : "") +
        (has("cur") ? '<fieldset class="sc-grp sc-wide"><legend>' + tr("Cursors") + "</legend>" +
          '<div class="sc-line">' + seg("sc-cmode", [["off", tr("Off")], ["time", tr("Time")], ["volt", tr("Voltage")]], "Cursors") +
          (nch > 1 ? seg("sc-csrc", chans.map(function (c, i) { return [i, "CH" + (i + 1)]; }), "Cursor source") : "") + "</div>" +
          '<label class="sc-slider"><span>A</span><input type="range" min="0" max="1000" class="sc-ca"></label>' +
          '<label class="sc-slider"><span>B</span><input type="range" min="0" max="1000" class="sc-cb"></label></fieldset>' : "") +
        (has("run") || has("save") ? '<div class="sc-grp sc-wide sc-run">' +
          (has("run") ? '<button type="button" class="btn sc-rs"></button>' : "") +
          (has("save") ? '<label class="sc-line sc-fn"><span class="k-lbl">' + tr("File name") + '</span><input class="sc-file" value="capture.png" autocomplete="off" spellcheck="false"></label><button type="button" class="btn primary sc-save">' + tr("Save picture") + "</button>" : "") +
          "</div>" : "") +
      "</div>";
    var cv = el.querySelector("canvas"), g = cv.getContext("2d");
    var topEl = el.querySelector(".scope-top"), measEl = el.querySelector(".scope-meas"), curEl = el.querySelector(".scope-cur");

    function q(sel, i) { var all = el.querySelectorAll(sel); return i === undefined ? all[0] : all[i]; }
    function bindKnob(k, dn, up) { if (!k) return; k.querySelector(".k-dn").addEventListener("click", function () { dn(); changed(); }); k.querySelector(".k-up").addEventListener("click", function () { up(); changed(); }); }

    if (has("vert")) chans.forEach(function (c, i) {
      var fs = q(".sc-grp.ch" + (i + 1));
      bindKnob(fs.querySelector(".k-vdiv"), function () { var k = stepIdx(VSTEPS, st.ch[i].vdiv); st.ch[i].vdiv = VSTEPS[Math.max(0, k - 1)]; }, function () { var k = stepIdx(VSTEPS, st.ch[i].vdiv); st.ch[i].vdiv = VSTEPS[Math.min(VSTEPS.length - 1, k + 1)]; });
      bindKnob(fs.querySelector(".k-pos"), function () { st.ch[i].pos = Math.max(-4, Math.round((st.ch[i].pos - 0.2) * 10) / 10); }, function () { st.ch[i].pos = Math.min(4, Math.round((st.ch[i].pos + 0.2) * 10) / 10); });
      onSeg(fs.querySelector(".sc-cpl"), function (v) { st.ch[i].coupling = v; changed(); });
      onSeg(fs.querySelector(".sc-prb"), function (v) { st.ch[i].probe = +v; changed(); });
      var on = fs.querySelector(".sc-on");
      if (on) on.addEventListener("click", function () { st.ch[i].on = !st.ch[i].on; changed(); });
      var lb = fs.querySelector(".sc-lbl");
      if (lb) { lb.value = st.ch[i].label; lb.addEventListener("input", function () { st.ch[i].label = lb.value; changed(); }); }
    });
    if (has("horiz")) {
      bindKnob(q(".k-tdiv"), function () { var k = stepIdx(TSTEPS, st.tdiv); st.tdiv = TSTEPS[Math.max(0, k - 1)]; }, function () { var k = stepIdx(TSTEPS, st.tdiv); st.tdiv = TSTEPS[Math.min(TSTEPS.length - 1, k + 1)]; });
      bindKnob(q(".k-hpos"), function () { st.hpos = Math.max(-5, Math.round((st.hpos - 0.5) * 10) / 10); }, function () { st.hpos = Math.min(5, Math.round((st.hpos + 0.5) * 10) / 10); });
    }
    if (has("trig")) {
      if (q(".sc-tsrc")) onSeg(q(".sc-tsrc"), function (v) { st.trig.src = +v; changed(); });
      onSeg(q(".sc-edge"), function (v) { st.trig.edge = v; changed(); });
      onSeg(q(".sc-tmode"), function (v) { st.trig.mode = v; changed(); });
      var lstep = function () { return st.ch[st.trig.src].vdiv / 5; };
      bindKnob(q(".k-tlev"), function () { st.trig.level = Math.round((st.trig.level - lstep()) / lstep()) * lstep(); }, function () { st.trig.level = Math.round((st.trig.level + lstep()) / lstep()) * lstep(); });
    }
    if (has("meas")) el.querySelectorAll(".chip").forEach(function (b) { b.addEventListener("click", function () { var m = b.getAttribute("data-m"); st.meas[m] = !st.meas[m]; changed(); }); });
    if (has("cur")) {
      onSeg(q(".sc-cmode"), function (v) { st.cur.mode = v; changed(); });
      if (q(".sc-csrc")) onSeg(q(".sc-csrc"), function (v) { st.cur.src = +v; changed(); });
      q(".sc-ca").addEventListener("input", function (e) { st.cur.a = +e.target.value; changed(true); });
      q(".sc-cb").addEventListener("input", function (e) { st.cur.b = +e.target.value; changed(true); });
      /* drag a cursor line on the screen */
      var drag = null;
      cv.addEventListener("pointerdown", function (e) {
        if (st.cur.mode === "off") return;
        var r = cv.getBoundingClientRect(), f = st.cur.mode === "time" ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height;
        var fa = st.cur.a / 1000, fb = st.cur.b / 1000;
        drag = Math.abs(f - fa) <= Math.abs(f - fb) ? "a" : "b";
        cv.setPointerCapture(e.pointerId); move(e);
      });
      var move = function (e) {
        if (!drag) return;
        var r = cv.getBoundingClientRect(), f = st.cur.mode === "time" ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height;
        st.cur[drag] = Math.max(0, Math.min(1000, Math.round(f * 1000)));
        changed(true);
      };
      cv.addEventListener("pointermove", move);
      cv.addEventListener("pointerup", function () { drag = null; });
    }
    var rs = q(".sc-rs");
    if (rs) rs.addEventListener("click", function () { st.run = !st.run; if (!st.run) frozen = rec; changed(); });
    var sv = q(".sc-save");
    if (sv) sv.addEventListener("click", savePicture);

    /* ---- the signal on the screen ---- */
    function disp(i, t) {
      var c = st.ch[i], s = chans[i].sig, k = c.probe / (chans[i].probe || 1);
      if (c.coupling === "GND") return 0;
      var v = wave(s, t) * k;
      if (c.coupling === "AC") v -= chans[i].mean * k;
      return v;
    }
    function findTrig() {
      var i = st.trig.src, s = chans[i].sig, T = sigPeriod(s), n = 4000, L0 = st.trig.level, prev, ns = s.noise;
      if (!s.shape || s.shape === "dc") { if (!s.ripple) return null; }
      s.noise = 0;
      prev = disp(i, -T / n);
      for (var k = 0; k <= n; k++) {
        var t = k / n * T, v = disp(i, t);
        var hit = st.trig.edge === "rise" ? (prev < L0 && v >= L0) : (prev > L0 && v <= L0);
        if (hit) { s.noise = ns; return t - T / n * (v - L0) / (v - prev || 1); }
        prev = v;
      }
      s.noise = ns;
      return null;
    }
    function capture() {
      var tt = findTrig(), triggered = tt !== null;
      if (!triggered) {
        if (st.trig.mode === "normal") return { wait: true, data: rec && rec.data, t0: rec && rec.t0, triggered: false };
        tt = Math.random() * 7.3 * sigPeriod(chans[st.trig.src].sig);
      }
      var data = chans.map(function (c, i) {
        var a = new Float64Array(NS + 1);
        for (var k = 0; k <= NS; k++) a[k] = disp(i, tt + (k / NS * NX - NX / 2 - st.hpos) * st.tdiv);
        return a;
      });
      return { data: data, t0: tt, triggered: triggered };
    }
    function measure(i, data) {
      var a = data[i], c = st.ch[i], n = a.length, dt = NX * st.tdiv / NS;
      var mx = -Infinity, mn = Infinity, sum = 0, clipped = false;
      for (var k = 0; k < n; k++) {
        var v = a[k]; if (v > mx) mx = v; if (v < mn) mn = v; sum += v;
        var y = v / c.vdiv + c.pos; if (y > 4.02 || y < -4.02) clipped = true;
      }
      var vpp = mx - mn, mid = (mx + mn) / 2, ups = [], downs = [];
      var hyst = vpp * 0.1;
      if (vpp / c.vdiv >= 0.4) {
        var armedU = a[0] < mid - hyst, armedD = a[0] > mid + hyst;
        for (k = 1; k < n; k++) {
          if (a[k] < mid - hyst) armedU = true;
          if (a[k] > mid + hyst) armedD = true;
          if (armedU && a[k - 1] < mid && a[k] >= mid) { ups.push((k - 1 + (mid - a[k - 1]) / (a[k] - a[k - 1])) * dt); armedU = false; }
          if (armedD && a[k - 1] > mid && a[k] <= mid) { downs.push((k - 1 + (a[k - 1] - mid) / (a[k - 1] - a[k])) * dt); armedD = false; }
        }
      }
      var period = ups.length >= 2 ? (ups[ups.length - 1] - ups[0]) / (ups.length - 1) : null;
      var duty = null;
      if (period) {
        var hs = [];
        for (k = 0; k < ups.length - 1; k++) { var dn = downs.filter(function (d) { return d > ups[k] && d < ups[k + 1]; })[0]; if (dn !== undefined) hs.push((dn - ups[k]) / (ups[k + 1] - ups[k])); }
        if (hs.length) duty = hs.reduce(function (x, y) { return x + y; }, 0) / hs.length * 100;
      }
      var rise = null, riseFast = false;
      if (vpp / c.vdiv >= 0.4) {
        var lo = mn + 0.1 * vpp, hi = mn + 0.9 * vpp, tl = null;
        for (k = 1; k < n; k++) {
          if (tl === null && a[k - 1] < lo && a[k] >= lo) tl = (k - 1 + (lo - a[k - 1]) / (a[k] - a[k - 1])) * dt;
          if (tl !== null && a[k] < lo - 1e-12 && a[k - 1] >= lo) tl = null;
          if (tl !== null && a[k - 1] < hi && a[k] >= hi) { rise = (k - 1 + (hi - a[k - 1]) / (a[k] - a[k - 1])) * dt - tl; break; }
        }
        if (rise !== null && rise < 3 * dt) { riseFast = true; }
      }
      return {
        clipped: clipped, heightDiv: vpp / c.vdiv, periods: period ? NX * st.tdiv / period : (ups.length === 1 ? 1 : 0),
        freq: period ? 1 / period : null, period: period, duty: duty,
        vpp: clipped ? null : vpp, vmax: clipped ? null : mx, vmin: clipped ? null : mn, vavg: sum / n,
        rise: clipped || riseFast ? null : rise, riseFast: riseFast, dt: dt
      };
    }

    function changed(light) {
      chans.forEach(function (c) { if (c.mean === undefined) c.mean = sigMean(c.sig); });
      if (st.run) rec = capture(); else rec = frozen || rec;
      draw();
      listeners.forEach(function (f) { f(api.state()); });
      schedule();
    }
    function schedule() {
      var need = st.run && rec && !rec.triggered && !rec.wait && el.isConnected;
      if (need && !tickTimer) tickTimer = setInterval(function () {
        if (!el.isConnected || !st.run || (rec && rec.triggered)) { clearInterval(tickTimer); tickTimer = null; return; }
        if (el.getBoundingClientRect().height === 0) return;
        rec = capture(); draw();
      }, reduced ? 900 : 160);
    }

    function mtext(i, m, r) {
      var v = r[m], name = MEAS.filter(function (x) { return x[0] === m; })[0][1];
      var txt;
      if (m === "freq") txt = eng(v, "Hz");
      else if (m === "period") txt = eng(v, "s");
      else if (m === "duty") txt = v === null ? "?" : v.toFixed(1) + " %";
      else if (m === "rise") txt = r.riseFast ? "< " + eng(3 * r.dt, "s", 2) : eng(v, "s");
      else txt = eng(v, "V");
      return name + "(" + (i + 1) + ") " + txt;
    }
    function topText() {
      var parts = st.ch.map(function (c, i) {
        if (!c.on) return "";
        return "CH" + (i + 1) + (c.label ? " " + c.label : "") + "  " + short(c.vdiv, "V") + "/div " + c.coupling + " ×" + c.probe;
      }).filter(Boolean);
      parts.push("H " + short(st.tdiv, "s") + "/div");
      parts.push("T CH" + (st.trig.src + 1) + " " + (st.trig.edge === "rise" ? "↑" : "↓") + " " + eng(st.trig.level, "V", 3));
      return parts;
    }
    function draw() {
      var dpr = 1;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = "#0B1220"; g.fillRect(0, 0, W, H);
      g.strokeStyle = "rgba(160,180,200,0.22)"; g.lineWidth = 1;
      for (var x = 0; x <= NX; x++) { g.beginPath(); g.moveTo(x * PX + 0.5, 0); g.lineTo(x * PX + 0.5, H); g.stroke(); }
      for (var y = 0; y <= NY; y++) { g.beginPath(); g.moveTo(0, y * PY + 0.5); g.lineTo(W, y * PY + 0.5); g.stroke(); }
      g.strokeStyle = "rgba(160,180,200,0.45)";
      for (x = 0; x <= NX * 5; x++) { g.beginPath(); g.moveTo(x * PX / 5, H / 2 - 4); g.lineTo(x * PX / 5, H / 2 + 4); g.stroke(); }
      for (y = 0; y <= NY * 5; y++) { g.beginPath(); g.moveTo(W / 2 - 4, y * PY / 5); g.lineTo(W / 2 + 4, y * PY / 5); g.stroke(); }
      var data = rec && rec.data;
      st.ch.forEach(function (c, i) {
        if (!c.on) return;
        var yz = H / 2 - c.pos * PY;
        g.fillStyle = COL[i]; g.beginPath(); g.moveTo(0, yz - 8); g.lineTo(12, yz); g.lineTo(0, yz + 8); g.fill();
        g.font = "bold 11px Consolas, monospace"; g.fillStyle = "#0B1220"; g.fillText(String(i + 1), 1, yz + 4);
        if (!data) return;
        var a = data[i];
        g.strokeStyle = COL[i]; g.lineWidth = 2; g.beginPath();
        for (var k = 0; k <= NS; k++) {
          var yy = yz - a[k] / c.vdiv * PY; yy = Math.max(-2, Math.min(H + 2, yy));
          var xx = k / NS * W;
          if (k === 0) g.moveTo(xx, yy); else g.lineTo(xx, yy);
        }
        g.stroke();
      });
      /* trigger marks */
      var tx = W / 2 + st.hpos * PX, tc = st.ch[st.trig.src];
      g.fillStyle = "#FF9E3D";
      g.beginPath(); g.moveTo(tx - 7, 0); g.lineTo(tx + 7, 0); g.lineTo(tx, 10); g.fill();
      var ty = H / 2 - (st.trig.level / tc.vdiv + tc.pos) * PY;
      if (ty >= 0 && ty <= H) { g.beginPath(); g.moveTo(W, ty - 7); g.lineTo(W - 11, ty); g.lineTo(W, ty + 7); g.fill(); }
      /* cursors */
      if (st.cur.mode !== "off") {
        g.setLineDash([6, 5]); g.lineWidth = 1.5;
        ["a", "b"].forEach(function (k, j) {
          var f = st.cur[k] / 1000;
          g.strokeStyle = j ? "#FF7AC6" : "#9DFF8A";
          g.beginPath();
          if (st.cur.mode === "time") { g.moveTo(f * W, 0); g.lineTo(f * W, H); } else { g.moveTo(0, f * H); g.lineTo(W, f * H); }
          g.stroke();
          g.font = "bold 14px Consolas, monospace"; g.fillStyle = g.strokeStyle;
          if (st.cur.mode === "time") g.fillText(k.toUpperCase(), Math.min(W - 14, f * W + 4), 22); else g.fillText(k.toUpperCase(), 18, Math.max(16, f * H - 5));
        });
        g.setLineDash([]);
      }
      if (rec && rec.wait) { g.font = "bold 16px Consolas, monospace"; g.fillStyle = "#FF9E3D"; g.fillText("Waiting for trigger…", 16, 30); }
      if (!st.run) { g.font = "bold 16px Consolas, monospace"; g.fillStyle = "#FF5C5C"; g.fillText("STOP", W - 58, 24); }
      /* text around the screen */
      status = !st.run ? "Stop" : rec && rec.triggered ? "Trig'd" : rec && rec.wait ? "Wait" : "Auto";
      topEl.innerHTML = topText().map(function (t, i) { return '<span style="' + (i < nch && st.ch[i] ? "color:" + COL[i] : "") + '">' + esc(t) + "</span>"; }).join("") +
        '<span class="sc-status s-' + status.replace(/\W/g, "") + '">' + status + "</span>";
      var ms = [];
      if (data) st.ch.forEach(function (c, i) {
        if (!c.on) return;
        var r = measure(i, data);
        MEAS.forEach(function (m) { if (st.meas[m[0]]) ms.push('<span style="color:' + COL[i] + '">' + esc(mtext(i, m[0], r)) + "</span>"); });
      });
      measEl.innerHTML = ms.join("");
      measEl.hidden = !ms.length;
      var cu = curText();
      curEl.textContent = cu;
      curEl.hidden = !cu;
      /* controls show the state */
      if (has("vert")) st.ch.forEach(function (c, i) {
        var fs = q(".sc-grp.ch" + (i + 1));
        fs.querySelector(".k-vdiv .k-val").textContent = short(c.vdiv, "V");
        fs.querySelector(".k-pos .k-val").textContent = c.pos.toFixed(1) + " div";
        setSeg(fs.querySelector(".sc-cpl"), c.coupling); setSeg(fs.querySelector(".sc-prb"), c.probe);
        var on = fs.querySelector(".sc-on"); if (on) { on.setAttribute("aria-pressed", c.on ? "true" : "false"); on.textContent = c.on ? tr("On") : tr("Off"); }
      });
      if (has("horiz")) { q(".k-tdiv .k-val").textContent = short(st.tdiv, "s"); q(".k-hpos .k-val").textContent = st.hpos.toFixed(1) + " div"; }
      if (has("trig")) {
        if (q(".sc-tsrc")) setSeg(q(".sc-tsrc"), st.trig.src);
        setSeg(q(".sc-edge"), st.trig.edge); setSeg(q(".sc-tmode"), st.trig.mode);
        q(".k-tlev .k-val").textContent = eng(st.trig.level, "V", 3);
      }
      if (has("meas")) el.querySelectorAll(".chip").forEach(function (b) { b.setAttribute("aria-pressed", st.meas[b.getAttribute("data-m")] ? "true" : "false"); });
      if (has("cur")) {
        setSeg(q(".sc-cmode"), st.cur.mode); if (q(".sc-csrc")) setSeg(q(".sc-csrc"), st.cur.src);
        q(".sc-ca").value = st.cur.a; q(".sc-cb").value = st.cur.b;
        el.querySelectorAll(".sc-slider").forEach(function (s) { s.hidden = st.cur.mode === "off"; });
      }
      if (rs) { rs.textContent = st.run ? "■ Stop" : "▶ Run"; rs.classList.toggle("stop", st.run); rs.classList.toggle("go", !st.run); }
    }
    function curVals() {
      var c = st.ch[st.cur.src], fa = st.cur.a / 1000, fb = st.cur.b / 1000;
      if (st.cur.mode === "time") {
        var ta = (fa * NX - NX / 2 - st.hpos) * st.tdiv, tb = (fb * NX - NX / 2 - st.hpos) * st.tdiv;
        return { mode: "time", a: ta, b: tb, dt: Math.abs(tb - ta) };
      }
      if (st.cur.mode === "volt") {
        var va = ((0.5 - fa) * NY - c.pos) * c.vdiv, vb = ((0.5 - fb) * NY - c.pos) * c.vdiv;
        return { mode: "volt", a: va, b: vb, dv: Math.abs(va - vb) };
      }
      return { mode: "off" };
    }
    function curText() {
      var v = curVals();
      if (v.mode === "time") return "A " + eng(v.a, "s") + "   B " + eng(v.b, "s") + "   ΔT " + eng(v.dt, "s") + "   1/ΔT " + (v.dt > 0 ? eng(1 / v.dt, "Hz") : "?");
      if (v.mode === "volt") return "CH" + (st.cur.src + 1) + "  A " + eng(v.a, "V") + "   B " + eng(v.b, "V") + "   ΔV " + eng(v.dv, "V");
      return "";
    }
    function savePicture() {
      var top = 34, bottom = 64, c2 = document.createElement("canvas");
      c2.width = W; c2.height = H + top + bottom;
      var g2 = c2.getContext("2d");
      g2.fillStyle = "#0B1220"; g2.fillRect(0, 0, c2.width, c2.height);
      g2.drawImage(cv, 0, top);
      g2.font = "bold 14px Consolas, monospace";
      var x = 8;
      topText().concat([status]).forEach(function (t, i) { g2.fillStyle = i < nch ? COL[i] : "#E6EDF3"; g2.fillText(t, x, 22); x += g2.measureText(t).width + 18; });
      var y = H + top + 22; x = 8;
      measEl.querySelectorAll("span").forEach(function (s) { var t = s.textContent; if (x + g2.measureText(t).width > W - 8) { x = 8; y += 20; } g2.fillStyle = s.style.color || "#E6EDF3"; g2.fillText(t, x, y); x += g2.measureText(t).width + 18; });
      var cu = curText(); if (cu) { g2.fillStyle = "#9DFF8A"; g2.fillText(cu, 8, H + top + bottom - 8); }
      var name = (q(".sc-file") && q(".sc-file").value.trim()) || "capture.png";
      saved = { name: name, state: api.state(true) };
      try {
        var a = document.createElement("a"); a.download = name; a.href = c2.toDataURL("image/png");
        document.body.appendChild(a); a.click(); a.remove();
      } catch (e) { /* saving may be blocked: the check still sees it */ }
      listeners.forEach(function (f) { f(api.state()); });
    }

    var api = {
      el: el,
      state: function (noSaved) {
        var data = rec && rec.data, m = data ? st.ch.map(function (c, i) { return measure(i, data); }) : [];
        return {
          ch: st.ch.map(function (c) { return { on: c.on, vdiv: c.vdiv, coupling: c.coupling, probe: c.probe, pos: c.pos, label: c.label }; }),
          tdiv: st.tdiv, hpos: st.hpos, trig: { src: st.trig.src, edge: st.trig.edge, level: st.trig.level, mode: st.trig.mode },
          run: st.run, meas: Object.keys(st.meas).filter(function (k) { return st.meas[k]; }), cur: curVals(),
          triggered: !!(rec && rec.triggered), waiting: !!(rec && rec.wait), m: m,
          probeOk: chans.map(function (c, i) { return st.ch[i].probe === (c.probe || 1); }),
          saved: noSaved ? null : saved
        };
      },
      setSignal: function (i, sig, probe) { chans[i].sig = sig; chans[i].mean = undefined; if (probe) chans[i].probe = probe; changed(); },
      set: function (fn) { fn(st); changed(); },
      onChange: function (f) { listeners.push(f); },
      redraw: function () { changed(); }
    };
    changed();
    return api;
  }

  /* =====================================================================
     Multimeter
     ===================================================================== */
  var MODES = [
    { id: "off", lbl: "OFF", ang: -120 }, { id: "vac", lbl: "V~", ang: -72 }, { id: "vdc", lbl: "V⎓", ang: -24 },
    { id: "ohm", lbl: "Ω", ang: 24 }, { id: "diode", lbl: "▷|  •))", ang: 72 }, { id: "adc", lbl: "A⎓", ang: 120 }
  ];
  var SOCKETS = [{ id: "10A", x: 45 }, { id: "mA", x: 95 }, { id: "COM", x: 145 }, { id: "VΩ", x: 195 }];

  function meterSvg() {
    var s = '<svg class="dmm-svg" viewBox="0 0 240 390" role="img" aria-label="Multimeter">' +
      '<rect x="4" y="4" width="232" height="382" rx="22" fill="#E8A317"/><rect x="16" y="16" width="208" height="358" rx="14" fill="#2B3442"/>' +
      '<rect class="d-lcd" x="30" y="28" width="180" height="78" rx="6" fill="#B9C9A7" stroke="#11161D" stroke-width="2"/>' +
      '<text class="d-mode" x="38" y="44" font-size="11" font-family="Consolas, monospace" font-weight="700" fill="#11161D"></text>' +
      '<text class="d-beep" x="200" y="44" font-size="12" font-family="Consolas, monospace" font-weight="700" fill="#11161D" text-anchor="end"></text>' +
      '<text class="d-val" x="172" y="86" font-size="34" font-family="Consolas, monospace" font-weight="700" fill="#11161D" text-anchor="end"></text>' +
      '<text class="d-unit" x="204" y="86" font-size="14" font-family="Consolas, monospace" font-weight="700" fill="#11161D" text-anchor="end"></text>' +
      '<circle cx="120" cy="208" r="48" fill="#11161D" stroke="#9AA7B8" stroke-width="3"/><line class="d-ptr" x1="120" y1="208" x2="120" y2="166" stroke="#E6EDF3" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="120" cy="208" r="9" fill="#3B4656"/>';
    MODES.forEach(function (m) {
      var a = m.ang * Math.PI / 180, x = 120 + 76 * Math.sin(a), y = 208 - 76 * Math.cos(a) + 5;
      s += '<g class="d-pos" data-mode="' + m.id + '" tabindex="0" role="button" aria-label="' + m.lbl + '"><circle cx="' + x.toFixed(1) + '" cy="' + (y - 5).toFixed(1) + '" r="19" fill="transparent"/>' +
        '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" font-size="' + (m.id === "diode" ? 11 : 15) + '" font-weight="700" fill="#E6EDF3" text-anchor="middle" font-family="Consolas, monospace">' + esc(m.lbl) + "</text></g>";
    });
    SOCKETS.forEach(function (k) {
      s += '<g class="d-sock" data-sock="' + k.id + '" tabindex="0" role="button" aria-label="socket ' + k.id + '">' +
        '<text x="' + k.x + '" y="318" font-size="12" font-weight="700" fill="#E6EDF3" text-anchor="middle" font-family="Consolas, monospace">' + k.id + "</text>" +
        '<circle cx="' + k.x + '" cy="344" r="15" fill="#11161D" stroke="' + (k.id === "COM" ? "#9AA7B8" : "#E2412E") + '" stroke-width="4"/><circle class="plug" cx="' + k.x + '" cy="344" r="10" fill="transparent"/></g>';
    });
    s += '<text x="120" y="300" font-size="9" fill="#9AA7B8" text-anchor="middle" font-family="Consolas, monospace">mA 400 mA MAX · 10A 10 A MAX</text>';
    return s + "</svg>";
  }

  function dmm(el, opts) {
    var C = opts.circuit || {};
    var st = { mode: opts.mode || "off", socket: opts.socket || "VΩ", red: opts.red || null, black: opts.black || null, power: C.power !== false, links: {}, fuse: true, hand: "red", warn: "" };
    Object.keys(C.links || {}).forEach(function (k) { st.links[k] = C.links[k].closed !== false; });
    var listeners = [], beepT = 0;
    el.classList.add("dmm-lab");
    var circ = el.querySelector("svg");
    if (circ) circ.classList.add("dmm-circ");
    var side = document.createElement("div");
    side.className = "dmm-side";
    side.innerHTML = meterSvg() +
      '<div class="dmm-ctl">' +
        '<div class="sc-line"><span class="k-lbl">' + tr("Place") + "</span>" + seg("d-hand", [["red", '<i class="dot" style="background:#E2412E"></i>' + tr("Red probe")], ["black", '<i class="dot" style="background:#11161D"></i>' + tr("Black probe")]], "Probe") + "</div>" +
        '<p class="dmm-where"></p>' +
        (C.canPower ? '<button type="button" class="btn d-power"></button>' : "") +
        Object.keys(C.links || {}).map(function (k) { return '<button type="button" class="btn d-link" data-link="' + k + '"></button>'; }).join(" ") +
        '<button type="button" class="btn d-fuse" hidden>' + tr("Change the fuse") + "</button>" +
        '<p class="dmm-msg" aria-live="polite"></p>' +
      "</div>";
    el.appendChild(side);
    var svg = side.querySelector(".dmm-svg");
    function pickMode(m) { st.mode = m; changed(); }
    svg.querySelectorAll(".d-pos").forEach(function (g) {
      g.addEventListener("click", function () { pickMode(g.getAttribute("data-mode")); });
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pickMode(g.getAttribute("data-mode")); } });
    });
    svg.querySelectorAll(".d-sock").forEach(function (g) {
      var f = function () { var k = g.getAttribute("data-sock"); if (k !== "COM") { st.socket = k; changed(); } };
      g.addEventListener("click", f);
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } });
    });
    onSeg(side.querySelector(".d-hand"), function (v) { st.hand = v; changed(); });
    if (circ) circ.querySelectorAll(".tp").forEach(function (tp) {
      tp.setAttribute("tabindex", "0"); tp.setAttribute("role", "button");
      var c0 = tp.querySelector("circle");
      if (c0) { var hit = document.createElementNS("http://www.w3.org/2000/svg", "circle"); hit.setAttribute("class", "hit"); hit.setAttribute("cx", c0.getAttribute("cx")); hit.setAttribute("cy", c0.getAttribute("cy")); hit.setAttribute("r", "24"); tp.insertBefore(hit, c0); }
      if (!tp.getAttribute("aria-label")) tp.setAttribute("aria-label", tp.getAttribute("data-tp"));
      var f = function () {
        var id = tp.getAttribute("data-tp");
        if (st.hand === "red") { st.red = id; if (st.black === id) st.black = null; st.hand = st.black ? "red" : "black"; }
        else { st.black = id; if (st.red === id) st.red = null; st.hand = st.red ? "black" : "red"; }
        changed();
      };
      tp.addEventListener("click", f);
      tp.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } });
    });
    var pw = side.querySelector(".d-power");
    if (pw) pw.addEventListener("click", function () { st.power = !st.power; changed(); });
    side.querySelectorAll(".d-link").forEach(function (b) { b.addEventListener("click", function () { var k = b.getAttribute("data-link"); st.links[k] = !st.links[k]; changed(); }); });
    side.querySelector(".d-fuse").addEventListener("click", function () { st.fuse = true; st.warn = ""; changed(); });

    function volts(tp) {
      if (!st.power || tp === null) return 0;
      var v = (C.v || {})[tp] || 0;
      Object.keys(C.links || {}).forEach(function (k) { var Lk = C.links[k]; if (!st.links[k] && Lk.vOpen && Lk.vOpen[tp] !== undefined) v = Lk.vOpen[tp]; });
      return v;
    }
    function pairIs(list, a, b) {
      for (var i = 0; i < (list || []).length; i++) { var p = list[i]; if ((p[0] === a && p[1] === b) || (p[0] === b && p[1] === a)) return p; }
      return null;
    }
    function ohms(a, b) {
      if (a === b) return 0;
      if (pairIs(C.same, a, b)) return 0.2;
      var p = pairIs(C.r, a, b);
      if (p) return p[2];
      for (var k in (C.links || {})) { var Lk = C.links[k]; if (st.links[k] && ((Lk.a === a && Lk.b === b) || (Lk.a === b && Lk.b === a))) return 0.1; }
      return Infinity;
    }
    function read() {
      var r = st.red, b = st.black, m = st.mode, both = r !== null && b !== null;
      st.warn = st.warn && !st.fuse ? st.warn : "";
      if (m === "off") return { text: "", unit: "", value: null };
      if (m === "vdc" || m === "vac") {
        if (st.socket !== "VΩ") {
          var dvx = both ? Math.abs(volts(r) - volts(b)) : 0;
          if (dvx > 0.05 && st.socket === "mA" && st.fuse) { st.fuse = false; st.warn = "fuseV"; }
          else if (dvx > 0.05 && st.socket === "10A") st.warn = "spark";
          else if (!st.warn) st.warn = "sockV";
          return { text: m === "vdc" ? "0.000" : "0.000", unit: "V", value: 0 };
        }
        if (!both) return { text: "0.000", unit: "V", value: 0 };
        if (m === "vac") {
          var ac = st.power ? Math.abs(((C.vac || {})[r] || 0) - ((C.vac || {})[b] || 0)) : 0;
          return fmt(ac, "V");
        }
        return fmt(volts(r) - volts(b), "V");
      }
      if (m === "ohm" || m === "diode") {
        if (st.socket !== "VΩ") { st.warn = st.warn || "sockO"; return { text: "OL", unit: m === "ohm" ? "Ω" : "V", value: Infinity, ol: true }; }
        if (both && st.power && Math.abs(volts(r) - volts(b)) > 0.01) { st.warn = "powered"; return { text: (Math.abs(volts(r) - volts(b)) * 731 % 900).toFixed(1), unit: "Ω", value: NaN }; }
        if (!both) return { text: "OL", unit: m === "ohm" ? "Ω" : "V", value: Infinity, ol: true };
        var R = ohms(r, b);
        if (m === "ohm") return R === Infinity ? { text: "OL", unit: "Ω", value: Infinity, ol: true } : fmt(R, "Ω");
        var d = null;
        (C.d || []).forEach(function (x) { if (x[0] === r && x[1] === b) d = x; });
        if (R < 50) { beepT = Date.now(); return fmt(R / 1000, "V", true); }
        if (d) return { text: d[2].toFixed(3), unit: "V", value: d[2] };
        return { text: "OL", unit: "V", value: Infinity, ol: true };
      }
      if (m === "adc") {
        if (st.socket === "VΩ") { st.warn = st.warn || "sockA"; return { text: "0.000", unit: "A", value: 0 }; }
        if (!st.fuse && st.socket === "mA") { st.warn = "fuseV"; return { text: "0.00", unit: "mA", value: 0 }; }
        if (!both) return st.socket === "mA" ? { text: "0.00", unit: "mA", value: 0 } : { text: "0.000", unit: "A", value: 0 };
        var link = null, sign = 1;
        Object.keys(C.links || {}).forEach(function (k) { var Lk = C.links[k]; if (!st.links[k]) { if (Lk.a === r && Lk.b === b) link = Lk; else if (Lk.a === b && Lk.b === r) { link = Lk; sign = -1; } } });
        if (link) {
          var i = st.power ? link.i * sign : 0;
          if (Math.abs(i) > 0.4 && st.socket === "mA") { st.fuse = false; st.warn = "fuseI"; return { text: "0.00", unit: "mA", value: 0 }; }
          return st.socket === "mA" ? fmt(i, "A", false, true) : { text: i.toFixed(3), unit: "A", value: +i.toFixed(3) };
        }
        var dv = Math.abs(volts(r) - volts(b));
        if (dv > 0.05) {
          if (st.socket === "mA") { st.fuse = false; st.warn = "fuseA"; return { text: "0.00", unit: "mA", value: 0 }; }
          st.warn = "spark"; return { text: "0.000", unit: "A", value: 0 };
        }
        return st.socket === "mA" ? { text: "0.00", unit: "mA", value: 0 } : { text: "0.000", unit: "A", value: 0 };
      }
      return { text: "", unit: "", value: null };
    }
    /* 6000-count auto range */
    function fmt(v, unit, noBig, milli) {
      var a = Math.abs(v), t, u = unit, val = v;
      if (unit === "Ω") {
        if (a < 600) { t = v.toFixed(1); }
        else if (a < 6e3) { t = (v / 1e3).toFixed(3); u = "kΩ"; val = +t * 1e3; }
        else if (a < 6e4) { t = (v / 1e3).toFixed(2); u = "kΩ"; val = +t * 1e3; }
        else if (a < 6e5) { t = (v / 1e3).toFixed(1); u = "kΩ"; val = +t * 1e3; }
        else if (a < 6e6) { t = (v / 1e6).toFixed(3); u = "MΩ"; val = +t * 1e6; }
        else if (a < 6e7) { t = (v / 1e6).toFixed(2); u = "MΩ"; val = +t * 1e6; }
        else return { text: "OL", unit: "MΩ", value: Infinity, ol: true };
        if (u === "Ω") val = +t;
        return { text: t, unit: u, value: val };
      }
      if (milli || (unit === "V" && a < 0.6 && !noBig)) {
        var mv = v * 1000;
        t = Math.abs(mv) < 60 ? mv.toFixed(2) : mv.toFixed(1);
        return { text: t, unit: "m" + unit, value: +t / 1000 };
      }
      if (a < 6) t = v.toFixed(3); else if (a < 60) t = v.toFixed(2); else if (a < 600) t = v.toFixed(1); else return { text: "OL", unit: unit, value: Infinity, ol: true };
      return { text: t, unit: unit, value: +t };
    }
    var WARN = {
      fuseV: { en: "Pop! The fuse is blown. The red lead was in the mA socket while you measured volts. The mA socket is like a wire: you made a short circuit.", ar: "طق! احترق المصهر (fuse). كان السلك الأحمر في مقبس mA أثناء قياس الجهد. مقبس mA مثل سلك: لقد صنعت دائرة قصر.", id: "Pop! Sekring putus. Kabel merah ada di soket mA saat kamu mengukur volt. Soket mA itu seperti kabel: kamu membuat korsleting." },
      fuseA: { en: "Pop! The fuse is blown. In A mode the meter is like a wire. You put it across a voltage, so a big current flowed. For current, open the circuit and put the meter in the gap.", ar: "طق! احترق المصهر. في وضع A يكون الجهاز مثل سلك. وضعته على جهد فمرّ تيار كبير. لقياس التيار افتح الدائرة وضع الجهاز في الفتحة.", id: "Pop! Sekring putus. Di mode A, meter itu seperti kabel. Kamu memasangnya di antara dua titik bertegangan, jadi arus besar mengalir. Untuk arus, buka rangkaian dan pasang meter di celahnya." },
      fuseI: { en: "Pop! More than 400 mA flowed into the mA socket. Use the 10A socket for big currents.", ar: "طق! مرّ أكثر من 400 mA في مقبس mA. استخدم مقبس 10A للتيارات الكبيرة.", id: "Pop! Arus lebih dari 400 mA masuk soket mA. Pakai soket 10A untuk arus besar." },
      spark: { en: "Spark! The 10A socket made a short circuit. Never put the meter in A mode across a voltage.", ar: "شرارة! مقبس 10A صنع دائرة قصر. لا تضع الجهاز أبداً في وضع A على جهد.", id: "Percikan! Soket 10A membuat korsleting. Jangan pernah memasang meter mode A di antara dua titik bertegangan." },
      sockV: { en: "The red lead is not in the VΩ socket. For volts, use VΩ.", ar: "السلك الأحمر ليس في مقبس VΩ. للجهد استخدم VΩ.", id: "Kabel merah tidak di soket VΩ. Untuk volt, pakai VΩ." },
      sockO: { en: "The red lead is not in the VΩ socket. For Ω and diode test, use VΩ.", ar: "السلك الأحمر ليس في مقبس VΩ. للأوم واختبار الدايود استخدم VΩ.", id: "Kabel merah tidak di soket VΩ. Untuk Ω dan tes dioda, pakai VΩ." },
      sockA: { en: "The red lead is in VΩ. For current, move it to mA (small current) or 10A (big current).", ar: "السلك الأحمر في VΩ. للتيار انقله إلى mA (تيار صغير) أو 10A (تيار كبير).", id: "Kabel merah di VΩ. Untuk arus, pindahkan ke mA (arus kecil) atau 10A (arus besar)." },
      powered: { en: "The power is on! Ω and diode test only work with the power off. The number on the display is wrong.", ar: "الكهرباء موصولة! الأوم واختبار الدايود يعملان فقط والكهرباء مفصولة. الرقم على الشاشة خطأ.", id: "Daya masih menyala! Ω dan tes dioda hanya benar saat daya mati. Angka di layar salah." }
    };
    var MODE_TXT = { off: "", vac: "AC  AUTO", vdc: "DC  AUTO", ohm: "AUTO", diode: "▷|  •))", adc: "DC" };
    var last = null;
    function changed() {
      var rd = read();
      last = rd;
      var m = MODES.filter(function (x) { return x.id === st.mode; })[0];
      var a = m.ang * Math.PI / 180;
      var ptr = svg.querySelector(".d-ptr");
      ptr.setAttribute("x2", (120 + 40 * Math.sin(a)).toFixed(1)); ptr.setAttribute("y2", (208 - 40 * Math.cos(a)).toFixed(1));
      svg.querySelectorAll(".d-pos").forEach(function (g) { g.querySelector("text").setAttribute("fill", g.getAttribute("data-mode") === st.mode ? "#FFE45C" : "#E6EDF3"); g.setAttribute("aria-pressed", g.getAttribute("data-mode") === st.mode ? "true" : "false"); });
      svg.querySelectorAll(".d-sock").forEach(function (g) {
        var k = g.getAttribute("data-sock"), plug = g.querySelector(".plug");
        plug.setAttribute("fill", k === "COM" ? "#11161D" : (k === st.socket ? "#E2412E" : "transparent"));
        plug.setAttribute("stroke", k === "COM" ? "#9AA7B8" : "none");
        g.setAttribute("aria-pressed", k === st.socket ? "true" : "false");
      });
      svg.querySelector(".d-val").textContent = rd.text;
      svg.querySelector(".d-unit").textContent = rd.unit;
      svg.querySelector(".d-mode").textContent = st.mode === "off" ? "" : MODE_TXT[st.mode] + (st.fuse ? "" : "  FUSE!");
      svg.querySelector(".d-beep").textContent = st.mode === "diode" && Date.now() - beepT < 300 ? "•)) BEEP" : "";
      svg.querySelector(".d-lcd").setAttribute("fill", st.mode === "off" ? "#8E9A82" : "#B9C9A7");
      setSeg(side.querySelector(".d-hand"), st.hand);
      if (circ) {
        var old = circ.querySelector(".probes"); if (old) old.remove();
        var gp = document.createElementNS("http://www.w3.org/2000/svg", "g"); gp.setAttribute("class", "probes"); gp.setAttribute("pointer-events", "none");
        [["red", "#E2412E", "+"], ["black", "#11161D", "−"]].forEach(function (p, j) {
          var id = st[p[0]]; if (!id) return;
          var tp = circ.querySelector('.tp[data-tp="' + id + '"] circle'); if (!tp) return;
          var x = +tp.getAttribute("cx"), y = +tp.getAttribute("cy"), dx = j ? -18 : 18;
          gp.innerHTML += '<path d="M' + x + " " + y + " L" + (x + dx) + " " + (y - 26) + '" stroke="' + p[1] + '" stroke-width="5" stroke-linecap="round"/>' +
            '<circle cx="' + (x + dx) + '" cy="' + (y - 30) + '" r="10" fill="' + p[1] + '" stroke="#fff" stroke-width="2"/>' +
            '<text x="' + (x + dx) + '" y="' + (y - 25.5) + '" font-size="14" font-weight="800" fill="#fff" text-anchor="middle">' + p[2] + "</text>";
        });
        circ.appendChild(gp);
        circ.querySelectorAll(".tp").forEach(function (tp) { var id = tp.getAttribute("data-tp"); tp.classList.toggle("on-red", st.red === id); tp.classList.toggle("on-black", st.black === id); });
      }
      var where = side.querySelector(".dmm-where");
      where.innerHTML = '<span><i class="dot" style="background:#E2412E"></i>' + (st.red || "–") + '</span> <span><i class="dot" style="background:#11161D"></i>' + (st.black || "–") + "</span>";
      if (pw) { pw.textContent = st.power ? tr("Power: ON") : tr("Power: OFF"); pw.classList.toggle("go", st.power); }
      side.querySelectorAll(".d-link").forEach(function (b) { var k = b.getAttribute("data-link"); b.textContent = k + ": " + (st.links[k] ? tr("closed") : tr("open")); b.setAttribute("aria-pressed", st.links[k] ? "false" : "true"); });
      side.querySelector(".d-fuse").hidden = st.fuse;
      var msg = side.querySelector(".dmm-msg");
      msg.textContent = st.warn ? L(WARN[st.warn]) : "";
      msg.className = "dmm-msg" + (st.warn ? " bad" : "");
      listeners.forEach(function (f) { f(api.state()); });
      if (opts.onChange) opts.onChange(api.state());
    }
    var api = {
      el: el,
      state: function () { return { mode: st.mode, socket: st.socket, red: st.red, black: st.black, power: st.power, links: JSON.parse(JSON.stringify(st.links)), fuse: st.fuse, warn: st.warn, reading: last }; },
      set: function (o) { Object.keys(o).forEach(function (k) { st[k] = o[k]; }); changed(); },
      onChange: function (f) { listeners.push(f); }
    };
    changed();
    return api;
  }

  /* =====================================================================
     Bench power supply
     ===================================================================== */
  function psu(el, opts) {
    var loads = opts.loads || [{ id: "none", kind: "none", label: "Nothing" }];
    var st = { vset: opts.vset !== undefined ? opts.vset : 12, ilim: opts.ilim !== undefined ? opts.ilim : 1, out: false, load: loads[0].id, broken: {}, events: [], hot: "" };
    var listeners = [];
    el.classList.add("psu");
    el.innerHTML =
      '<div class="psu-face ltr">' +
        '<div class="psu-disp"><span class="pv"></span><small>V</small></div>' +
        '<div class="psu-disp amp"><span class="pa"></span><small>A</small></div>' +
        '<div class="psu-lamps"><span class="lamp cv">CV</span><span class="lamp cc">CC</span></div>' +
        '<button type="button" class="btn psu-out">OUTPUT</button>' +
      "</div>" +
      '<div class="psu-knobs">' +
        '<div class="knob"><span class="k-lbl">' + tr("Voltage") + '</span><span class="k-row"><button type="button" class="btn" data-k="v" data-d="-1">−1</button><button type="button" class="btn" data-k="v" data-d="-0.1">−0.1</button><output class="kv"></output><button type="button" class="btn" data-k="v" data-d="0.1">+0.1</button><button type="button" class="btn" data-k="v" data-d="1">+1</button></span></div>' +
        '<div class="knob"><span class="k-lbl">' + tr("Current limit") + '</span><span class="k-row"><button type="button" class="btn" data-k="i" data-d="-0.1">−0.1</button><button type="button" class="btn" data-k="i" data-d="-0.01">−0.01</button><output class="ki"></output><button type="button" class="btn" data-k="i" data-d="0.01">+0.01</button><button type="button" class="btn" data-k="i" data-d="0.1">+0.1</button></span></div>' +
      "</div>" +
      '<div class="sc-line psu-load"><span class="k-lbl">' + tr("Connected to the output") + "</span>" + seg("p-load", loads.map(function (l) { return [l.id, L(l.label)]; }), "Load") + "</div>" +
      '<div class="psu-pic"></div>' +
      '<p class="dmm-msg" aria-live="polite"></p>';
    el.querySelectorAll("[data-k]").forEach(function (b) {
      b.addEventListener("click", function () {
        var d = +b.getAttribute("data-d");
        if (b.getAttribute("data-k") === "v") st.vset = Math.max(0, Math.min(30, Math.round((st.vset + d) * 10) / 10));
        else st.ilim = Math.max(0, Math.min(3, Math.round((st.ilim + d) * 100) / 100));
        changed();
      });
    });
    el.querySelector(".psu-out").addEventListener("click", function () {
      st.out = !st.out;
      if (st.out) st.events.push({ vset: st.vset, ilim: st.ilim, load: st.load });
      changed();
    });
    onSeg(el.querySelector(".p-load"), function (v) { st.load = v; if (st.out) st.events.push({ vset: st.vset, ilim: st.ilim, load: st.load, hot: true }); changed(); });
    function solve() {
      var ld = loads.filter(function (l) { return l.id === st.load; })[0] || loads[0];
      if (!st.out) return { v: 0, i: 0, mode: "", ld: ld };
      var need;
      if (ld.kind === "none" || st.broken[ld.id]) need = 0;
      else if (ld.kind === "short") need = Infinity;
      else if (ld.kind === "led") need = st.vset > ld.vf ? (ld.r ? (st.vset - ld.vf) / ld.r : Infinity) : 0;
      else need = st.vset / ld.r;
      if (need > st.ilim) {
        var i = st.ilim, v = ld.kind === "short" ? 0 : ld.kind === "led" ? Math.min(st.vset, ld.vf + i * (ld.r || 0) + (ld.r ? 0 : 0.15)) : i * ld.r;
        return { v: v, i: i, mode: "CC", ld: ld };
      }
      return { v: st.vset, i: need, mode: "CV", ld: ld };
    }
    var last;
    function changed() {
      var s = solve(), ld = s.ld;
      st.hot = "";
      if (st.out && ld.kind === "led" && s.i > (ld.imax || 0.03)) { st.broken[ld.id] = true; st.hot = "led"; s = solve(); }
      else if (st.out && ld.kind === "short" && s.i > 0.5) st.hot = "short";
      else if (st.out && ld.kind === "r" && s.i * s.i * ld.r > (ld.pmax || 0.25) * 1.5) { st.hot = "res"; }
      last = s;
      el.querySelector(".pv").textContent = (st.out ? s.v : st.vset).toFixed(2);
      el.querySelector(".pa").textContent = (st.out ? s.i : st.ilim).toFixed(3);
      el.querySelector(".kv").textContent = st.vset.toFixed(1) + " V";
      el.querySelector(".ki").textContent = st.ilim.toFixed(2) + " A";
      el.querySelector(".cv").classList.toggle("on", s.mode === "CV");
      el.querySelector(".cc").classList.toggle("on", s.mode === "CC");
      var ob = el.querySelector(".psu-out"); ob.classList.toggle("go", st.out); ob.setAttribute("aria-pressed", st.out ? "true" : "false");
      ob.textContent = "OUTPUT " + (st.out ? "ON" : "OFF");
      el.querySelector(".psu-face").classList.toggle("setting", !st.out);
      setSeg(el.querySelector(".p-load"), st.load);
      el.querySelector(".psu-pic").innerHTML = pic(ld, s);
      var HOT = {
        led: { en: "The LED flashed and died. Too much current flowed. Set a small current limit first.", ar: "ومض الـ LED ثم احترق. مرّ تيار كبير جداً. اضبط حد تيار صغيراً أولاً.", id: "LED berkedip lalu mati. Arusnya terlalu besar. Atur batas arus kecil dulu." },
        short: { en: "The short-circuit wire gets very hot! The current limit is too high.", ar: "سلك القصر أصبح ساخناً جداً! حد التيار مرتفع جداً.", id: "Kabel korsleting jadi sangat panas! Batas arusnya terlalu tinggi." },
        res: { en: "The resistor gets too hot. It has more power than it can take.", ar: "المقاومة أصبحت ساخنة جداً. القدرة أكبر مما تتحمله.", id: "Resistor terlalu panas. Dayanya lebih besar dari kemampuannya." }
      };
      var msg = el.querySelector(".dmm-msg");
      msg.textContent = st.hot ? L(HOT[st.hot]) : st.broken[ld.id] && ld.kind === "led" ? L({ en: "This LED is broken. Choose it again after you press ⟲ New LED.", ar: "هذا الـ LED تالف.", id: "LED ini rusak." }) : "";
      msg.className = "dmm-msg" + (st.hot || st.broken[ld.id] ? " bad" : "");
      if (st.broken[ld.id] && !el.querySelector(".psu-new")) {
        var nb = document.createElement("button"); nb.type = "button"; nb.className = "btn psu-new"; nb.textContent = tr("⟲ New LED");
        nb.addEventListener("click", function () { st.broken = {}; nb.remove(); changed(); });
        msg.after(nb);
      }
      listeners.forEach(function (f) { f(api.state()); });
    }
    function pic(ld, s) {
      var on = s.i > 0.001, glow = ld.kind === "led" && on && !st.broken[ld.id];
      var body = '<svg viewBox="0 0 320 90" role="img" aria-label="' + esc(L(ld.label)) + '"><rect width="320" height="90" fill="#fff"/>' +
        '<circle cx="24" cy="26" r="9" fill="#E2412E"/><circle cx="24" cy="66" r="9" fill="#11161D"/><text x="24" y="31" font-size="13" font-weight="800" fill="#fff" text-anchor="middle">+</text><text x="24" y="71" font-size="13" font-weight="800" fill="#fff" text-anchor="middle">−</text>' +
        '<path d="M33 26 H120" stroke="#E2412E" stroke-width="4"/><path d="M33 66 H280" stroke="#11161D" stroke-width="4"/>';
      if (ld.kind === "none") body += '<path d="M120 26 H140" stroke="#E2412E" stroke-width="4"/>';
      else if (ld.kind === "short") body += '<path d="M120 26 H280 V66" stroke="' + (st.hot ? "#FF7A00" : "#9AA7B8") + '" stroke-width="' + (st.hot ? 7 : 4) + '" fill="none"/>';
      else {
        if (ld.r) body += '<path d="M120 26 H140" stroke="#11161D" stroke-width="3"/><rect x="140" y="16" width="50" height="20" rx="3" fill="#F0EAFA" stroke="#7A4BC2" stroke-width="3"/><text x="165" y="52" font-size="12" font-weight="700" fill="#4A5A72" text-anchor="middle">' + eng(ld.r, "Ω", 3).replace(" ", "") + "</text>" +
          '<path d="M190 26 H230" stroke="#11161D" stroke-width="3"/>';
        else body += '<path d="M120 26 H230" stroke="#11161D" stroke-width="3"/>';
        if (ld.kind === "led") body += (glow ? '<circle cx="246" cy="26" r="22" fill="#E2412E" opacity="0.25"/>' : "") +
          '<path d="M236 14 V38 L256 26 Z" fill="' + (st.broken[ld.id] ? "#6B6B6B" : glow ? "#E2412E" : "#F2B8B8") + '" stroke="#11161D" stroke-width="2"/><path d="M256 14 V38" stroke="#11161D" stroke-width="3"/>' +
          '<path d="M256 26 H280 V66" stroke="#11161D" stroke-width="3" fill="none"/>';
        else body += '<path d="M230 26 H280 V66" stroke="#11161D" stroke-width="3" fill="none"/>';
      }
      return body + "</svg>";
    }
    var api = {
      el: el,
      set: function (o) { Object.keys(o).forEach(function (k) { st[k] = o[k]; }); if (o.out) st.events.push({ vset: st.vset, ilim: st.ilim, load: st.load }); changed(); },
      state: function () { return { vset: st.vset, ilim: st.ilim, out: st.out, load: st.load, v: last.v, i: last.i, mode: last.mode, broken: Object.keys(st.broken), hot: st.hot, events: st.events.slice() }; },
      onChange: function (f) { listeners.push(f); }
    };
    changed();
    return api;
  }

  /* =====================================================================
     Function / arbitrary generator (50 ohm output)
     ===================================================================== */
  var GSHAPES = [["sine", "∿ Sine"], ["square", "⊓ Square"], ["triangle", "∧ Triangle"], ["ramp", "⟋ Ramp"], ["pulse", "⊓_ Pulse"], ["arb", "Arb"]];
  function gen(el, opts) {
    var s0 = opts.start || {};
    var st = { shape: s0.shape || "sine", freq: s0.freq || 1000, vpp: s0.vpp !== undefined ? s0.vpp : 1, offset: s0.offset || 0, duty: s0.duty || 50,
      points: (s0.points || [-1, -0.5, 0, 0.5, 1, 0.5, 0, -0.5]).slice(), load: s0.load || "hiz", out: !!s0.out, conn: (opts.loads && opts.loads[0].id) || "scope", errors: 0 };
    var loads = opts.loads || [{ id: "scope", label: { en: "Scope input (1 MΩ)", ar: "دخل الراسم (1 MΩ)", id: "Input osiloskop (1 MΩ)" }, r: 1e6 }];
    var shapes = GSHAPES.filter(function (x) { return !opts.shapes || opts.shapes.indexOf(x[0]) >= 0; });
    var listeners = [];
    el.classList.add("gen");
    var FIELDS = [["freq", tr("Frequency"), "Hz", "1 kHz"], ["vpp", tr("Amplitude"), "V", "2 Vpp"], ["offset", tr("Offset"), "V", "0 V"], ["duty", tr("Duty"), "%", "50 %"]];
    el.innerHTML =
      '<div class="gen-face ltr">' +
        '<div class="gen-disp"><div class="gd-top"><span class="gd-shape"></span><span class="gd-load"></span><span class="gd-out"></span></div><svg class="gd-wave" viewBox="0 0 200 50" aria-hidden="true"><path d="M0 25 H200" stroke="rgba(160,180,200,0.35)"/><path class="gd-path" fill="none" stroke="#FFE45C" stroke-width="2.5"/></svg><div class="gd-vals"></div></div>' +
        '<button type="button" class="btn gen-out">OUTPUT</button>' +
      "</div>" +
      '<div class="sc-line"><span class="k-lbl">' + tr("Shape") + "</span>" + seg("g-shape", shapes, "Shape") + "</div>" +
      '<div class="gen-fields">' + FIELDS.map(function (f) {
        return '<label class="gen-f" data-f="' + f[0] + '"><span class="k-lbl">' + f[1] + '</span><input data-g="' + f[0] + '" autocomplete="off" spellcheck="false" placeholder="' + f[3] + '"><button type="button" class="btn g-set">' + tr("Set") + "</button></label>";
      }).join("") +
      '<label class="gen-f gen-pts" data-f="points"><span class="k-lbl">' + tr("Points (−1 … +1)") + '</span><input data-g="points" autocomplete="off" spellcheck="false" placeholder="-1, 0, 1, 0"><button type="button" class="btn g-set">' + tr("Set") + "</button></label></div>" +
      '<div class="sc-line"><span class="k-lbl">' + tr("Output load setting") + "</span>" + seg("g-load", [["hiz", "High-Z"], ["50", "50 Ω"]], "Load setting") + "</div>" +
      (loads.length > 1 ? '<div class="sc-line"><span class="k-lbl">' + tr("Connected to the output") + "</span>" + seg("g-conn", loads.map(function (l) { return [l.id, L(l.label)]; }), "Connected to") + "</div>" : "") +
      '<p class="dmm-msg" aria-live="polite"></p>';
    var msg = el.querySelector(".dmm-msg");
    function say(t, bad) { msg.textContent = t ? L(t) : ""; msg.className = "dmm-msg" + (bad ? " bad" : ""); }
    function emfK() { return st.load === "50" ? 2 : 1; }   /* the generator doubles its inside voltage when you tell it a 50 ohm load is there */
    function maxOut() { return st.load === "50" ? 5 : 10; } /* highest peak in volts for this setting */
    function apply(f, text) {
      var cur = { vpp: st.vpp, offset: st.offset };
      if (f === "points") {
        var nums = String(text).split(/[,;\s]+/).filter(function (x) { return x !== ""; }).map(function (x) { return parseFloat(x.replace(",", ".")); });
        if (nums.length < 2 || nums.length > 64 || nums.some(function (x) { return !isFinite(x) || x < -1 || x > 1; })) { st.errors++; return say({ en: "Points: 2 to 64 numbers from −1 to +1, with commas between them.", ar: "النقاط: من 2 إلى 64 رقماً بين −1 و +1، بينها فواصل.", id: "Titik: 2 sampai 64 angka dari −1 sampai +1, dipisah koma." }, true); }
        st.points = nums; say(""); return changed();
      }
      var raw = String(text).trim().replace(/hz$/i, "Hz").replace(/\s*Vpp$/i, " V").replace(/\s*(Vpk|Vp)$/i, " Vpk");
      var pk = /Vpk$/.test(raw); if (pk) raw = raw.replace(/\s*Vpk$/, " V");
      var q = parseQ(raw);
      var unit = { freq: "Hz", vpp: "V", offset: "V", duty: "%" }[f];
      if (!q) { st.errors++; return say({ en: "Type a number and a unit, like " + { freq: "1 kHz", vpp: "2 Vpp", offset: "1.5 V", duty: "25 %" }[f] + ".", ar: "اكتب رقماً ووحدة، مثل " + { freq: "1 kHz", vpp: "2 Vpp", offset: "1.5 V", duty: "25 %" }[f] + ".", id: "Ketik angka dan satuan, seperti " + { freq: "1 kHz", vpp: "2 Vpp", offset: "1,5 V", duty: "25 %" }[f] + "." }, true); }
      if (q.unit && q.unit !== unit) { st.errors++; return say({ en: "Wrong unit. This field needs " + unit + ".", ar: "وحدة خطأ. هذا الحقل يحتاج " + unit + ".", id: "Satuan salah. Kolom ini butuh " + unit + "." }, true); }
      var v = q.v;
      if (f === "vpp" && pk) v = v * 2;
      if (f === "freq" && (v < 0.01 || v > 10e6)) { st.errors++; return say({ en: "This generator makes 10 mHz to 10 MHz. Check the prefix: m = milli, M = mega.", ar: "هذا المولّد يعطي من 10 mHz إلى 10 MHz. افحص البادئة: m = ملّي، M = ميغا.", id: "Generator ini membuat 10 mHz sampai 10 MHz. Cek awalannya: m = mili, M = mega." }, true); }
      if (f === "duty" && (v < 1 || v > 99)) { st.errors++; return say({ en: "Duty must be from 1 % to 99 %.", ar: "نسبة التشغيل يجب أن تكون من 1 % إلى 99 %.", id: "Duty harus dari 1 % sampai 99 %." }, true); }
      if (f === "vpp" && v < 0.002) { st.errors++; return say({ en: "The smallest amplitude is 2 mVpp.", ar: "أصغر سعة هي 2 mVpp.", id: "Amplitudo terkecil 2 mVpp." }, true); }
      if (f === "vpp") cur.vpp = v; if (f === "offset") cur.offset = v;
      if (Math.abs(cur.offset) + cur.vpp / 2 > maxOut() + 1e-9) {
        st.errors++;
        return say({ en: "Too big. With the " + (st.load === "50" ? "50 Ω" : "High-Z") + " setting the output can only go from −" + maxOut() + " V to +" + maxOut() + " V (offset ± amplitude ÷ 2).", ar: "كبير جداً. مع إعداد " + (st.load === "50" ? "50 Ω" : "High-Z") + " يستطيع الخرج أن يكون فقط من −" + maxOut() + " V إلى +" + maxOut() + " V (الإزاحة ± السعة ÷ 2).", id: "Terlalu besar. Dengan pengaturan " + (st.load === "50" ? "50 Ω" : "High-Z") + " output hanya bisa dari −" + maxOut() + " V sampai +" + maxOut() + " V (offset ± amplitudo ÷ 2)." }, true);
      }
      st[f] = v; say(""); changed();
    }
    el.querySelectorAll(".gen-f").forEach(function (lab) {
      var f = lab.getAttribute("data-f"), inp = lab.querySelector("input");
      lab.querySelector(".g-set").addEventListener("click", function () { apply(f, inp.value); });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); apply(f, inp.value); } });
    });
    onSeg(el.querySelector(".g-shape"), function (v) { st.shape = v; changed(); });
    onSeg(el.querySelector(".g-load"), function (v) {
      st.load = v;
      if (Math.abs(st.offset) + st.vpp / 2 > maxOut()) { var k = maxOut() / (Math.abs(st.offset) + st.vpp / 2); st.vpp *= k; st.offset *= k; }
      changed();
    });
    if (el.querySelector(".g-conn")) onSeg(el.querySelector(".g-conn"), function (v) { st.conn = v; changed(); });
    el.querySelector(".gen-out").addEventListener("click", function () { st.out = !st.out; changed(); });
    function actual() {
      var ld = loads.filter(function (l) { return l.id === st.conn; })[0] || loads[0];
      var k = emfK() * ld.r / (ld.r + 50);
      return { k: k, r: ld.r, vpp: st.out ? st.vpp * k : 0, offset: st.out ? st.offset * k : 0 };
    }
    function sig() {
      var a = actual();
      if (!st.out) return { shape: "dc", offset: 0, vpp: 0 };
      var sh = st.shape === "pulse" ? "square" : st.shape;
      var o = { shape: sh, freq: st.freq, vpp: a.vpp, offset: a.offset };
      if (st.shape === "square") { o.duty = 0.5; o.rise = 8e-9; }
      if (st.shape === "pulse") { o.duty = st.duty / 100; o.rise = 8e-9; }
      if (st.shape === "arb") o.points = st.points.slice();
      return o;
    }
    function fmt(v, unit) { return eng(v, unit, 4); }
    function drawIcon() {
      var s = { shape: st.shape === "pulse" ? "square" : st.shape, freq: 2, vpp: 2, offset: 0, duty: st.shape === "pulse" ? st.duty / 100 : 0.5, points: st.points }, d = "";
      for (var i = 0; i <= 200; i += 2) d += (i ? "L" : "M") + i + " " + (25 - 19 * wave(s, i / 200)).toFixed(1);
      el.querySelector(".gd-path").setAttribute("d", d);
    }
    function changed() {
      var a = actual();
      el.querySelector(".gd-shape").textContent = st.shape.toUpperCase();
      el.querySelector(".gd-load").textContent = st.load === "50" ? "Load 50 Ω" : "Load High-Z";
      el.querySelector(".gd-out").textContent = st.out ? "OUT ON" : "OUT OFF";
      el.querySelector(".gd-out").classList.toggle("on", st.out);
      var vals = [["Freq", fmt(st.freq, "Hz")], ["Ampl", fmt(st.vpp, "Vpp")], ["Offset", fmt(st.offset, "V")]];
      if (st.shape === "pulse") vals.push(["Duty", st.duty.toFixed(1) + " %"]);
      if (st.shape === "arb") vals.push(["Points", String(st.points.length)]);
      el.querySelector(".gd-vals").innerHTML = vals.map(function (x) { return "<span><small>" + x[0] + "</small>" + esc(x[1]) + "</span>"; }).join("");
      drawIcon();
      setSeg(el.querySelector(".g-shape"), st.shape);
      setSeg(el.querySelector(".g-load"), st.load);
      if (el.querySelector(".g-conn")) setSeg(el.querySelector(".g-conn"), st.conn);
      el.querySelector('.gen-f[data-f="duty"]').hidden = st.shape !== "pulse";
      el.querySelector('.gen-f[data-f="points"]').hidden = st.shape !== "arb";
      var ob = el.querySelector(".gen-out"); ob.classList.toggle("go", st.out); ob.setAttribute("aria-pressed", st.out ? "true" : "false"); ob.textContent = "OUTPUT " + (st.out ? "ON" : "OFF");
      if (opts.scope) opts.scope.setSignal(opts.ch || 0, sig(), 1);
      listeners.forEach(function (f) { f(api.state()); });
    }
    var api = {
      el: el,
      state: function () {
        var a = actual();
        return { shape: st.shape, freq: st.freq, vpp: st.vpp, offset: st.offset, duty: st.duty, points: st.points.slice(), load: st.load, out: st.out, conn: st.conn, r: a.r, errors: st.errors,
          actual: { vpp: a.vpp, offset: a.offset, min: a.offset - a.vpp / 2, max: a.offset + a.vpp / 2 }, sig: sig() };
      },
      set: function (o) { Object.keys(o).forEach(function (k) { st[k] = o[k]; }); changed(); },
      onChange: function (f) { listeners.push(f); }
    };
    el.querySelectorAll("[data-g]").forEach(function (inp) { var f = inp.getAttribute("data-g"); inp.value = f === "points" ? st.points.join(", ") : f === "vpp" ? short(st.vpp, "Vpp") : f === "duty" ? st.duty + " %" : short(st[f], f === "freq" ? "Hz" : "V"); });
    changed();
    return api;
  }

  /* =====================================================================
     Task box with typed answers, checked on the page
     ===================================================================== */
  function task(el, def) {
    var key = "instr:task:" + def.id;
    el.classList.add("taskbox");
    if (def.kind === "project") el.classList.add("project");
    el.innerHTML =
      '<div class="task-head"><span class="task-kind">' + (def.kind === "project" ? tr("Test project") : tr("Your turn")) + '</span><h3></h3><span class="task-state" aria-live="polite"></span></div>' +
      '<div class="task-text"></div>' +
      (def.example ? '<div class="task-example"><b>' + (L(def.exampleTitle) || tr("Your answer should look like this (example):")) + '</b><pre class="want"></pre>' + (def.exampleNote ? '<p class="note-small"></p>' : "") + "</div>" : "") +
      '<div class="task-req"><b>' + tr("To pass:") + "</b><ul></ul></div>" +
      '<div class="task-slot"></div>' +
      (def.inputs && def.inputs.length ? '<div class="ans-grid"></div>' : "") +
      '<div class="lab-row"><button type="button" class="btn primary t-check">' + tr("✓ Check my answer") + '</button><button type="button" class="btn t-hint">' + tr("💡 Hint") + "</button></div>" +
      '<div class="task-msg" aria-live="polite"></div>';
    el.querySelector("h3").textContent = L(def.title);
    el.querySelector(".task-text").innerHTML = L(def.html) || "";
    if (def.example) { el.querySelector(".want").textContent = L(def.example); if (def.exampleNote) el.querySelector(".note-small").innerHTML = L(def.exampleNote); }
    var ul = el.querySelector(".task-req ul");
    def.checks.forEach(function (c) { var li = document.createElement("li"); li.innerHTML = '<span class="mark">○</span><span class="lbl"></span><span class="why"></span>'; li.querySelector(".lbl").innerHTML = L(c.label); ul.appendChild(li); });
    var grid = el.querySelector(".ans-grid");
    (def.inputs || []).forEach(function (inp) {
      var lab = document.createElement("label");
      lab.className = "ans";
      var ctl;
      if (inp.options) {
        ctl = '<select data-in="' + inp.id + '"><option value="">' + tr("– choose –") + "</option>" + inp.options.map(function (o) { return '<option value="' + esc(o[0]) + '">' + esc(L(o[1])) + "</option>"; }).join("") + "</select>";
      } else ctl = '<input data-in="' + inp.id + '" autocomplete="off" spellcheck="false" inputmode="' + (inp.text ? "text" : "decimal") + '" placeholder="' + esc(L(inp.placeholder) || "") + '">';
      lab.innerHTML = "<span>" + L(inp.label) + "</span>" + ctl;
      grid.appendChild(lab);
      var c = lab.querySelector("[data-in]"), sk = key + ":in:" + inp.id, sv = store(sk);
      if (sv) c.value = sv;
      c.addEventListener("change", function () { store(sk, c.value); });
      c.addEventListener("input", function () { store(sk, c.value); });
    });
    if (window.I18N && window.I18N.lang === "ar") { window.I18N.isolate(el.querySelector("h3")); window.I18N.isolate(el.querySelector(".task-text")); window.I18N.isolate(el.querySelector(".task-req")); }
    var inst = def.setup ? def.setup(el.querySelector(".task-slot"), el) : null;
    if (!el.querySelector(".task-slot").childNodes.length) el.querySelector(".task-slot").remove();
    var msg = el.querySelector(".task-msg"), stEl = el.querySelector(".task-state"), hintN = 0;
    function showDone(d) { el.classList.toggle("done", d); stEl.textContent = d ? tr("✓ Done") : ""; }
    showDone(store(key) === "done");
    function val(id) { var c = el.querySelector('[data-in="' + id + '"]'); return c ? c.value.trim() : ""; }
    var ctx = { inst: inst, val: val, q: function (id) { return parseQ(val(id)); }, box: el };
    el.querySelector(".t-check").addEventListener("click", function () {
      var res = def.checks.map(function (c) {
        try { var v = c.test(ctx); if (v && typeof v === "object") v = L(v); return v === true ? true : (typeof v === "string" ? v : false); } catch (e) { return false; }
      });
      ul.querySelectorAll("li").forEach(function (li, i) {
        var r = res[i];
        li.className = r === true ? "ok" : "no";
        li.querySelector(".mark").textContent = r === true ? "✓" : "✗";
        li.querySelector(".why").innerHTML = r === true || r === false ? "" : r;
      });
      var bad = res.filter(function (x) { return x !== true; }).length;
      if (!bad) {
        msg.className = "task-msg good";
        msg.innerHTML = "<b>" + tr("✓ Well done!") + "</b> " + (L(def.doneText) || tr("Everything is correct. Now try it with a real instrument."));
        store(key, "done"); showDone(true);
      } else {
        msg.className = "task-msg bad";
        msg.innerHTML = "<b>" + tr(bad > 1 ? "Not yet: {n} things to fix." : "Not yet: {n} thing to fix.", { n: bad }) + "</b> " + tr("Look at the ✗ marks above.");
      }
    });
    el.querySelector(".t-hint").addEventListener("click", function () {
      var hs = def.hints || [];
      msg.className = "task-msg";
      msg.innerHTML = hs.length ? "<b>" + tr("Hint {i} of {n}:", { i: hintN % hs.length + 1, n: hs.length }) + "</b> " + L(hs[hintN % hs.length]) : tr("No hints for this task.");
      hintN++;
    });
    el.__task = { inst: inst, ctx: ctx };
    return { el: el, inst: inst, ctx: ctx };
  }

  window.Instr = { scope: scope, dmm: dmm, psu: psu, gen: gen, task: task, parseQ: parseQ, eng: eng, near: near, wave: wave };
})();
