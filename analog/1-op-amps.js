/* Analog electronics, module 1 "Op-amps": the op-amp bench (input and output waves) and the checked tasks. */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  var eng = Instr.eng, Q = Bench.checkQ, VMAX = 10.5;

  /* ---------- try it ---------- */
  var MODES = [
    { en: "non-inverting", ar: "غير عاكس", id: "non-inverting" },
    { en: "inverting", ar: "عاكس", id: "inverting" },
    { en: "buffer", ar: "عازل", id: "buffer" },
    { en: "comparator", ar: "مقارن", id: "pembanding" }
  ];
  var box = document.getElementById("opTry");
  var W = 520, H = 240, X0 = 40, X1 = 500, YM = 120, SC = 100 / 12;
  var grid = "";
  [-12, -6, 0, 6, 12].forEach(function (v) { var y = YM - v * SC; grid += '<path d="M' + X0 + " " + y + " H" + X1 + '" stroke="' + (v ? "#E3E8EF" : "#9AA7B8") + '"/><text x="' + (X0 - 6) + '" y="' + (y + 4) + '" font-size="11" fill="#5A6B82" text-anchor="end">' + v + "</text>"; });
  var pic = document.createElement("div");
  pic.innerHTML = '<svg class="bench-pic" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Graph: input wave in blue and output wave in orange, from −12 V to +12 V. Dashed lines show the output limits ±10.5 V." data-label-ar="رسم: موجة الدخل بالأزرق وموجة الخرج بالبرتقالي، من −12 V إلى +12 V. الخطوط المتقطعة تُظهر حدود الخرج ±10.5 V." data-label-id="Grafik: gelombang input biru dan output oranye, dari −12 V sampai +12 V. Garis putus-putus menunjukkan batas output ±10,5 V.">' + grid +
    '<path d="M' + X0 + " " + (YM - VMAX * SC) + " H" + X1 + " M" + X0 + " " + (YM + VMAX * SC) + " H" + X1 + '" stroke="#C62F2F" stroke-dasharray="6 4"/>' +
    '<text x="' + X1 + '" y="' + (YM - VMAX * SC - 4) + '" font-size="11" font-weight="700" fill="#C62F2F" text-anchor="end">+10.5 V</text>' +
    '<path id="ref" stroke="#7A4BC2" stroke-width="2" stroke-dasharray="3 3" fill="none"/>' +
    '<path id="win" stroke="#2563C9" stroke-width="3" fill="none"/><path id="wout" stroke="#D9621E" stroke-width="4" fill="none"/>' +
    '<text x="' + (X0 + 6) + '" y="20" font-size="13" font-weight="800" fill="#2563C9">Vin</text><text x="' + (X0 + 46) + '" y="20" font-size="13" font-weight="800" fill="#D9621E">Vout</text><text id="refTxt" x="' + (X0 + 96) + '" y="20" font-size="13" font-weight="800" fill="#7A4BC2"></text></svg>';
  box.appendChild(pic);
  var bench = document.createElement("div"); bench.className = "bench"; box.appendChild(bench);
  var out = Bench.readout(box);
  var RES = Bench.series(Bench.E12, 1000, 100000);
  var sM = Bench.slider(bench, { label: { en: "Circuit", ar: "الدائرة", id: "Rangkaian" }, list: [0, 1, 2, 3], value: 0, fmt: function (i) { return T(MODES[i]); }, onInput: draw });
  var sF = Bench.slider(bench, { label: "Rf", list: RES, value: 22000, unit: "Ω", onInput: draw });
  var sG = Bench.slider(bench, { label: { en: "Rg / Rin", ar: "Rg / Rin", id: "Rg / Rin" }, list: RES, value: 10000, unit: "Ω", onInput: draw });
  var sA = Bench.slider(bench, { label: { en: "Vin peak", ar: "قمة Vin", id: "Puncak Vin" }, min: 0.1, max: 3, step: 0.1, value: 1, fmt: function (v) { return v.toFixed(1) + " V"; }, onInput: draw });
  var sR = Bench.slider(bench, { label: { en: "Vref (comparator)", ar: "Vref (المقارن)", id: "Vref (pembanding)" }, min: -2, max: 2, step: 0.1, value: 0.5, fmt: function (v) { return v.toFixed(1) + " V"; }, onInput: draw });
  function clip(v) { return Math.max(-VMAX, Math.min(VMAX, v)); }
  function draw() {
    var m = sM.get(), rf = sF.get(), rg = sG.get(), a = sA.get(), ref = sR.get();
    var G = m === 0 ? 1 + rf / rg : m === 1 ? -rf / rg : m === 2 ? 1 : null;
    var di = "", dout = "", clipped = false;
    for (var k = 0; k <= 200; k++) {
      var x = X0 + k / 200 * (X1 - X0), vin = a * Math.sin(k / 200 * 4 * Math.PI);
      var raw = G === null ? (vin > ref ? 99 : -99) : G * vin, vo = clip(raw);
      if (G !== null && Math.abs(raw) > VMAX) clipped = true;
      di += (k ? " L" : "M") + x.toFixed(1) + " " + (YM - vin * SC).toFixed(1);
      dout += (k ? " L" : "M") + x.toFixed(1) + " " + (YM - vo * SC).toFixed(1);
    }
    pic.querySelector("#win").setAttribute("d", di);
    pic.querySelector("#wout").setAttribute("d", dout);
    var cmp = G === null;
    pic.querySelector("#ref").setAttribute("d", cmp ? "M" + X0 + " " + (YM - ref * SC) + " H" + X1 : "");
    pic.querySelector("#refTxt").textContent = cmp ? "Vref" : "";
    sF.el.style.opacity = sG.el.style.opacity = (m < 2 ? 1 : 0.4);
    sR.el.style.opacity = cmp ? 1 : 0.4;
    out.set([
      [{ en: "Gain", ar: "الكسب", id: "Penguatan" }, cmp ? { en: "very big (no feedback)", ar: "كبير جداً (بدون تغذية راجعة)", id: "sangat besar (tanpa umpan balik)" } : (Math.round(G * 100) / 100).toString()],
      [{ en: "Vout peak", ar: "قمة Vout", id: "Puncak Vout" }, cmp ? "±10.5 V" : eng(Math.min(VMAX, Math.abs(G * a)), "V", 3)],
      [{ en: "Result", ar: "النتيجة", id: "Hasil" }, cmp ? { en: "high when Vin > Vref", ar: "مرتفع عندما Vin > Vref", id: "tinggi saat Vin > Vref" } : clipped ? { en: "Clipped: the tops are cut", ar: "مقصوص: القمم مقطوعة", id: "Terpotong: puncaknya terpotong" } : { en: "Clean copy, " + (G < 0 ? "upside down" : "same way up"), ar: "نسخة نظيفة، " + (G < 0 ? "مقلوبة" : "بنفس الاتجاه"), id: "Salinan bersih, " + (G < 0 ? "terbalik" : "tidak terbalik") }, clipped ? "bad" : cmp ? "" : "good"]
    ]);
  }
  draw();

  /* ---------- your turn ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "analog-1-noninv",
    title: { en: "Non-inverting amplifier", ar: "مكبّر غير عاكس", id: "Penguat non-inverting" },
    html: { en: "<p>Rf = 47 kΩ, Rg = 10 kΩ. The input is 0.5 V DC. Find the gain and the output voltage.</p>", ar: "<p>Rf = 47 kΩ، و Rg = 10 kΩ. الدخل 0.5 V مستمر. أوجد الكسب وجهد الخرج.</p>", id: "<p>Rf = 47 kΩ, Rg = 10 kΩ. Input 0,5 V DC. Cari penguatan dan tegangan output.</p>" },
    example: "G = …   Vout = … V",
    inputs: [{ id: "g", label: "G", placeholder: "" }, { id: "v", label: "Vout", placeholder: "V" }],
    checks: [
      { label: "G = 1 + Rf ÷ Rg", test: function (c) { var r = Q(c, "g", 5.7, ""); return r === true || (Q(c, "g", 4.7, "") === true ? { en: "That is Rf ÷ Rg. Non-inverting adds 1.", ar: "هذا Rf ÷ Rg. غير العاكس يضيف 1.", id: "Itu Rf ÷ Rg. Non-inverting ditambah 1." } : r); } },
      { label: "Vout = G × Vin", test: function (c) { return Q(c, "v", 2.85, "V"); } }
    ],
    hints: [{ en: "1 + 4.7 = 5.7. Then 5.7 × 0.5 V.", ar: "‏1 + 4.7 = 5.7. ثم 5.7 × 0.5 V.", id: "1 + 4,7 = 5,7. Lalu 5,7 × 0,5 V." }]
  });

  Instr.task(document.getElementById("t2"), {
    id: "analog-1-inv",
    title: { en: "Inverting amplifier", ar: "مكبّر عاكس", id: "Penguat inverting" },
    html: { en: "<p>Rf = 22 kΩ, Rin = 10 kΩ. The input is +1 V DC. Find the gain (with its sign) and the output voltage.</p>", ar: "<p>Rf = 22 kΩ، و Rin = 10 kΩ. الدخل +1 V مستمر. أوجد الكسب (مع إشارته) وجهد الخرج.</p>", id: "<p>Rf = 22 kΩ, Rin = 10 kΩ. Input +1 V DC. Cari penguatan (dengan tandanya) dan tegangan output.</p>" },
    example: "G = −…   Vout = −… V",
    inputs: [{ id: "g", label: "G", placeholder: "" }, { id: "v", label: "Vout", placeholder: "V" }],
    checks: [
      { label: "G = − Rf ÷ Rin", test: function (c) { return Q(c, "g", -2.2, ""); } },
      { label: "Vout", test: function (c) { return Q(c, "v", -2.2, "V"); } }
    ],
    hints: [{ en: "Inverting: the output goes the other way. Write the minus sign.", ar: "العاكس: الخرج يتجه بالعكس. اكتب إشارة السالب.", id: "Inverting: output berlawanan arah. Tulis tanda minus." }]
  });

  Instr.task(document.getElementById("t3"), {
    id: "analog-1-clip",
    title: { en: "Too much gain", ar: "كسب أكثر من اللازم", id: "Penguatan terlalu besar" },
    html: { en: "<p>Non-inverting, gain 10. The input is 2 V DC. The output can reach at most ±10.5 V. What does the output really show?</p>", ar: "<p>غير عاكس، الكسب 10. الدخل 2 V مستمر. الخرج يصل إلى ±10.5 V على الأكثر. ماذا يعرض الخرج فعلاً؟</p>", id: "<p>Non-inverting, penguatan 10. Input 2 V DC. Output paling jauh ±10,5 V. Apa yang benar-benar tampil di output?</p>" },
    example: "Vout = … V",
    inputs: [{ id: "v", label: "Vout", placeholder: "V" }],
    checks: [{ label: { en: "The output stops at the limit", ar: "الخرج يتوقف عند الحد", id: "Output berhenti di batas" }, test: function (c) { var r = Q(c, "v", 10.5, "V"); return r === true || (Q(c, "v", 20, "V") === true ? { en: "20 V is more than the supply. The output cannot go there.", ar: "‏20 V أكثر من التغذية. الخرج لا يستطيع الوصول إليها.", id: "20 V lebih dari catu. Output tidak bisa ke sana." } : r); } }],
    hints: [{ en: "10 × 2 V = 20 V, but the rail is ±12 V.", ar: "‏10 × 2 V = 20 V، لكن خط التغذية ±12 V.", id: "10 × 2 V = 20 V, tapi rail-nya ±12 V." }]
  });

  var HL = [["high", { en: "high (about +10.5 V)", ar: "مرتفع (حوالي +10.5 V)", id: "tinggi (sekitar +10,5 V)" }], ["low", { en: "low (about −10.5 V)", ar: "منخفض (حوالي −10.5 V)", id: "rendah (sekitar −10,5 V)" }]];
  Instr.task(document.getElementById("t4"), {
    id: "analog-1-comp",
    title: { en: "Comparator", ar: "المقارن", id: "Pembanding" },
    html: { en: "<p>A comparator: the sensor goes to the <b>+</b> input, a 2.5 V reference to the <b>−</b> input. What is the output when the sensor gives 3.1 V? And when it gives 1.8 V?</p>", ar: "<p>مقارن: الحسّاس إلى المدخل <b>+</b>، ومرجع 2.5 V إلى المدخل <b>−</b>. كم الخرج عندما يعطي الحسّاس 3.1 V؟ وعندما يعطي 1.8 V؟</p>", id: "<p>Pembanding: sensor ke input <b>+</b>, acuan 2,5 V ke input <b>−</b>. Bagaimana output saat sensor memberi 3,1 V? Dan saat 1,8 V?</p>" },
    inputs: [{ id: "a", label: "3.1 V", options: HL }, { id: "b", label: "1.8 V", options: HL }],
    checks: [
      { label: "3.1 V > 2.5 V", test: function (c) { return c.val("a") === "high"; } },
      { label: "1.8 V < 2.5 V", test: function (c) { return c.val("b") === "low"; } }
    ],
    hints: [{ en: "+ higher than − : output high.", ar: "‏+ أعلى من − : الخرج مرتفع.", id: "+ lebih tinggi dari − : output tinggi." }]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "analog-1-l1",
    title: { en: "Why a buffer?", ar: "لماذا العازل؟", id: "Kenapa buffer?" },
    html: { en: "<p>A divider of two 100 kΩ resistors gives 2.5 V. You connect a 1 kΩ load and the voltage falls. You put a buffer between them. What is the gain of a buffer, and why does it help?</p>", ar: "<p>مقسّم من مقاومتين 100 kΩ يعطي 2.5 V. توصل حِملاً 1 kΩ فينخفض الجهد. تضع عازلاً بينهما. كم كسب العازل، ولماذا يساعد؟</p>", id: "<p>Pembagi dari dua resistor 100 kΩ memberi 2,5 V. Kamu menyambung beban 1 kΩ dan tegangannya turun. Kamu memasang buffer di antaranya. Berapa penguatan buffer, dan kenapa membantu?</p>" },
    inputs: [{ id: "g", label: "G", placeholder: "" }, { id: "w", label: { en: "It helps because …", ar: "يساعد لأنه …", id: "Membantu karena …" }, options: [["big", { en: "it makes the voltage bigger", ar: "يجعل الجهد أكبر", id: "membuat tegangan lebih besar" }], ["nocur", { en: "its input takes almost no current", ar: "مدخله لا يسحب تياراً تقريباً", id: "inputnya hampir tidak mengambil arus" }], ["filter", { en: "it filters noise", ar: "يرشّح الضجيج", id: "menyaring derau" }]] }],
    checks: [
      { label: "G = 1", test: function (c) { return Q(c, "g", 1, ""); } },
      { label: { en: "Reason", ar: "السبب", id: "Alasan" }, test: function (c) { return c.val("w") === "nocur"; } }
    ],
    hints: [{ en: "The load now takes its current from the op-amp output, not from the divider.", ar: "الحِمل يأخذ تياره الآن من خرج المضخّم وليس من المقسّم.", id: "Beban sekarang mengambil arus dari output op-amp, bukan dari pembagi." }]
  });

  Instr.task(document.getElementById("l2"), {
    id: "analog-1-l2",
    title: { en: "Design for a gain", ar: "صمّم لكسب محدد", id: "Rancang untuk penguatan" },
    html: { en: "<p>a) Non-inverting, gain 11, Rg = 1 kΩ. Find Rf. b) Inverting, gain −4.7, Rin = 10 kΩ. Find Rf.</p>", ar: "<p>أ) غير عاكس، الكسب 11، و Rg = 1 kΩ. أوجد Rf. ب) عاكس، الكسب −4.7، و Rin = 10 kΩ. أوجد Rf.</p>", id: "<p>a) Non-inverting, penguatan 11, Rg = 1 kΩ. Cari Rf. b) Inverting, penguatan −4,7, Rin = 10 kΩ. Cari Rf.</p>" },
    example: "a) Rf = … kΩ",
    inputs: [{ id: "a", label: "a) Rf", placeholder: "kΩ" }, { id: "b", label: "b) Rf", placeholder: "kΩ" }],
    checks: [
      { label: "a) 1 + Rf ÷ 1k = 11", test: function (c) { return Q(c, "a", 10000, "Ω"); } },
      { label: "b) Rf ÷ 10k = 4.7", test: function (c) { return Q(c, "b", 47000, "Ω"); } }
    ],
    hints: [{ en: "a) Rf ÷ Rg = G − 1 = 10.", ar: "أ) ‏Rf ÷ Rg = G − 1 = 10.", id: "a) Rf ÷ Rg = G − 1 = 10." }]
  });

  Instr.task(document.getElementById("l3"), {
    id: "analog-1-l3",
    title: { en: "Schmitt trigger thresholds", ar: "عتبات قادح شميت", id: "Ambang Schmitt trigger" },
    html: { en: "<p>Inverting Schmitt trigger with a rail-to-rail op-amp on ±12 V (output ±12 V). R2 = 100 kΩ from the output to +, R1 = 10 kΩ from + to GND. The signal goes into −. Find the upper switching point and the width of the hysteresis.</p>", ar: "<p>قادح شميت عاكس بمضخّم rail-to-rail على ±12 V (الخرج ±12 V). ‏R2 = 100 kΩ من الخرج إلى +، و R1 = 10 kΩ من + إلى GND. الإشارة تدخل إلى −. أوجد نقطة التبديل العليا وعرض التخلّف.</p>", id: "<p>Schmitt trigger inverting dengan op-amp rail-to-rail di ±12 V (output ±12 V). R2 = 100 kΩ dari output ke +, R1 = 10 kΩ dari + ke GND. Sinyal masuk ke −. Cari titik pindah atas dan lebar histeresisnya.</p>" },
    example: "upper = +1.09 V   width = … V",
    inputs: [{ id: "u", label: { en: "Upper point", ar: "النقطة العليا", id: "Titik atas" }, placeholder: "V" }, { id: "w", label: { en: "Hysteresis width", ar: "عرض التخلّف", id: "Lebar histeresis" }, placeholder: "V" }],
    checks: [
      { label: "V+ = 12 V × R1 ÷ (R1 + R2)", test: function (c) { return Q(c, "u", 12 * 10 / 110, "V"); } },
      { label: { en: "Width = upper − lower", ar: "العرض = العليا − السفلى", id: "Lebar = atas − bawah" }, test: function (c) { return Q(c, "w", 24 * 10 / 110, "V"); } }
    ],
    hints: [{ en: "The + input sits on a divider of the output: 12 × 10 ÷ 110.", ar: "المدخل + على مقسّم من الخرج: ‏12 × 10 ÷ 110.", id: "Input + ada di pembagi dari output: 12 × 10 ÷ 110." }, { en: "Lower point is −1.09 V. Width = 1.09 − (−1.09).", ar: "النقطة السفلى −1.09 V. العرض = 1.09 − (−1.09).", id: "Titik bawah −1,09 V. Lebar = 1,09 − (−1,09)." }]
  });
})();
