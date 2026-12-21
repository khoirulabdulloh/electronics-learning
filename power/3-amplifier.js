/* Power analog, module 3 "The transistor as an amplifier": common-emitter try-it and checked tasks. */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  var eng = Instr.eng, Q = Bench.checkQ;

  /* ---------- try it: common-emitter amplifier ---------- */
  var root = document.getElementById("ampTry");
  var pic = document.createElement("div");
  pic.innerHTML = '<svg class="bench-pic" viewBox="0 0 520 250" role="img" aria-label="Amplifier: output wave at the collector, with the clipping limits." data-label-ar="مضخّم: موجة الخرج عند المجمّع مع حدود القصّ." data-label-id="Penguat: gelombang keluaran di kolektor dengan batas clipping.">' +
    '<rect x="50" y="10" width="440" height="210" fill="#fff" stroke="#D3DFEC"/>' +
    '<path id="aLimTop" d="M50 10 H490" stroke="#C62F2F" stroke-dasharray="5 4"/><path id="aLimBot" d="" stroke="#C62F2F" stroke-dasharray="5 4"/>' +
    '<path id="aVC" d="" stroke="#9DB3CC" stroke-dasharray="2 4"/>' +
    '<path id="aOut" d="" fill="none" stroke="#C62F2F" stroke-width="3"/>' +
    '<text x="44" y="22" font-size="12" text-anchor="end" fill="#4A5A72">12 V</text><text x="44" y="218" font-size="12" text-anchor="end" fill="#4A5A72">0 V</text>' +
    '<text id="aMsg" x="270" y="242" font-size="13" font-weight="800" text-anchor="middle" fill="#1B2A41"></text></svg>';
  root.appendChild(pic);
  var bench = document.createElement("div"); bench.className = "bench"; root.appendChild(bench);
  var out = Bench.readout(root);
  var sRc = Bench.slider(bench, { label: "RC", list: [1000, 2200, 3300, 4700, 6800, 8200], value: 3300, unit: "Ω", onInput: draw });
  var sRe = Bench.slider(bench, { label: "RE", list: [470, 1000, 1500, 2200], value: 1000, unit: "Ω", onInput: draw });
  var sIn = Bench.slider(bench, { label: { en: "Input (peak)", ar: "الدخل (الذروة)", id: "Masukan (puncak)" }, min: 0, max: 2000, step: 50, value: 400, fmt: function (v) { return v + " mV"; }, onInput: draw });

  function draw() {
    var rc = sRc.get(), re = sRe.get(), vin = sIn.get() / 1000, vcc = 12, vb = 2.7;
    var ve = vb - 0.7, ic = ve / re, vc = vcc - ic * rc, gain = rc / re;
    var sat = vc < ve + 0.2, vtop = vcc, vbot = ve + 0.2, vpk = gain * vin;
    var up = vc + vpk > vtop, down = vc - vpk < vbot, clip = !sat && (up || down);
    var y = function (v) { return 220 - v / vcc * 210; }, d = "", i, v;
    for (i = 0; i <= 200; i++) {
      v = sat ? vc : vc - vpk * Math.sin(i / 200 * 4 * Math.PI);
      v = Math.min(vtop, Math.max(vbot, v));
      d += (i ? "L" : "M") + (50 + i / 200 * 440).toFixed(1) + " " + y(v).toFixed(1) + " ";
    }
    pic.querySelector("#aOut").setAttribute("d", d);
    pic.querySelector("#aLimBot").setAttribute("d", "M50 " + y(vbot).toFixed(1) + " H490");
    pic.querySelector("#aVC").setAttribute("d", "M50 " + y(vc).toFixed(1) + " H490");
    var cls = sat ? "bad" : clip ? "warn" : "good", msg;
    msg = sat ? { en: "Saturated: VC is too low, no amplification", ar: "مشبع: ‏VC منخفض جداً، لا تضخيم", id: "Saturasi: VC terlalu rendah, tidak ada penguatan" }
      : clip ? { en: "Clipping: the wave is cut flat", ar: "قصّ: الموجة مسطّحة", id: "Clipping: gelombang terpotong rata" } : { en: "Clean output", ar: "خرج نظيف", id: "Keluaran bersih" };
    pic.querySelector("#aMsg").textContent = T(msg);
    out.set([
      ["VE", eng(ve, "V", 3)],
      ["IC", eng(ic, "A", 3)],
      ["VC", eng(vc, "V", 3), sat ? "bad" : ""],
      [{ en: "Gain", ar: "الكسب", id: "Penguatan" }, "−" + gain.toFixed(1)],
      [{ en: "Output swing wanted (peak)", ar: "مدى الخرج المطلوب (الذروة)", id: "Ayunan keluaran diminta (puncak)" }, eng(vpk, "V", 3)],
      [{ en: "Room: down / up", ar: "المتاح: للأسفل / للأعلى", id: "Ruang: bawah / atas" }, eng(Math.max(0, vc - vbot), "V", 2) + " / " + eng(Math.max(0, vtop - vc), "V", 2)],
      [{ en: "State", ar: "الحالة", id: "Keadaan" }, msg, cls]
    ]);
  }
  draw();

  /* ---------- your turn ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "power-3-bias",
    title: { en: "Bias current", ar: "تيار الانحياز", id: "Arus bias" },
    html: { en: "<p>The divider holds the base at 2.7 V. RE = 1 kΩ and V<sub>BE</sub> = 0.7 V. Work out VE and the collector current IC.</p>", ar: "<p>المقسّم يثبّت القاعدة عند 2.7 V. ‏RE = 1 kΩ و V<sub>BE</sub> = 0.7 V. احسب VE وتيار المجمّع IC.</p>", id: "<p>Pembagi menahan basis pada 2,7 V. RE = 1 kΩ dan V<sub>BE</sub> = 0,7 V. Hitung VE dan arus kolektor IC.</p>" },
    example: "VE = … V   IC = … mA",
    inputs: [{ id: "ve", label: "VE", placeholder: "V" }, { id: "ic", label: "IC", placeholder: "mA" }],
    checks: [{ label: "VE = VB − 0.7", test: function (c) { return Q(c, "ve", 2.0, "V"); } }, { label: "IC = VE ÷ RE", test: function (c) { return Q(c, "ic", 0.002, "A"); } }],
    hints: [{ en: "2.7 − 0.7 = 2.0 V. Then 2.0 V ÷ 1 kΩ.", ar: "‏2.7 − 0.7 = 2.0 V. ثم 2.0 V ÷ 1 kΩ.", id: "2,7 − 0,7 = 2,0 V. Lalu 2,0 V ÷ 1 kΩ." }]
  });

  Instr.task(document.getElementById("t2"), {
    id: "power-3-vc",
    title: { en: "Collector voltage", ar: "جهد المجمّع", id: "Tegangan kolektor" },
    html: { en: "<p>Vcc = 12 V, IC = 2 mA, RC = 3.3 kΩ. Work out VC. Is it in the middle of the supply, a good place to start?</p>", ar: "<p>‏Vcc = 12 V و IC = 2 mA و RC = 3.3 kΩ. احسب VC. هل هو في منتصف المصدر، مكان جيد للبدء؟</p>", id: "<p>Vcc = 12 V, IC = 2 mA, RC = 3,3 kΩ. Hitung VC. Apakah di tengah catu, titik awal yang baik?</p>" },
    example: "VC = 12 − … = … V",
    inputs: [{ id: "vc", label: "VC", placeholder: "V" }],
    checks: [{ label: "VC = Vcc − IC × RC", test: function (c) { var r = Q(c, "vc", 5.4, "V"); return r === true || (Q(c, "vc", 6.6, "V") === true ? { en: "6.6 V is the drop over RC. VC is what is left: 12 − 6.6.", ar: "‏6.6 V هو الهبوط على RC. ‏VC هو الباقي: 12 − 6.6.", id: "6,6 V adalah penurunan di RC. VC adalah sisanya: 12 − 6,6." } : r); } }],
    hints: [{ en: "2 mA × 3.3 kΩ = 6.6 V across RC.", ar: "‏2 mA × 3.3 kΩ = 6.6 V على RC.", id: "2 mA × 3,3 kΩ = 6,6 V di RC." }]
  });

  Instr.task(document.getElementById("t3"), {
    id: "power-3-gain",
    title: { en: "Voltage gain", ar: "كسب الجهد", id: "Penguatan tegangan" },
    html: { en: "<p>RC = 3.3 kΩ and RE = 1 kΩ. Work out the gain magnitude RC ÷ RE. An input of 0.4 V peak gives what peak output?</p>", ar: "<p>‏RC = 3.3 kΩ و RE = 1 kΩ. احسب مقدار الكسب RC ÷ RE. دخل ذروته 0.4 V يعطي أي ذروة خرج؟</p>", id: "<p>RC = 3,3 kΩ dan RE = 1 kΩ. Hitung besar penguatan RC ÷ RE. Masukan puncak 0,4 V memberi puncak keluaran berapa?</p>" },
    example: "Av = …   Vout = … V",
    inputs: [{ id: "g", label: "Av", placeholder: "×" }, { id: "v", label: "Vout", placeholder: "V" }],
    checks: [{ label: "Av = RC ÷ RE", test: function (c) { return Q(c, "g", 3.3, "", 0.02); } }, { label: "Vout = Av × Vin", test: function (c) { return Q(c, "v", 1.32, "V", 0.02); } }],
    hints: [{ en: "3.3 kΩ ÷ 1 kΩ = 3.3.", ar: "‏3.3 kΩ ÷ 1 kΩ = 3.3.", id: "3,3 kΩ ÷ 1 kΩ = 3,3." }]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "power-3-l1",
    title: { en: "What if RC is too big?", ar: "ماذا لو كانت RC كبيرة جداً؟", id: "Bagaimana jika RC terlalu besar?" },
    html: { en: "<p>You change RC from 3.3 kΩ to 8.2 kΩ and keep IC = 2 mA. What happens to the transistor? (Use the try-it.)</p>", ar: "<p>تغيّر RC من 3.3 kΩ إلى 8.2 kΩ وتبقي IC = 2 mA. ماذا يحدث للترانزستور؟ (استخدم الجهاز التجريبي.)</p>", id: "<p>Kamu mengubah RC dari 3,3 kΩ ke 8,2 kΩ dan IC tetap 2 mA. Apa yang terjadi pada transistor? (Pakai alat coba.)</p>" },
    example: "…",
    inputs: [{ id: "a", label: { en: "It", ar: "الترانزستور", id: "Transistor" }, options: [["sat", { en: "saturates: VC falls to about VE and the gain is lost", ar: "يشبع: ينخفض VC إلى نحو VE ويضيع الكسب", id: "saturasi: VC turun ke sekitar VE dan penguatan hilang" }], ["off", { en: "turns OFF", ar: "ينفصل", id: "mati (OFF)" }], ["same", { en: "works the same, with more gain", ar: "يعمل كما هو مع كسب أكبر", id: "bekerja sama, dengan penguatan lebih besar" }]] }],
    checks: [{ label: { en: "12 − 2 mA × 8.2 kΩ is below 0", ar: "‏12 − 2 mA × 8.2 kΩ أقل من 0", id: "12 − 2 mA × 8,2 kΩ di bawah 0" }, test: function (c) { var v = c.val("a"); return v === "sat" || (v === "same" ? { en: "The gain rises, but VC has no room left.", ar: "يرتفع الكسب لكن لا مكان لـ VC.", id: "Penguatan naik, tetapi VC tidak punya ruang." } : false); } }],
    hints: [{ en: "2 mA × 8.2 kΩ = 16.4 V. The supply is only 12 V.", ar: "‏2 mA × 8.2 kΩ = 16.4 V. المصدر 12 V فقط.", id: "2 mA × 8,2 kΩ = 16,4 V. Catunya hanya 12 V." }]
  });

  Instr.task(document.getElementById("l2"), {
    id: "power-3-l2",
    title: { en: "Does hFE change the bias?", ar: "هل يغيّر hFE الانحياز؟", id: "Apakah hFE mengubah bias?" },
    html: { en: "<p>You swap the transistor: hFE goes from 100 to 300. VB = 2.7 V and RE = 1 kΩ. What is IC now?</p>", ar: "<p>بدّلت الترانزستور: صار hFE ‏300 بدل 100. ‏VB = 2.7 V و RE = 1 kΩ. كم IC الآن؟</p>", id: "<p>Kamu mengganti transistor: hFE dari 100 menjadi 300. VB = 2,7 V dan RE = 1 kΩ. Berapa IC sekarang?</p>" },
    example: "IC = … mA",
    inputs: [{ id: "ic", label: "IC", placeholder: "mA" }],
    checks: [{ label: "IC = (VB − 0.7) ÷ RE", test: function (c) { var r = Q(c, "ic", 0.002, "A"); return r === true || (Q(c, "ic", 0.006, "A") === true ? { en: "IC does not follow hFE. VB and RE fix it.", ar: "لا يتبع IC قيمة hFE. ‏VB و RE تحددانه.", id: "IC tidak mengikuti hFE. VB dan RE yang menentukan." } : r); } }],
    hints: [{ en: "The formula has no hFE in it. Same 2 mA.", ar: "لا يوجد hFE في القانون. نفس الـ 2 mA.", id: "Rumusnya tidak memuat hFE. Tetap 2 mA." }]
  });

  Instr.task(document.getElementById("l3"), {
    id: "power-3-l3",
    title: { en: "Largest clean output", ar: "أكبر خرج نظيف", id: "Keluaran bersih terbesar" },
    html: { en: "<p>VC = 5.4 V, VE = 2.0 V, Vcc = 12 V. The collector can go down to VE + 0.2 V and up to Vcc. Work out the room downwards and upwards. What is the biggest output peak without clipping, and what input peak is that (gain 3.3)?</p>", ar: "<p>‏VC = 5.4 V و VE = 2.0 V و Vcc = 12 V. يستطيع المجمّع النزول حتى VE + 0.2 V والصعود حتى Vcc. احسب المتاح للأسفل وللأعلى. ما أكبر ذروة خرج بلا قصّ، وما ذروة الدخل المقابلة (الكسب 3.3)؟</p>", id: "<p>VC = 5,4 V, VE = 2,0 V, Vcc = 12 V. Kolektor bisa turun sampai VE + 0,2 V dan naik sampai Vcc. Hitung ruang ke bawah dan ke atas. Berapa puncak keluaran terbesar tanpa clipping, dan berapa puncak masukannya (penguatan 3,3)?</p>" },
    example: "down = … V   up = … V   Vout(max) = … V   Vin(max) = … V",
    inputs: [{ id: "dn", label: { en: "Room down", ar: "المتاح للأسفل", id: "Ruang bawah" }, placeholder: "V" }, { id: "up", label: { en: "Room up", ar: "المتاح للأعلى", id: "Ruang atas" }, placeholder: "V" }, { id: "vo", label: "Vout(max)", placeholder: "V" }, { id: "vi", label: "Vin(max)", placeholder: "V" }],
    checks: [{ label: "VC − VE − 0.2", test: function (c) { return Q(c, "dn", 3.2, "V"); } }, { label: "Vcc − VC", test: function (c) { return Q(c, "up", 6.6, "V"); } }, { label: { en: "The smaller room decides", ar: "المتاح الأصغر يقرر", id: "Ruang yang lebih kecil menentukan" }, test: function (c) { return Q(c, "vo", 3.2, "V"); } }, { label: "Vin = Vout ÷ 3.3", test: function (c) { return Q(c, "vi", 0.97, "V", 0.03); } }],
    hints: [{ en: "A symmetric wave is limited by the smaller room: 3.2 V.", ar: "الموجة المتماثلة يحدها المتاح الأصغر: 3.2 V.", id: "Gelombang simetris dibatasi ruang yang lebih kecil: 3,2 V." }]
  });
})();
