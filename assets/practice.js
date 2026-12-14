/* Hands-on courses (Circuit design, Assembly, Fault finding): shared page tools.
   Load after common.js (and i18n.js in <head>). Works with Instr.task from instruments.js.

   Practice.spot(el, { svg, regions: [{ id, x, y, r } | { id, rect: [x, y, w, h] }], label })  -> api
       Click areas of a picture to mark them (for example the mistakes in a drawing).
       api.state() -> { marked: [ids] }, api.set([ids]), api.onChange(fn)
   Practice.order(el, { items: [{ id, text }], start: [ids] })  -> api
       Put steps in order with ▲ ▼ buttons. api.state() -> { order: [ids] }, api.set([ids])
   Practice.spice(el, { kind: "rc-low" | "rc-high", sch, start: { src, R, C, dir }, lock: ["src", "R", "C"], showIn })  -> api
       A very small circuit simulator in the style of LTspice: one source V1, R1 and C1, nodes "in" and "out".
       Directives: .tran, .ac dec|oct|lin, .op, .param, .step param, .meas (MAX MIN PP AVG RMS, FIND … AT, WHEN …=), .four
       api.state() -> { src, R, C, dir, ran, analysis, error, warn, meas: {name: value}, four, cursor: { x, ys }, tau, fc, runs }
       api.set({ src, R, C, dir, run: true, cursor: x })
   Practice.parseSpice(text) -> number | null    SPICE numbers: 1k, 4.7u, 100n, 1meg (note: 1M = 1 milli!)
   Job sheets: a button.print-sheet inside .jobsheet prints only that sheet. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function L(x) { return window.I18N ? window.I18N.t(x) : (x && typeof x === "object" && x.en !== undefined ? x.en : x); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function svgPoint(svg, e) {
    var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    var m = svg.getScreenCTM(); return m ? pt.matrixTransform(m.inverse()) : { x: 0, y: 0 };
  }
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

  /* =====================================================================
     Mark areas on a picture
     ===================================================================== */
  function spot(el, opts) {
    el.classList.add("spot");
    el.innerHTML = opts.svg + '<div class="spot-bar"><span class="spot-n"></span><button type="button" class="btn spot-clear"></button></div>';
    var svg = el.querySelector("svg"), marked = {}, listeners = [];
    if (opts.label) svg.setAttribute("aria-label", L(opts.label));
    var layer = document.createElementNS(NS, "g");
    svg.appendChild(layer);
    opts.regions.forEach(function (r, i) {
      var g = document.createElementNS(NS, "g");
      g.setAttribute("class", "rg"); g.setAttribute("data-id", r.id); g.setAttribute("tabindex", "0"); g.setAttribute("role", "button");
      g.setAttribute("aria-label", L({ en: "Area ", ar: "المنطقة ", id: "Area " }) + (i + 1));
      var ring, cx, cy;
      if (r.rect) {
        ring = document.createElementNS(NS, "rect");
        ring.setAttribute("x", r.rect[0]); ring.setAttribute("y", r.rect[1]); ring.setAttribute("width", r.rect[2]); ring.setAttribute("height", r.rect[3]); ring.setAttribute("rx", 8);
        cx = r.rect[0] + r.rect[2]; cy = r.rect[1];
      } else {
        ring = document.createElementNS(NS, "circle");
        ring.setAttribute("cx", r.x); ring.setAttribute("cy", r.y); ring.setAttribute("r", r.r || 22);
        cx = r.x + (r.r || 22) * 0.75; cy = r.y - (r.r || 22) * 0.75;
      }
      ring.setAttribute("class", "ring");
      g.appendChild(ring);
      var mk = document.createElementNS(NS, "g");
      mk.setAttribute("class", "mk"); mk.setAttribute("pointer-events", "none");
      mk.innerHTML = '<circle cx="' + cx + '" cy="' + cy + '" r="11" fill="#C62F2F" stroke="#fff" stroke-width="2"/><path d="M' + (cx - 5) + " " + (cy - 5) + " L" + (cx + 5) + " " + (cy + 5) + " M" + (cx + 5) + " " + (cy - 5) + " L" + (cx - 5) + " " + (cy + 5) + '" stroke="#fff" stroke-width="3" stroke-linecap="round"/>';
      g.appendChild(mk);
      function flip() { marked[r.id] = !marked[r.id]; changed(); }
      g.addEventListener("click", flip);
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } });
      layer.appendChild(g);
    });
    el.querySelector(".spot-clear").textContent = L({ en: "Clear my marks", ar: "امسح علاماتي", id: "Hapus tandaku" });
    el.querySelector(".spot-clear").addEventListener("click", function () { marked = {}; changed(); });
    function ids() { return opts.regions.map(function (r) { return r.id; }).filter(function (id) { return marked[id]; }); }
    function changed() {
      layer.querySelectorAll(".rg").forEach(function (g) { var on = !!marked[g.getAttribute("data-id")]; g.classList.toggle("on", on); g.setAttribute("aria-pressed", on ? "true" : "false"); });
      el.querySelector(".spot-n").textContent = L({ en: "Marked: ", ar: "المعلَّم: ", id: "Ditandai: " }) + ids().length;
      listeners.forEach(function (f) { f(api.state()); });
    }
    var api = {
      el: el,
      state: function () { return { marked: ids() }; },
      set: function (list) { marked = {}; (list || []).forEach(function (id) { marked[id] = true; }); changed(); },
      onChange: function (f) { listeners.push(f); }
    };
    changed();
    return api;
  }

  /* =====================================================================
     Put steps in order
     ===================================================================== */
  function order(el, opts) {
    var byId = {}; opts.items.forEach(function (it) { byId[it.id] = it; });
    var list = (opts.start || opts.items.map(function (it) { return it.id; })).slice(), listeners = [], moved = null;
    var ol = document.createElement("ol");
    ol.className = "order";
    el.appendChild(ol);
    function draw() {
      ol.innerHTML = "";
      list.forEach(function (id, i) {
        var li = document.createElement("li");
        if (id === moved) li.className = "moved";
        li.innerHTML = '<span class="txt"></span><span class="mv"><button type="button" data-d="-1">▲</button><button type="button" data-d="1">▼</button></span>';
        li.querySelector(".txt").innerHTML = L(byId[id].text);
        var up = li.querySelector('[data-d="-1"]'), dn = li.querySelector('[data-d="1"]');
        up.setAttribute("aria-label", L({ en: "Move up", ar: "انقل للأعلى", id: "Naikkan" })); dn.setAttribute("aria-label", L({ en: "Move down", ar: "انقل للأسفل", id: "Turunkan" }));
        up.disabled = i === 0; dn.disabled = i === list.length - 1;
        [up, dn].forEach(function (b) {
          b.addEventListener("click", function () {
            var d = +b.getAttribute("data-d"), j = i + d;
            if (j < 0 || j >= list.length) return;
            var t = list[i]; list[i] = list[j]; list[j] = t; moved = id;
            draw();
            var again = ol.children[j] && ol.children[j].querySelector('[data-d="' + d + '"]');
            if (again && !again.disabled) again.focus(); else if (ol.children[j]) ol.children[j].querySelector("button:not([disabled])").focus();
            listeners.forEach(function (f) { f(api.state()); });
          });
        });
        ol.appendChild(li);
      });
    }
    var api = {
      el: el,
      state: function () { return { order: list.slice() }; },
      set: function (ids) { list = ids.slice(); draw(); listeners.forEach(function (f) { f(api.state()); }); },
      onChange: function (f) { listeners.push(f); }
    };
    draw();
    return api;
  }

  /* =====================================================================
     Mini SPICE (RC circuits)
     ===================================================================== */
  var SUF = { f: 1e-15, p: 1e-12, n: 1e-9, u: 1e-6, "µ": 1e-6, m: 1e-3, k: 1e3, meg: 1e6, g: 1e9, t: 1e12 };
  function parseSpice(s) {
    if (s === null || s === undefined) return null;
    var m = /^\s*([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)(meg|[fpnuµmkgt])?[a-zΩ]*\s*$/i.exec(String(s));
    if (!m) return null;
    var v = parseFloat(m[1]);
    return m[2] ? v * SUF[m[2].toLowerCase()] : v;
  }
  function args(s) { return s.trim().split(/[\s,]+/).filter(Boolean); }
  function parseSrc(text) {
    var t = String(text || "").trim(), out = { dc: 0, ac: 0, pulse: null, sine: null };
    var pm = /pulse\s*\(([^)]*)\)/i.exec(t), sm = /sine?\s*\(([^)]*)\)/i.exec(t), am = /\bac\s+(\S+)/i.exec(t);
    if (pm) {
      var p = args(pm[1]).map(parseSpice);
      if (p.length < 7 || p.some(function (x) { return x === null; })) return { error: "PULSE needs 7 numbers: PULSE(V1 V2 Tdelay Trise Tfall Ton Tperiod)" };
      out.pulse = p;
    }
    if (sm) {
      var q = args(sm[1]).map(parseSpice);
      if (q.length < 3 || q.some(function (x) { return x === null; })) return { error: "SINE needs at least 3 numbers: SINE(Voffset Vamp Freq)" };
      out.sine = q;
    }
    if (am) { var a = parseSpice(am[1]); if (a === null) return { error: "AC must be followed by a number, like AC 1" }; out.ac = a; }
    var rest = t.replace(/pulse\s*\([^)]*\)/i, "").replace(/sine?\s*\([^)]*\)/i, "").replace(/\bac\s+\S+/i, "").replace(/\bdc\b/i, "").trim();
    if (rest) { var d = parseSpice(rest); if (d === null) return { error: "V1 value not understood: \"" + rest + "\"" }; out.dc = d; }
    return out;
  }
  function vinAt(S, t) {
    if (S.pulse) {
      var p = S.pulse, v1 = p[0], v2 = p[1], td = p[2], tr = Math.max(p[3], 1e-12), tf = Math.max(p[4], 1e-12), ton = p[5], per = p[6];
      if (t < td) return v1;
      var x = per > 0 ? (t - td) % per : t - td;
      if (x < tr) return v1 + (v2 - v1) * x / tr;
      if (x < tr + ton) return v2;
      if (x < tr + ton + tf) return v2 + (v1 - v2) * (x - tr - ton) / tf;
      return v1;
    }
    if (S.sine) { var s = S.sine, f = s[2], tds = s[3] || 0; return s[0] + (t < tds ? 0 : s[1] * Math.sin(2 * Math.PI * f * (t - tds))); }
    return S.dc;
  }
  function parseDirectives(text) {
    var res = { analysis: null, params: {}, step: null, meas: [], four: null, error: null };
    var lines = String(text || "").split(/\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    if (!lines.length) { res.error = "No directive. Add a simulation command, for example .tran 5m"; return res; }
    for (var i = 0; i < lines.length; i++) {
      var l = lines[i].replace(/^;.*/, "");
      if (!l) continue;
      if (l.charAt(0) !== ".") { res.error = "Line \"" + l + "\": a SPICE directive starts with a dot, like .tran"; return res; }
      var w = args(l), cmd = w[0].toLowerCase();
      if (cmd === ".tran") {
        var nums = w.slice(1).filter(function (x) { return !/^(uic|startup|steady|nodiscard)$/i.test(x); }).map(parseSpice);
        if (!nums.length || nums.some(function (x) { return x === null; })) { res.error = ".tran needs a stop time, for example .tran 5m"; return res; }
        var stop = nums.length === 1 ? nums[0] : nums[1], start = nums.length >= 3 ? nums[2] : 0;
        if (!(stop > 0)) { res.error = ".tran stop time must be more than 0"; return res; }
        if (res.analysis) { res.error = "Only one analysis at a time (" + res.analysis.type + " and .tran)"; return res; }
        res.analysis = { type: ".tran", stop: stop, start: start > 0 && start < stop ? start : 0 };
      } else if (cmd === ".ac") {
        var mode = (w[1] || "").toLowerCase(), n = parseSpice(w[2]), f1 = parseSpice(w[3]), f2 = parseSpice(w[4]);
        if (["dec", "oct", "lin"].indexOf(mode) < 0 || n === null || f1 === null || f2 === null) { res.error = ".ac needs 4 values: .ac dec 100 10 100k"; return res; }
        if (!(f1 > 0 && f2 > f1)) { res.error = ".ac: the start frequency must be more than 0 and less than the stop frequency"; return res; }
        if (res.analysis) { res.error = "Only one analysis at a time (" + res.analysis.type + " and .ac)"; return res; }
        res.analysis = { type: ".ac", mode: mode, n: Math.max(1, Math.round(n)), f1: f1, f2: f2 };
      } else if (cmd === ".op") {
        if (res.analysis) { res.error = "Only one analysis at a time"; return res; }
        res.analysis = { type: ".op" };
      } else if (cmd === ".param") {
        var pm = /^\.param\s+(\w+)\s*=?\s*(\S+)$/i.exec(l);
        if (!pm || parseSpice(pm[2]) === null) { res.error = ".param needs a name and a value: .param R=1k"; return res; }
        res.params[pm[1].toLowerCase()] = parseSpice(pm[2]);
      } else if (cmd === ".step") {
        var sm = /^\.step\s+param\s+(\w+)\s+(list\s+)?(.+)$/i.exec(l);
        if (!sm) { res.error = ".step: write .step param R list 1k 2k 4.7k"; return res; }
        var vals = args(sm[3]).map(parseSpice);
        if (vals.some(function (x) { return x === null; })) { res.error = ".step: a value is not a number"; return res; }
        if (!sm[2]) {
          if (vals.length !== 3 || vals[2] <= 0 || vals[1] < vals[0]) { res.error = ".step: write start stop step, or use list"; return res; }
          var a = [], x; for (x = vals[0]; x <= vals[1] * (1 + 1e-9) && a.length < 12; x += vals[2]) a.push(x); vals = a;
        }
        if (vals.length > 8) vals = vals.slice(0, 8);
        res.step = { name: sm[1].toLowerCase(), vals: vals };
      } else if (cmd === ".meas" || cmd === ".measure") {
        var mm = /^\.meas(?:ure)?\s+(tran|ac)\s+(\w+)\s+(.+)$/i.exec(l);
        if (!mm) { res.error = ".meas: write .meas tran NAME MAX V(out)"; return res; }
        var body = mm[3].trim(), q = { kind: mm[1].toLowerCase(), name: mm[2], src: l }, k;
        if ((k = /^(max|min|pp|avg|rms)\s+(?:mag\()?v\((\w+)\)\)?$/i.exec(body))) { q.fn = k[1].toLowerCase(); q.node = k[2].toLowerCase(); }
        else if ((k = /^find\s+(?:mag\()?v\((\w+)\)\)?\s+at\s*=?\s*(\S+)$/i.exec(body)) && parseSpice(k[2]) !== null) { q.fn = "find"; q.node = k[1].toLowerCase(); q.at = parseSpice(k[2]); }
        else if ((k = /^when\s+(?:mag\()?v\((\w+)\)\)?\s*=\s*(\S+)$/i.exec(body)) && parseSpice(k[2]) !== null) { q.fn = "when"; q.node = k[1].toLowerCase(); q.val = parseSpice(k[2]); }
        else { res.error = ".meas " + mm[2] + ": not understood. Use MAX, MIN, PP, AVG, RMS, FIND V(out) AT 1m, or WHEN V(out)=2.5"; return res; }
        if (["in", "out"].indexOf(q.node) < 0) { res.error = ".meas " + mm[2] + ": node V(" + q.node + ") does not exist. The nodes are in and out."; return res; }
        res.meas.push(q);
      } else if (cmd === ".four") {
        var fm = /^\.four\s+(\S+)\s+(?:\d+\s+)?v\((\w+)\)$/i.exec(l);
        if (!fm || parseSpice(fm[1]) === null) { res.error = ".four: write .four 1k V(out)"; return res; }
        res.four = { f: parseSpice(fm[1]), node: fm[2].toLowerCase() };
      } else if (cmd === ".end" || cmd === ".backanno") {
      } else { res.error = "Unknown directive " + w[0] + ". This page knows .tran .ac .op .param .step .meas .four"; return res; }
    }
    if (!res.analysis) res.error = "No analysis. Add .tran, .ac or .op";
    return res;
  }

  function spice(el, opts) {
    var kind = opts.kind || "rc-low", st = { src: "", R: "", C: "", dir: "" }, lock = opts.lock || [], listeners = [];
    var s0 = opts.start || {};
    st.src = s0.src || "PULSE(0 5 0 1u 1u 0.5m 1m)"; st.R = s0.R || "1k"; st.C = s0.C || "100n"; st.dir = s0.dir || "";
    var result = null, cursorX = null, runs = 0, showIn = opts.showIn !== false;
    el.classList.add("spice");
    el.innerHTML =
      (opts.sch || "") +
      '<div class="sp-grid">' +
        '<label><span>V1</span><input data-k="src" spellcheck="false" autocomplete="off"></label>' +
        '<label><span>R1</span><input data-k="R" spellcheck="false" autocomplete="off"></label>' +
        '<label><span>C1</span><input data-k="C" spellcheck="false" autocomplete="off"></label>' +
      "</div>" +
      '<label><span>' + esc(L({ en: "SPICE directive (one per line)", ar: "أمر SPICE (أمر في كل سطر)", id: "SPICE directive (satu per baris)" })) + '</span><textarea data-k="dir" spellcheck="false" autocomplete="off"></textarea></label>' +
      '<div class="lab-row"><button type="button" class="btn go sp-run">▶ Run</button>' +
        (kind ? '<label style="flex-direction:row;align-items:center;gap:6px"><input type="checkbox" class="sp-in"' + (showIn ? " checked" : "") + '> <span>' + esc(L({ en: "show V(in)", ar: "اعرض V(in)", id: "tampilkan V(in)" })) + "</span></label>" : "") + "</div>" +
      '<svg class="sp-plot" viewBox="0 0 640 300" tabindex="0" role="img"></svg>' +
      '<p class="sp-read"></p>' +
      '<div class="sp-log" aria-live="polite"></div>';
    var plot = el.querySelector(".sp-plot");
    plot.setAttribute("aria-label", L({ en: "Plot. Click or use the arrow keys to move the cursor.", ar: "الرسم. انقر أو استخدم الأسهم لتحريك المؤشر.", id: "Grafik. Klik atau pakai tombol panah untuk menggeser cursor." }));
    el.querySelectorAll("[data-k]").forEach(function (inp) {
      var k = inp.getAttribute("data-k");
      inp.value = st[k];
      if (lock.indexOf(k) >= 0) inp.readOnly = true;
      inp.addEventListener("input", function () { st[k] = inp.value; result = null; draw(); emit(); });
    });
    var cb = el.querySelector(".sp-in"); if (cb) cb.addEventListener("change", function () { showIn = cb.checked; draw(); });
    el.querySelector(".sp-run").addEventListener("click", function () { run(); });

    function compVal(text, params, name) {
      var t = String(text || "").trim(), m = /^\{\s*(\w+)\s*\}$/.exec(t);
      if (m) { var k = m[1].toLowerCase(); if (params[k] === undefined) return { error: name + " uses {" + m[1] + "} but no .param or .step gives " + m[1] + " a value" }; return { v: params[k] }; }
      var v = parseSpice(t);
      if (v === null || !(v > 0)) return { error: name + " value not understood: \"" + t + "\". Write for example 1k or 100n" };
      return { v: v };
    }
    function simTran(S, R, C, an) {
      var tau = R * C, T = an.stop, N = 6000, dt = T / N, sub = Math.min(20, Math.max(1, Math.ceil(dt / (tau / 10)))), h = dt / sub;
      var vc = vinAt(S, 0), xs = [], vin = [], vout = [], t = 0;
      for (var i = 0; i <= N; i++) {
        var vi = vinAt(S, t);
        if (t >= an.start - 1e-15) { xs.push(t); vin.push(vi); vout.push(kind === "rc-high" ? vi - vc : vc); }
        for (var j = 0; j < sub && i < N; j++) { var vm = vinAt(S, t + h / 2); vc = vm + (vc - vm) * Math.exp(-h / tau); t += h; }
      }
      return { x: xs, yin: vin, y: vout };
    }
    function simAc(S, R, C, an) {
      var xs = [], y = [], ph = [], f, n;
      if (an.mode === "lin") { n = an.n; for (var i = 0; i < n; i++) xs.push(an.f1 + (an.f2 - an.f1) * i / Math.max(1, n - 1)); }
      else { var per = an.mode === "dec" ? 10 : 2, cnt = Math.ceil(Math.log(an.f2 / an.f1) / Math.log(per) * an.n); for (var k = 0; k <= cnt; k++) { f = an.f1 * Math.pow(per, k / an.n); if (f > an.f2 * 1.0001) break; xs.push(f); } }
      xs.forEach(function (fr) {
        var w = 2 * Math.PI * fr * R * C, mag = kind === "rc-high" ? w / Math.sqrt(1 + w * w) : 1 / Math.sqrt(1 + w * w);
        mag *= S.ac;
        y.push(mag > 0 ? 20 * Math.log10(mag) : -200);
        ph.push((kind === "rc-high" ? 90 : 0) - Math.atan(w) * 180 / Math.PI);
      });
      return { x: xs, y: y, ph: ph };
    }
    function measure(q, tr, an) {
      var ys = an.type === ".ac" ? tr.y.map(function (d) { return Math.pow(10, d / 20); }) : (q.node === "in" ? tr.yin : tr.y), xs = tr.x, i;
      if (q.fn === "max") return Math.max.apply(null, ys);
      if (q.fn === "min") return Math.min.apply(null, ys);
      if (q.fn === "pp") return Math.max.apply(null, ys) - Math.min.apply(null, ys);
      if (q.fn === "avg" || q.fn === "rms") {
        var s = 0, s2 = 0, tt = 0;
        for (i = 1; i < xs.length; i++) { var d = xs[i] - xs[i - 1], m = (ys[i] + ys[i - 1]) / 2; s += m * d; s2 += m * m * d; tt += d; }
        return q.fn === "avg" ? s / tt : Math.sqrt(s2 / tt);
      }
      if (q.fn === "find") { return interp(xs, ys, q.at); }
      if (q.fn === "when") {
        for (i = 1; i < xs.length; i++) {
          var a = ys[i - 1] - q.val, b = ys[i] - q.val;
          if (a === 0) return xs[i - 1];
          if (a * b < 0) return xs[i - 1] + (xs[i] - xs[i - 1]) * a / (a - b);
        }
        return null;
      }
      return null;
    }
    function interp(xs, ys, x) {
      if (x < xs[0] || x > xs[xs.length - 1]) return null;
      var lo = 0, hi = xs.length - 1;
      while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (xs[mid] <= x) lo = mid; else hi = mid; }
      var f = xs[hi] === xs[lo] ? 0 : (x - xs[lo]) / (xs[hi] - xs[lo]);
      return ys[lo] + (ys[hi] - ys[lo]) * f;
    }
    function fourier(tr, f0, node) {
      var T = 1 / f0, xs = tr.x, ys = node === "in" ? tr.yin : tr.y, tEnd = xs[xs.length - 1], t0 = tEnd - T;
      if (t0 < xs[0]) return { error: ".four needs at least one full period: make .tran longer" };
      var M = 2048, h = [], dc = 0;
      for (var n = 0; n <= 9; n++) {
        var re = 0, im = 0;
        for (var k = 0; k < M; k++) { var t = t0 + T * k / M, v = interp(xs, ys, t); re += v * Math.cos(2 * Math.PI * n * k / M); im += v * Math.sin(2 * Math.PI * n * k / M); }
        if (n === 0) dc = re / M; else h.push(2 * Math.sqrt(re * re + im * im) / M);
      }
      var sq = 0; for (var j = 1; j < h.length; j++) sq += h[j] * h[j];
      return { dc: dc, h: h, thd: h[0] > 0 ? Math.sqrt(sq) / h[0] * 100 : null };
    }
    function run() {
      runs++;
      result = { error: null, warn: null, traces: [], meas: {}, four: null, analysis: null, stepVals: null };
      var P = parseDirectives(st.dir);
      if (P.error) { result.error = P.error; finish(); return; }
      var S = parseSrc(st.src);
      if (S.error) { result.error = S.error; finish(); return; }
      result.analysis = P.analysis;
      var steps = P.step ? P.step.vals : [null];
      result.stepVals = P.step ? P.step.vals.slice() : null;
      for (var i = 0; i < steps.length; i++) {
        var params = {}; Object.keys(P.params).forEach(function (k) { params[k] = P.params[k]; });
        if (P.step) params[P.step.name] = steps[i];
        var R = compVal(st.R, params, "R1"), C = compVal(st.C, params, "C1");
        if (R.error || C.error) { result.error = R.error || C.error; finish(); return; }
        var tr;
        if (P.analysis.type === ".tran") tr = simTran(S, R.v, C.v, P.analysis);
        else if (P.analysis.type === ".ac") { tr = simAc(S, R.v, C.v, P.analysis); if (!S.ac) result.warn = "V1 has no AC value, so every point is 0 (−∞ dB). For .ac, write AC 1 in V1."; }
        else tr = { op: kind === "rc-high" ? 0 : S.dc, opIn: S.dc };
        tr.R = R.v; tr.C = C.v;
        result.traces.push(tr);
      }
      if (P.analysis.type !== ".op") {
        P.meas.forEach(function (q) {
          if ((q.kind === "tran") !== (P.analysis.type === ".tran")) { result.meas[q.name.toLowerCase()] = { v: null, why: "skipped: this .meas is for ." + q.kind }; return; }
          var v = measure(q, result.traces[0], P.analysis);
          result.meas[q.name.toLowerCase()] = { v: v, src: q, all: result.traces.map(function (t) { return measure(q, t, P.analysis); }) };
        });
        if (P.four) {
          if (P.analysis.type !== ".tran") result.four = { error: ".four only works with .tran" };
          else { result.four = fourier(result.traces[0], P.four.f, P.four.node); result.fourF = P.four.f; }
        }
      }
      if (cursorX === null || !inRange(cursorX)) cursorX = defaultCursor();
      finish();
    }
    function inRange(x) { if (!result || !result.traces.length || !result.traces[0].x) return false; var xs = result.traces[0].x; return x >= xs[0] && x <= xs[xs.length - 1]; }
    function defaultCursor() { var xs = result.traces[0].x; if (!xs) return null; return result.analysis.type === ".ac" ? Math.sqrt(xs[0] * xs[xs.length - 1]) : xs[0] + (xs[xs.length - 1] - xs[0]) / 2; }
    function finish() { draw(); emit(); }
    function emit() { listeners.forEach(function (f) { f(api.state()); }); }

    /* plot */
    var PL = 58, PR = 12, PT = 14, PB = 36, W = 640, H = 300;
    function nice(lo, hi) {
      if (hi - lo < 1e-12) { hi = lo + 1; lo = lo - 1; }
      var span = hi - lo, step = Math.pow(10, Math.floor(Math.log10(span / 5))), e = span / 5 / step;
      step *= e > 5 ? 10 : e > 2 ? 5 : e > 1 ? 2 : 1;
      return { lo: Math.floor(lo / step) * step, hi: Math.ceil(hi / step) * step, step: step };
    }
    var COLORS = ["#9ECE6A", "#F5D90A", "#FF9E64", "#BB9AF7", "#F7768E", "#2AC3DE", "#E0AF68", "#C0CAF5"];
    var geo = null;
    function draw() {
      var s = "", read = el.querySelector(".sp-read"), log = el.querySelector(".sp-log");
      el.querySelectorAll(".sp-v").forEach(function (t) { var k = t.getAttribute("data-for"); t.textContent = k === "V1" ? st.src : st[k]; });
      geo = null;
      if (!result) { plot.innerHTML = '<rect width="640" height="300" fill="#0F1722"/><text x="320" y="156" fill="#8B98A9" font-size="16" text-anchor="middle" font-family="Lexend, sans-serif">' + esc(L({ en: "Press ▶ Run", ar: "اضغط ▶ Run", id: "Tekan ▶ Run" })) + "</text>"; read.textContent = ""; log.textContent = ""; log.className = "sp-log"; return; }
      if (result.error) { plot.innerHTML = '<rect width="640" height="300" fill="#0F1722"/><text x="320" y="156" fill="#F7768E" font-size="16" text-anchor="middle" font-family="Lexend, sans-serif">Error</text>'; read.textContent = ""; log.textContent = "Error: " + result.error; log.className = "sp-log bad"; return; }
      var an = result.analysis, lines = [];
      if (an.type === ".op") {
        var t0 = result.traces[0];
        plot.innerHTML = '<rect width="640" height="300" fill="#0F1722"/><g font-family="Consolas, monospace" font-size="18" fill="#E6EDF3"><text x="40" y="60">--- Operating Point ---</text><text x="40" y="110">V(in):   ' + t0.opIn.toFixed(4) + ' V</text><text x="40" y="150">V(out):  ' + t0.op.toFixed(4) + ' V</text><text x="40" y="190">I(R1):   ' + eng((t0.opIn - (kind === "rc-high" ? t0.opIn : t0.op)) / t0.R, "A") + "</text></g>";
        read.textContent = "V(out) = " + t0.op.toFixed(4) + " V"; log.textContent = "Operating point done."; log.className = "sp-log"; return;
      }
      var tr0 = result.traces[0], xs = tr0.x, isAc = an.type === ".ac";
      var x0 = xs[0], x1 = xs[xs.length - 1], lx = function (x) { return isAc ? Math.log10(x) : x; };
      var ymin = Infinity, ymax = -Infinity;
      result.traces.forEach(function (t) { t.y.forEach(function (v) { if (v > -150) { ymin = Math.min(ymin, v); ymax = Math.max(ymax, v); } }); if (!isAc && showIn) t.yin.forEach(function (v) { ymin = Math.min(ymin, v); ymax = Math.max(ymax, v); }); });
      if (!isFinite(ymin)) { ymin = -100; ymax = 0; }
      if (isAc) { ymax = Math.max(ymax, 0); ymin = Math.min(ymin, ymax - 20); }
      var pad = (ymax - ymin) * 0.06 || 0.5, ny = nice(ymin - pad, ymax + pad);
      var X = function (x) { return PL + (lx(x) - lx(x0)) / (lx(x1) - lx(x0) || 1) * (W - PL - PR); };
      var Y = function (v) { return PT + (ny.hi - Math.max(v, ny.lo)) / (ny.hi - ny.lo) * (H - PT - PB); };
      geo = { X: X, x0: x0, x1: x1, isAc: isAc };
      s += '<rect width="640" height="300" fill="#0F1722"/>';
      s += '<g stroke="#2B3A4E" stroke-width="1">';
      for (var v = ny.lo; v <= ny.hi + ny.step / 2; v += ny.step) s += '<path d="M' + PL + " " + Y(v).toFixed(1) + " H" + (W - PR) + '"/>';
      var xt = [];
      if (isAc) { for (var e = Math.floor(Math.log10(x0)); e <= Math.ceil(Math.log10(x1)); e++) { var f = Math.pow(10, e); if (f >= x0 * 0.999 && f <= x1 * 1.001) xt.push(f); } }
      else { var nx = nice(0, x1 - x0); for (var k = 0; k <= 10; k++) { var tx = x0 + k * nx.step; if (tx <= x1 * 1.0001) xt.push(tx); } }
      xt.forEach(function (x) { s += '<path d="M' + X(x).toFixed(1) + " " + PT + " V" + (H - PB) + '"/>'; });
      s += "</g>";
      s += '<g font-family="Consolas, monospace" font-size="11" fill="#9AA7B8">';
      for (v = ny.lo; v <= ny.hi + ny.step / 2; v += ny.step) s += '<text x="' + (PL - 6) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end">' + (isAc ? Math.round(v) + "dB" : eng(Math.abs(v) < 1e-12 ? 0 : v, "V", 3).replace(" ", "")) + "</text>";
      xt.forEach(function (x) { s += '<text x="' + X(x).toFixed(1) + '" y="' + (H - PB + 16) + '" text-anchor="middle">' + eng(x, isAc ? "Hz" : "s", 3).replace(" ", "") + "</text>"; });
      s += "</g>";
      function path(xa, ya) { var d = ""; for (var i = 0; i < xa.length; i++) d += (i ? "L" : "M") + X(xa[i]).toFixed(1) + " " + Y(ya[i]).toFixed(1); return d; }
      if (!isAc && showIn) s += '<path d="' + path(tr0.x, tr0.yin) + '" stroke="#7DCFFF" stroke-width="1.6" fill="none" opacity="0.8"/>';
      result.traces.forEach(function (t, i) { s += '<path d="' + path(t.x, t.y) + '" stroke="' + COLORS[i % COLORS.length] + '" stroke-width="2.2" fill="none"/>'; });
      s += '<g font-family="Consolas, monospace" font-size="12" font-weight="700">';
      if (!isAc && showIn) s += '<text x="' + (PL + 8) + '" y="' + (PT + 14) + '" fill="#7DCFFF">V(in)</text>';
      s += '<text x="' + (PL + (showIn && !isAc ? 62 : 8)) + '" y="' + (PT + 14) + '" fill="#9ECE6A">V(out)' + (isAc ? " dB" : "") + "</text></g>";
      var ys = [];
      if (cursorX !== null && inRange(cursorX)) {
        var cx = X(cursorX);
        s += '<path d="M' + cx.toFixed(1) + " " + PT + " V" + (H - PB) + '" stroke="#E6EDF3" stroke-width="1.5" stroke-dasharray="5 4"/>';
        result.traces.forEach(function (t, i) { var yv = interp(t.x, t.y, cursorX); ys.push(yv); s += '<circle cx="' + cx.toFixed(1) + '" cy="' + Y(yv).toFixed(1) + '" r="5" fill="none" stroke="' + COLORS[i % COLORS.length] + '" stroke-width="2"/>'; });
        read.textContent = (isAc ? "f = " + eng(cursorX, "Hz", 4) : "t = " + eng(cursorX, "s", 4)) + "   " + ys.map(function (y, i) { return (result.stepVals ? "[" + eng(result.stepVals[i], "", 3).trim() + "] " : "") + "V(out) = " + (isAc ? y.toFixed(2) + " dB" : eng(y, "V", 4)); }).join("   ") +
          (isAc ? "   phase " + interp(tr0.x, tr0.ph, cursorX).toFixed(1) + "°" : "");
      } else read.textContent = "";
      plot.innerHTML = s;
      lines.push(an.type + " done" + (result.stepVals ? " (" + result.stepVals.length + " steps)" : "") + ".");
      if (result.warn) lines.push("Warning: " + result.warn);
      Object.keys(result.meas).forEach(function (k) {
        var m = result.meas[k];
        if (m.why) { lines.push(k + ": " + m.why); return; }
        var unit = m.src.fn === "when" ? (isAc ? "Hz" : "s") : (isAc ? "" : "V");
        lines.push(k + ": " + (m.src.fn === "when" ? (isAc ? "f" : "t") + "=" : "") + (m.v === null ? "FAILED (not found in this run)" : (m.all.length > 1 ? m.all.map(function (x) { return x === null ? "?" : eng(x, unit, 4); }).join(" | ") : eng(m.v, unit, 4))));
      });
      if (result.four) {
        if (result.four.error) lines.push("Error: " + result.four.error);
        else lines.push("Fourier of V(out), f0 = " + eng(result.fourF, "Hz", 4) + "\n" + result.four.h.map(function (a, i) { return "  harmonic " + (i + 1) + ": " + eng(a, "V", 4); }).join("\n") + "\nTotal Harmonic Distortion: " + (result.four.thd === null ? "?" : result.four.thd.toFixed(2) + "%"));
      }
      log.textContent = lines.join("\n"); log.className = "sp-log" + (result.warn ? " bad" : "");
    }
    function setCursorFromEvent(e) {
      if (!geo) return;
      var p = svgPoint(plot, e), f = Math.max(0, Math.min(1, (p.x - PL) / (W - PL - PR)));
      cursorX = geo.isAc ? Math.pow(10, Math.log10(geo.x0) + f * (Math.log10(geo.x1) - Math.log10(geo.x0))) : geo.x0 + f * (geo.x1 - geo.x0);
      draw(); emit();
    }
    var dragging = false;
    plot.addEventListener("pointerdown", function (e) { dragging = true; try { plot.setPointerCapture(e.pointerId); } catch (x) {} setCursorFromEvent(e); });
    plot.addEventListener("pointermove", function (e) { if (dragging) setCursorFromEvent(e); });
    plot.addEventListener("pointerup", function () { dragging = false; });
    plot.addEventListener("keydown", function (e) {
      if (!geo || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
      e.preventDefault();
      var d = (e.key === "ArrowRight" ? 1 : -1) / (e.shiftKey ? 20 : 200);
      if (geo.isAc) cursorX = Math.pow(10, Math.max(Math.log10(geo.x0), Math.min(Math.log10(geo.x1), Math.log10(cursorX) + d * (Math.log10(geo.x1) - Math.log10(geo.x0)))));
      else cursorX = Math.max(geo.x0, Math.min(geo.x1, cursorX + d * (geo.x1 - geo.x0)));
      draw(); emit();
    });

    var api = {
      el: el,
      state: function () {
        var r = result, ys = [];
        if (r && !r.error && r.traces.length && r.traces[0].x && cursorX !== null && inRange(cursorX)) ys = r.traces.map(function (t) { return interp(t.x, t.y, cursorX); });
        var meas = {}; if (r && r.meas) Object.keys(r.meas).forEach(function (k) { meas[k] = r.meas[k].v; });
        var Rv = parseSpice(st.R), Cv = parseSpice(st.C);
        return {
          src: st.src, R: st.R, C: st.C, dir: st.dir, ran: !!(r && !r.error), runs: runs,
          analysis: r && r.analysis ? r.analysis : null, error: r ? r.error : null, warn: r ? r.warn : null,
          meas: meas, four: r ? r.four : null, steps: r ? r.stepVals : null, op: r && r.traces.length && r.traces[0].op !== undefined ? r.traces[0].op : null,
          cursor: { x: cursorX, ys: ys }, tau: Rv && Cv ? Rv * Cv : null, fc: Rv && Cv ? 1 / (2 * Math.PI * Rv * Cv) : null,
          src0: parseSrc(st.src)
        };
      },
      set: function (o) {
        ["src", "R", "C", "dir"].forEach(function (k) { if (o[k] !== undefined) { st[k] = o[k]; var inp = el.querySelector('[data-k="' + k + '"]'); if (inp) inp.value = o[k]; result = null; } });
        if (o.run) run();
        if (o.cursor !== undefined) { cursorX = o.cursor; draw(); emit(); }
        if (!o.run && o.cursor === undefined) { draw(); emit(); }
      },
      run: run,
      onChange: function (f) { listeners.push(f); }
    };
    draw();
    return api;
  }


  /* =====================================================================
     Explore a picture: click a part, read about it (texts in three languages)
     ===================================================================== */
  function explore(el, opts) {
    el.classList.add("explore");
    if (opts.wide) el.classList.add("wide");
    el.innerHTML = '<div class="ex-pic">' + opts.svg + '</div><div class="info"><h4></h4><p class="hint"></p></div>';
    var svg = el.querySelector("svg"), info = el.querySelector(".info");
    svg.style.cssText = "display:block;width:100%;height:auto;background:#fff;border:1px solid var(--line);border-radius:12px;direction:ltr";
    info.querySelector("h4").textContent = L(opts.title || { en: "Click a part", ar: "انقر على جزء", id: "Klik satu bagian" });
    info.querySelector(".hint").innerHTML = L(opts.hint || { en: "Click or tap a part of the picture to read about it.", ar: "انقر على جزء من الصورة لتقرأ عنه.", id: "Klik atau sentuh bagian gambar untuk membaca penjelasannya." });
    var layer = document.createElementNS(NS, "g"), seen = {};
    svg.appendChild(layer);
    opts.regions.forEach(function (r) {
      var g = document.createElementNS(NS, "g"), ring;
      g.setAttribute("class", "hs"); g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); g.setAttribute("aria-label", L(r.title));
      if (r.rect) { ring = document.createElementNS(NS, "rect"); ring.setAttribute("x", r.rect[0]); ring.setAttribute("y", r.rect[1]); ring.setAttribute("width", r.rect[2]); ring.setAttribute("height", r.rect[3]); ring.setAttribute("rx", 8); }
      else { ring = document.createElementNS(NS, "circle"); ring.setAttribute("cx", r.x); ring.setAttribute("cy", r.y); ring.setAttribute("r", r.r || 22); }
      ring.setAttribute("class", "ring");
      g.appendChild(ring);
      function pick() {
        layer.querySelectorAll(".hs").forEach(function (o) { o.classList.remove("on"); });
        g.classList.add("on"); seen[r.id] = true;
        info.innerHTML = "<h4></h4>";
        info.querySelector("h4").textContent = L(r.title);
        String(L(r.text)).split("|").forEach(function (line) { var p = document.createElement("p"); p.innerHTML = line; info.appendChild(p); });
        if (window.I18N && window.I18N.lang === "ar") window.I18N.isolate(info);
        if (opts.onPick) opts.onPick(r.id, Object.keys(seen));
      }
      g.addEventListener("click", pick);
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
      layer.appendChild(g);
    });
    return { el: el, seen: function () { return Object.keys(seen); } };
  }

  /* =====================================================================
     Print one job sheet
     ===================================================================== */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".print-sheet");
    if (!b) return;
    var sheet = b.closest(".jobsheet");
    if (!sheet) return;
    var root = document.getElementById("print-root");
    if (!root) { root = document.createElement("div"); root.id = "print-root"; document.body.appendChild(root); }
    root.innerHTML = "";
    var c = sheet.cloneNode(true);
    c.querySelectorAll("[id]").forEach(function (n) { n.removeAttribute("id"); });
    root.appendChild(c);
    document.body.classList.add("printing");
    var done = function () { document.body.classList.remove("printing"); root.innerHTML = ""; window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done);
    window.print();
    setTimeout(done, 1500);
  });

  window.Practice = { explore: explore, spot: spot, order: order, spice: spice, parseSpice: parseSpice, parseSrc: parseSrc, eng: eng };
})();
