/* Training board FB-1, used in the Circuit design, Assembly and Fault finding courses.
   9 V in -> D1 (protection diode) -> U1 78L05 (5 V regulator) -> C1 100 nF, divider R1/R2 (TP4), LED D2 with R3.
   Test points TP1..TP5 and GND, measured with Instr.dmm (instruments.js).

   FB1.svg({ id })                    -> the schematic as an SVG string (test points are g.tp[data-tp])
   FB1.board(el, { fault, faults, random, values, look })   -> api
       api.state() -> { fault, power, log: [text], seen: { "V:TP3": 5.0, "R:TP3-GND": 0.2, ... }, values, dmm }
       api.setFault(id), api.newFault(), api.setValues({ R1, R2, R3 }), api.dmm (the meter api)
   FB1.FAULTS   list of { id, part, type }        FB1.expected(values) -> { TP1..TP5, iLed } */
(function () {
  "use strict";
  function L(x) { return window.I18N ? window.I18N.t(x) : (x && typeof x === "object" && x.en !== undefined ? x.en : x); }
  var FAULTS = [
    { id: "d1open", part: "D1", type: "open" },
    { id: "u1dead", part: "U1", type: "dead" },
    { id: "c1short", part: "C1", type: "short" },
    { id: "r1wrong", part: "R1", type: "value" },
    { id: "r2open", part: "R2", type: "open" },
    { id: "r3open", part: "R3", type: "open" },
    { id: "d2rev", part: "D2", type: "reversed" }
  ];
  var DEF = { R1: 10000, R2: 10000, R3: 330 };
  function ledV(r3, vs) {
    var i = 0, vf = 1.85;
    for (var k = 0; k < 20; k++) { i = Math.max(0, (vs - vf) / r3); vf = 1.8 + 0.015 * i * 1000; if (vf > 2.4) vf = 2.4; }
    return { vf: vf, i: i };
  }
  function expected(values) {
    var v = values || DEF, led = ledV(v.R3, 5);
    return { TP1: 9, TP2: 8.3, TP3: 5, TP4: 5 * v.R2 / (v.R1 + v.R2), TP5: led.vf, iLed: led.i };
  }
  function par(a, b) { return a === Infinity ? b : b === Infinity ? a : a * b / (a + b); }
  /* the numbers the meter sees, for one fault */
  function circuit(fault, values) {
    var v = { R1: values.R1, R2: values.R2, R3: values.R3 };
    if (fault === "r1wrong") v.R1 = 100000;
    if (fault === "r2open") v.R2 = Infinity;
    if (fault === "r3open") v.R3 = Infinity;
    var C = { v: { GND: 0, TP1: 9 }, r: [], d: [], same: [] };
    var supply = !(fault === "d1open"), reg = supply && fault !== "u1dead" && fault !== "c1short";
    C.v.TP2 = !supply ? 0 : fault === "c1short" ? 8.21 : fault === "u1dead" ? 8.42 : 8.3;
    var vcc = reg ? 5 : 0;
    C.v.TP3 = vcc;
    if (v.R2 === Infinity) C.v.TP4 = vcc * 0.999;
    else C.v.TP4 = vcc * v.R2 / (v.R1 + v.R2);
    if (fault === "d2rev") C.v.TP5 = vcc;
    else if (v.R3 === Infinity || !vcc) C.v.TP5 = 0;
    else C.v.TP5 = ledV(v.R3, vcc).vf;
    Object.keys(C.v).forEach(function (k) { C.v[k] = Math.round(C.v[k] * 1000) / 1000; });
    /* power off: resistance between points (simplified, the LED and U1 do not conduct at the meter's test voltage) */
    var r12 = v.R1 + v.R2;
    if (fault === "c1short") C.same.push(["TP3", "GND"]);
    else if (r12 !== Infinity) C.r.push(["TP3", "GND", r12 * 0.992]);
    if (v.R2 !== Infinity) C.r.push(["TP4", "GND", fault === "c1short" ? par(v.R2, v.R1) : v.R2 * 0.996]);
    else if (fault === "c1short") C.r.push(["TP4", "GND", v.R1]);
    if (v.R2 !== Infinity || fault === "c1short") C.r.push(["TP3", "TP4", fault === "c1short" ? par(v.R1, v.R2) : v.R1 * 0.996]);
    if (v.R3 !== Infinity) C.r.push(["TP3", "TP5", v.R3]);
    if (fault !== "d1open") C.d.push(["TP1", "TP2", 0.598]);
    if (fault !== "d2rev") C.d.push(["TP5", "GND", 1.79]); else C.d.push(["GND", "TP5", 1.79]);
    C.lit = !!vcc && v.R3 !== Infinity && fault !== "d2rev";
    C.canPower = true;
    return C;
  }

  function svg(o) {
    o = o || {};
    var ink = "#1B2A41", w = 'stroke="' + ink + '" stroke-width="3" fill="none"';
    var s = '<svg viewBox="0 0 660 330" xmlns="http://www.w3.org/2000/svg" role="img" class="fb1"' + (o.id ? ' id="' + o.id + '"' : "") +
      ' aria-label="Board FB-1 schematic: 9 V input, D1, regulator U1 78L05, C1, divider R1 R2, LED D2 with R3. Test points TP1 to TP5 and GND."' +
      ' data-label-ar="مخطط اللوحة FB-1: دخل 9 V، و D1، والمنظم U1 78L05، و C1، ومقسم الجهد R1 R2، و LED D2 مع R3. نقاط الاختبار TP1 إلى TP5 و GND."' +
      ' data-label-id="Skema papan FB-1: input 9 V, D1, regulator U1 78L05, C1, pembagi tegangan R1 R2, LED D2 dengan R3. Titik uji TP1 sampai TP5 dan GND.">' +
      '<rect width="660" height="330" fill="#fff"/>' +
      /* wires */
      '<g ' + w + '>' +
        '<path d="M60 80 H104 M156 80 H236 M336 80 H620 M60 280 H620"/>' +
        '<path d="M286 120 V280"/>' +
        '<path d="M410 80 V176 M410 192 V280"/>' +
        '<path d="M490 80 V108 M490 154 V208 M490 254 V280"/>' +
        '<path d="M590 80 V108 M590 154 V202 M590 236 V280"/>' +
      "</g>" +
      '<g fill="' + ink + '"><circle cx="410" cy="80" r="5"/><circle cx="490" cy="80" r="5"/><circle cx="410" cy="280" r="5"/><circle cx="490" cy="280" r="5"/><circle cx="286" cy="280" r="5"/></g>' +
      /* J1 input */
      '<g class="pt" data-part="J1"><rect x="18" y="62" width="26" height="236" rx="4" fill="#F0F2F5" stroke="' + ink + '" stroke-width="2"/><circle cx="31" cy="80" r="7" fill="#fff" stroke="' + ink + '" stroke-width="2.5"/><circle cx="31" cy="280" r="7" fill="#fff" stroke="' + ink + '" stroke-width="2.5"/><path d="M38 80 H60 M38 280 H60" stroke="' + ink + '" stroke-width="3"/>' +
        '<text x="31" y="180" font-size="14" font-weight="800" fill="' + ink + '" text-anchor="middle" transform="rotate(-90 31 180)">J1 · 9 V IN</text></g>' +
      /* D1 */
      '<g class="pt" data-part="D1"><path d="M104 80 H116 M144 80 H156" stroke="' + ink + '" stroke-width="3"/><path d="M116 64 V96 L144 80 Z" fill="#fff" stroke="' + ink + '" stroke-width="3" stroke-linejoin="round"/><path d="M144 64 V96" stroke="' + ink + '" stroke-width="3.5"/>' +
        '<text x="130" y="52" font-size="14" font-weight="700" fill="' + ink + '" text-anchor="middle">D1</text><text x="130" y="118" font-size="12" fill="#4A5A72" text-anchor="middle">1N4001</text></g>' +
      /* U1 */
      '<g class="pt" data-part="U1"><rect x="236" y="56" width="100" height="64" rx="4" fill="#F5F9FD" stroke="' + ink + '" stroke-width="3"/><text x="286" y="84" font-size="14" font-weight="800" fill="' + ink + '" text-anchor="middle">78L05</text>' +
        '<g font-size="10" fill="#4A5A72"><text x="242" y="100">IN</text><text x="330" y="100" text-anchor="end">OUT</text><text x="286" y="114" text-anchor="middle">GND</text></g><text x="286" y="44" font-size="14" font-weight="700" fill="' + ink + '" text-anchor="middle">U1</text></g>' +
      /* C1 */
      '<g class="pt" data-part="C1"><path d="M390 176 H430 M390 192 H430" stroke="' + ink + '" stroke-width="4"/><text x="380" y="180" font-size="14" font-weight="700" fill="' + ink + '" text-anchor="end">C1</text><text x="380" y="198" font-size="12" fill="#4A5A72" text-anchor="end">100 nF</text></g>' +
      /* R1 R2 (IEC boxes) */
      '<g class="pt" data-part="R1"><rect x="479" y="108" width="22" height="46" rx="2" fill="#F0EAFA" stroke="#7A4BC2" stroke-width="3"/><text x="466" y="126" font-size="14" font-weight="700" fill="' + ink + '" text-anchor="end">R1</text><text class="fb-v" data-r="R1" x="466" y="142" font-size="12" fill="#4A5A72" text-anchor="end">10 kΩ</text></g>' +
      '<g class="pt" data-part="R2"><rect x="479" y="208" width="22" height="46" rx="2" fill="#F0EAFA" stroke="#7A4BC2" stroke-width="3"/><text x="466" y="226" font-size="14" font-weight="700" fill="' + ink + '" text-anchor="end">R2</text><text class="fb-v" data-r="R2" x="466" y="242" font-size="12" fill="#4A5A72" text-anchor="end">10 kΩ</text></g>' +
      '<g class="pt" data-part="R3"><rect x="579" y="108" width="22" height="46" rx="2" fill="#F0EAFA" stroke="#7A4BC2" stroke-width="3"/><text x="610" y="126" font-size="14" font-weight="700" fill="' + ink + '">R3</text><text class="fb-v" data-r="R3" x="610" y="142" font-size="12" fill="#4A5A72">330 Ω</text></g>' +
      /* D2 LED, anode up */
      '<g class="pt" data-part="D2"><circle class="fb-glow" cx="590" cy="218" r="24" fill="#E2412E" opacity="0"/><path class="fb-led" d="M574 202 H606 L590 230 Z" fill="#F2B8B8" stroke="' + ink + '" stroke-width="2.5" stroke-linejoin="round"/><path d="M574 232 H606" stroke="' + ink + '" stroke-width="3.5"/>' +
        '<g stroke="#C62F2F" stroke-width="2" fill="#C62F2F"><path d="M610 208 L626 198"/><path d="M626 198 l-7 1 l4 5 z"/><path d="M612 220 L628 210"/><path d="M628 210 l-7 1 l4 5 z"/></g>' +
        '<text x="566" y="222" font-size="14" font-weight="700" fill="' + ink + '" text-anchor="end">D2</text><text x="566" y="238" font-size="12" fill="#4A5A72" text-anchor="end">red</text></g>' +
      /* net labels */
      '<g font-size="12" font-weight="800" fill="#1E8C5A"><text x="440" y="72">+5V</text><text x="50" y="68">+9V</text><text x="380" y="300">GND</text></g>' +
      /* test points */
      '<g class="tp" data-tp="TP1"><circle cx="80" cy="80" r="9"/></g><g class="tp" data-tp="TP2"><circle cx="200" cy="80" r="9"/></g><g class="tp" data-tp="TP3"><circle cx="370" cy="80" r="9"/></g>' +
      '<g class="tp" data-tp="TP4"><circle cx="490" cy="181" r="9"/></g><g class="tp" data-tp="TP5"><circle cx="590" cy="181" r="9"/></g><g class="tp" data-tp="GND"><circle cx="200" cy="280" r="9"/></g>' +
      '<g font-size="13" font-weight="800" fill="#2563C9"><text x="80" y="108" text-anchor="middle">TP1</text><text x="200" y="108" text-anchor="middle">TP2</text><text x="370" y="108" text-anchor="middle">TP3</text>' +
        '<text x="470" y="186" text-anchor="end">TP4</text><text x="570" y="186" text-anchor="end">TP5</text><text x="200" y="312" text-anchor="middle">GND</text></g>' +
      "</svg>";
    return s;
  }

  var LOOK = {
    none: { en: "Nothing burnt, no bridges. LED D2 is on.", ar: "لا شيء محترق ولا جسور لحام. الـ LED D2 مضاء.", id: "Tidak ada yang gosong, tidak ada jembatan solder. LED D2 menyala." },
    d1open: { en: "Nothing burnt, no bridges. LED D2 is off.", ar: "لا شيء محترق ولا جسور لحام. الـ LED D2 مطفأ.", id: "Tidak ada yang gosong, tidak ada jembatan solder. LED D2 mati." },
    u1dead: { en: "Nothing burnt, no bridges. LED D2 is off.", ar: "لا شيء محترق ولا جسور لحام. الـ LED D2 مطفأ.", id: "Tidak ada yang gosong, tidak ada jembatan solder. LED D2 mati." },
    c1short: { en: "Nothing you can see. LED D2 is off. U1 feels warm.", ar: "لا شيء ظاهر. الـ LED D2 مطفأ. U1 دافئ عند اللمس.", id: "Tidak terlihat apa-apa. LED D2 mati. U1 terasa hangat." },
    r1wrong: { en: "Nothing burnt, no bridges. LED D2 is on.", ar: "لا شيء محترق ولا جسور لحام. الـ LED D2 مضاء.", id: "Tidak ada yang gosong, tidak ada jembatan solder. LED D2 menyala." },
    r2open: { en: "Nothing burnt, no bridges. LED D2 is on.", ar: "لا شيء محترق ولا جسور لحام. الـ LED D2 مضاء.", id: "Tidak ada yang gosong, tidak ada jembatan solder. LED D2 menyala." },
    r3open: { en: "Nothing burnt, no bridges. LED D2 is off.", ar: "لا شيء محترق ولا جسور لحام. الـ LED D2 مطفأ.", id: "Tidak ada yang gosong, tidak ada jembatan solder. LED D2 mati." },
    d2rev: { en: "LED D2 is off. Its flat edge (cathode) is on the other side than the mark printed on the board.", ar: "الـ LED D2 مطفأ. حافته المسطحة (المهبط) في الجهة المعاكسة للعلامة المطبوعة على اللوحة.", id: "LED D2 mati. Sisi datarnya (katoda) ada di sisi yang berlawanan dengan tanda di papan." }
  };

  function board(el, o) {
    o = o || {};
    var values = { R1: DEF.R1, R2: DEF.R2, R3: DEF.R3 };
    if (o.values) Object.keys(o.values).forEach(function (k) { values[k] = o.values[k]; });
    var pool = o.faults || FAULTS.map(function (f) { return f.id; });
    var fault = o.fault || "none";
    if (o.random) fault = pick();
    function pick(not) { var p = pool.filter(function (x) { return x !== not; }); return p[Math.floor(Math.random() * p.length)] || pool[0]; }
    var log = [], seen = {}, lastKey = "";
    var tools = document.createElement("div");
    tools.className = "fb-tools";
    var wrap = document.createElement("div");
    wrap.innerHTML = svg();
    el.appendChild(tools);
    el.appendChild(wrap);
    var C = circuit(fault, values);
    var meter = Instr.dmm(wrap, { circuit: C, mode: o.mode || "vdc", onChange: onMeter });
    meter.set({ power: o.power !== undefined ? o.power : true });
    var logEl = document.createElement("div");
    logEl.className = "fb-log"; logEl.setAttribute("aria-live", "polite");
    el.appendChild(logEl);
    var lookMsg = null;
    if (o.look !== false) {
      var lb = document.createElement("button"); lb.type = "button"; lb.className = "btn fb-look";
      lb.textContent = L({ en: "👁 Look at the board", ar: "👁 انظر إلى اللوحة", id: "👁 Lihat papannya" });
      tools.appendChild(lb);
      lookMsg = document.createElement("span"); lookMsg.className = "fb-lookmsg";
      tools.appendChild(lookMsg);
      lb.addEventListener("click", function () { lookMsg.textContent = L(LOOK[fault] || LOOK.none); seen.look = true; addLog("👁 " + L(LOOK[fault] || LOOK.none)); });
    }
    if (o.random) {
      var nb = document.createElement("button"); nb.type = "button"; nb.className = "btn fb-new";
      nb.textContent = L({ en: "⟲ New faulty board", ar: "⟲ لوحة معطوبة جديدة", id: "⟲ Papan rusak baru" });
      tools.insertBefore(nb, tools.firstChild);
      nb.addEventListener("click", function () { api.setFault(pick(fault)); });
    }
    function addLog(t) { log.push(t); logEl.textContent = log.slice(-8).join("\n"); }
    function onMeter(s) {
      paintLed(s);
      var r = s.reading || {};
      if (!s.red || !s.black || r.value === null || r.value === undefined || (typeof r.value === "number" && isNaN(r.value)) || s.warn) return;
      var key, txt;
      if ((s.mode === "vdc") && s.power && s.socket === "VΩ") { key = "V:" + s.red + "-" + s.black; txt = s.red + " → " + s.black + ": " + r.text + " " + r.unit + "  (V⎓, power ON)"; }
      else if ((s.mode === "ohm" || s.mode === "diode") && !s.power && s.socket === "VΩ") { key = (s.mode === "ohm" ? "R:" : "D:") + s.red + "-" + s.black; txt = s.red + " → " + s.black + ": " + r.text + " " + r.unit + "  (" + (s.mode === "ohm" ? "Ω" : "▷|") + ", power OFF)"; }
      if (!key) return;
      seen[key] = r.value;
      if (key + txt !== lastKey) { lastKey = key + txt; addLog(txt); }
    }
    function paintLed(s) {
      var on = (s ? s.power : meter.state().power) && C.lit, g = wrap.querySelector(".fb-glow"), b = wrap.querySelector(".fb-led");
      if (g) g.setAttribute("opacity", on ? "0.35" : "0");
      if (b) b.setAttribute("fill", on ? "#E2412E" : "#F2B8B8");
    }
    function rebuild() {
      var N = circuit(fault, values);
      Object.keys(C).forEach(function (k) { delete C[k]; });
      Object.keys(N).forEach(function (k) { C[k] = N[k]; });
      log = []; seen = {}; lastKey = ""; logEl.textContent = ""; if (lookMsg) lookMsg.textContent = "";
      meter.set({});
    }
    function labels() {
      wrap.querySelectorAll("text.fb-v").forEach(function (t) { var r = values[t.getAttribute("data-r")]; t.textContent = r >= 1000 ? (r / 1000) + " kΩ" : r + " Ω"; });
    }
    labels();
    function measured(tp, black) { return seen["V:" + tp + "-" + (black || "GND")] !== undefined || (!black && seen["V:GND-" + tp] !== undefined); }
    var api = {
      el: el, dmm: meter,
      state: function () { return { fault: fault, power: meter.state().power, log: log.slice(), seen: JSON.parse(JSON.stringify(seen)), values: JSON.parse(JSON.stringify(values)), lit: C.lit }; },
      measured: measured,
      setFault: function (id) { fault = id; rebuild(); },
      newFault: function () { fault = pick(fault); rebuild(); },
      setValues: function (v) { Object.keys(v).forEach(function (k) { values[k] = v[k]; }); labels(); rebuild(); },
      circuit: function () { return C; }
    };
    paintLed();
    return api;
  }

  window.FB1 = { svg: svg, board: board, FAULTS: FAULTS, expected: expected, circuit: circuit, DEF: DEF };
})();
