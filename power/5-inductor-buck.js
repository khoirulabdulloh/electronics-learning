/* Power analog, module 5 "Inductor, flyback and buck": buck try-it and checked tasks. */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  var eng = Instr.eng, Q = Bench.checkQ;

  /* ---------- try it: buck converter ---------- */
  var root = document.getElementById("buckTry");
  var pic = document.createElement("div");
  pic.innerHTML = '<svg class="bench-pic" viewBox="0 0 520 230" role="img" aria-label="Coil current of a buck converter: it rises while the switch is ON and falls while it is OFF." data-label-ar="تيار ملف محوّل باك: يرتفع والمفتاح ON ويهبط والمفتاح OFF." data-label-id="Arus kumparan konverter buck: naik saat saklar ON dan turun saat OFF.">' +
    '<rect x="50" y="10" width="440" height="170" fill="#fff" stroke="#D3DFEC"/>' +
    '<path id="bI" d="" fill="none" stroke="#7A4BC2" stroke-width="3"/>' +
    '<path id="bAvg" d="" stroke="#9DB3CC" stroke-dasharray="4 4"/>' +
    '<path id="bSw" d="" fill="none" stroke="#2563C9" stroke-width="2"/>' +
    '<text x="44" y="26" font-size="12" text-anchor="end" fill="#4A5A72">I(L)</text><text x="44" y="176" font-size="12" text-anchor="end" fill="#4A5A72">switch</text>' +
    '<text x="270" y="206" font-size="12" text-anchor="middle" fill="#4A5A72">3 periods</text></svg>';
  root.appendChild(pic);
  var bench = document.createElement("div"); bench.className = "bench"; root.appendChild(bench);
  var out = Bench.readout(root);
  var sD = Bench.slider(bench, { label: "D", min: 10, max: 90, step: 1, value: 42, fmt: function (v) { return v + " %"; }, onInput: draw });
  var sL = Bench.slider(bench, { label: "L", list: [22e-6, 47e-6, 100e-6, 220e-6, 470e-6], value: 100e-6, unit: "H", onInput: draw });
  var sF = Bench.slider(bench, { label: "f", list: [20e3, 50e3, 100e3, 200e3], value: 100e3, unit: "Hz", onInput: draw });
  var sI = Bench.slider(bench, { label: { en: "Load current", ar: "تيار الحِمل", id: "Arus beban" }, list: [0.25, 0.5, 1, 2], value: 1, unit: "A", onInput: draw });

  function draw() {
    var vin = 12, d = sD.get() / 100, L = sL.get(), f = sF.get(), io = sI.get();
    var vout = vin * d, di = (vin - vout) * d / (L * f), lin = (vin - vout) * io, eff = 0.92;
    var ratio = di / io, cls = ratio > 0.6 ? "bad" : ratio > 0.4 ? "warn" : "good";
    var imin = io - di / 2, ipk = io + di / 2, sc = 150 / Math.max(2 * ipk, 0.5);
    var y = function (i) { return 180 - Math.max(i, 0) * sc; };
    var dI = "", dS = "", k, x;
    for (k = 0; k < 3; k++) {
      var x0 = 50 + k * 440 / 3, x1 = x0 + 440 / 3 * d, x2 = x0 + 440 / 3;
      dI += (k ? "L" : "M") + x0.toFixed(1) + " " + y(imin).toFixed(1) + " L" + x1.toFixed(1) + " " + y(ipk).toFixed(1) + " L" + x2.toFixed(1) + " " + y(imin).toFixed(1) + " ";
      dS += (k ? "L" : "M") + x0.toFixed(1) + " 176 L" + x0.toFixed(1) + " 150 L" + x1.toFixed(1) + " 150 L" + x1.toFixed(1) + " 176 L" + x2.toFixed(1) + " 176 ";
    }
    pic.querySelector("#bI").setAttribute("d", dI);
    pic.querySelector("#bSw").setAttribute("d", dS);
    pic.querySelector("#bAvg").setAttribute("d", "M50 " + y(io).toFixed(1) + " H490");
    out.set([
      ["Vout = D × Vin", eng(vout, "V", 3)],
      [{ en: "Ripple current ΔI", ar: "تيار التموج ΔI", id: "Arus riak ΔI" }, eng(di, "A", 3) + "  (" + (ratio * 100).toFixed(0) + " %)", cls],
      [{ en: "Coil peak current", ar: "تيار ذروة الملف", id: "Arus puncak kumparan" }, eng(ipk, "A", 3)],
      [{ en: "Linear regulator would burn", ar: "المنظّم الخطي سيحرق", id: "Regulator linear akan membakar" }, eng(lin, "W", 3), "warn"],
      [{ en: "Buck burns (about 92 % efficient)", ar: "الباك يحرق (كفاءة نحو 92 %)", id: "Buck membakar (efisiensi sekitar 92 %)" }, eng(vout * io * (1 / eff - 1), "W", 3), "good"]
    ]);
  }
  draw();

  /* ---------- your turn ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "power-5-duty",
    title: { en: "Duty cycle", ar: "دورة التشغيل", id: "Duty cycle" },
    html: { en: "<p>A buck converter makes 5 V from 12 V. Work out the duty cycle D = Vout ÷ Vin, in %.</p>", ar: "<p>محوّل باك يصنع 5 V من 12 V. احسب دورة التشغيل D = Vout ÷ Vin بالنسبة المئوية.</p>", id: "<p>Konverter buck membuat 5 V dari 12 V. Hitung duty cycle D = Vout ÷ Vin, dalam %.</p>" },
    example: "D = 5 ÷ 12 = … %",
    inputs: [{ id: "d", label: "D", placeholder: "%" }],
    checks: [{ label: "D = Vout ÷ Vin", test: function (c) { return Q(c, "d", 41.7, "%", 0.02); } }],
    hints: [{ en: "5 ÷ 12 = 0.417.", ar: "‏5 ÷ 12 = 0.417.", id: "5 ÷ 12 = 0,417." }]
  });

  Instr.task(document.getElementById("t2"), {
    id: "power-5-ripple",
    title: { en: "Ripple current", ar: "تيار التموج", id: "Arus riak" },
    html: { en: "<p>Vin = 12 V, Vout = 5 V, D = 0.417, L = 100 µH, f = 100 kHz. Work out ΔI = (Vin − Vout) × D ÷ (L × f).</p>", ar: "<p>‏Vin = 12 V و Vout = 5 V و D = 0.417 و L = 100 µH و f = 100 kHz. احسب ΔI = (Vin − Vout) × D ÷ (L × f).</p>", id: "<p>Vin = 12 V, Vout = 5 V, D = 0,417, L = 100 µH, f = 100 kHz. Hitung ΔI = (Vin − Vout) × D ÷ (L × f).</p>" },
    example: "ΔI = 7 × 0.417 ÷ (…) = … A",
    inputs: [{ id: "di", label: "ΔI", placeholder: "A" }],
    checks: [{ label: "ΔI = (Vin − Vout) × D ÷ (L × f)", test: function (c) { return Q(c, "di", 0.292, "A", 0.03); } }],
    hints: [{ en: "L × f = 100 µH × 100 kHz = 10. Top: 7 × 0.417 = 2.92.", ar: "‏L × f = 100 µH × 100 kHz = 10. البسط: ‏7 × 0.417 = 2.92.", id: "L × f = 100 µH × 100 kHz = 10. Atas: 7 × 0,417 = 2,92." }]
  });

  Instr.task(document.getElementById("t3"), {
    id: "power-5-spike",
    title: { en: "The flyback spike", ar: "قفزة الفلاي باك", id: "Lonjakan flyback" },
    html: { en: "<p>A 10 mH coil carries 0.5 A. A switch stops the current in 10 µs, and there is no diode. Work out the voltage v = L × ΔI ÷ Δt.</p>", ar: "<p>ملف 10 mH يحمل 0.5 A. مفتاح يوقف التيار في 10 µs ولا يوجد دايود. احسب الجهد v = L × ΔI ÷ Δt.</p>", id: "<p>Kumparan 10 mH membawa 0,5 A. Saklar menghentikan arus dalam 10 µs, dan tidak ada dioda. Hitung tegangan v = L × ΔI ÷ Δt.</p>" },
    example: "v = 0.01 × 0.5 ÷ 0.00001 = … V",
    inputs: [{ id: "v", label: "v", placeholder: "V" }],
    checks: [{ label: "v = L × ΔI ÷ Δt", test: function (c) { return Q(c, "v", 500, "V"); } }],
    hints: [{ en: "10 mH = 0.01 H and 10 µs = 0.00001 s. 0.005 ÷ 0.00001 = 500.", ar: "‏10 mH = 0.01 H و 10 µs = 0.00001 s. ‏0.005 ÷ 0.00001 = 500.", id: "10 mH = 0,01 H dan 10 µs = 0,00001 s. 0,005 ÷ 0,00001 = 500." }]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "power-5-l1",
    title: { en: "Why is a buck better than a 7805?", ar: "لماذا الباك أفضل من 7805؟", id: "Kenapa buck lebih baik dari 7805?" },
    html: { en: "<p>12 V to 5 V at 1 A. How much heat does a 7805 make? A buck is about 92 % efficient: how much heat does it make (P = Pout × (1 ÷ η − 1))?</p>", ar: "<p>من 12 V إلى 5 V عند 1 A. كم حرارة يصنع 7805؟ الباك كفاءته نحو 92 %: كم حرارة يصنع (P = Pout × (1 ÷ η − 1))؟</p>", id: "<p>12 V ke 5 V pada 1 A. Berapa panas yang dibuat 7805? Buck efisiensinya sekitar 92 %: berapa panas yang dibuatnya (P = Pout × (1 ÷ η − 1))?</p>" },
    example: "7805: … W   buck: … W",
    inputs: [{ id: "a", label: "7805", placeholder: "W" }, { id: "b", label: "buck", placeholder: "W" }],
    checks: [{ label: "(12 − 5) × 1", test: function (c) { return Q(c, "a", 7, "W"); } }, { label: "5 W × (1 ÷ 0.92 − 1)", test: function (c) { return Q(c, "b", 0.435, "W", 0.05); } }],
    hints: [{ en: "1 ÷ 0.92 = 1.087, so 0.087 × 5 W = 0.43 W.", ar: "‏1 ÷ 0.92 = 1.087، فتكون 0.087 × 5 W = 0.43 W.", id: "1 ÷ 0,92 = 1,087, jadi 0,087 × 5 W = 0,43 W." }]
  });

  Instr.task(document.getElementById("l2"), {
    id: "power-5-l2",
    title: { en: "Choose the coil", ar: "اختر الملف", id: "Pilih kumparan" },
    html: { en: "<p>The load is 1 A. You want a ripple current of 30 % of that, ΔI = 0.3 A. With 12 V to 5 V (D = 0.417) and f = 100 kHz, work out L = (Vin − Vout) × D ÷ (f × ΔI). Write only the number, in µH.</p>", ar: "<p>الحِمل 1 A. تريد تيار تموج 30 % منه، أي ΔI = 0.3 A. مع 12 V إلى 5 V ‏(D = 0.417) و f = 100 kHz، احسب L = (Vin − Vout) × D ÷ (f × ΔI). اكتب الرقم فقط، بالـ µH.</p>", id: "<p>Beban 1 A. Kamu ingin arus riak 30 % darinya, ΔI = 0,3 A. Dengan 12 V ke 5 V (D = 0,417) dan f = 100 kHz, hitung L = (Vin − Vout) × D ÷ (f × ΔI). Tulis angkanya saja, dalam µH.</p>" },
    example: "L = … µH",
    inputs: [{ id: "l", label: "L", placeholder: "µH" }],
    checks: [{ label: "L = (Vin − Vout) × D ÷ (f × ΔI)", test: function (c) { return Q(c, "l", 97, "", 0.04); } }],
    hints: [{ en: "7 × 0.417 = 2.92. Then 100 000 × 0.3 = 30 000. 2.92 ÷ 30 000 = 97 µH. The next standard coil is 100 µH.", ar: "‏7 × 0.417 = 2.92. ثم 100 000 × 0.3 = 30 000. ‏2.92 ÷ 30 000 = 97 µH. أقرب ملف قياسي 100 µH.", id: "7 × 0,417 = 2,92. Lalu 100 000 × 0,3 = 30 000. 2,92 ÷ 30 000 = 97 µH. Kumparan standar berikutnya 100 µH." }]
  });

  Instr.task(document.getElementById("l3"), {
    id: "power-5-l3",
    title: { en: "Energy in a coil", ar: "الطاقة في ملف", id: "Energi dalam kumparan" },
    html: { en: "<p>A 100 µH coil carries 2 A. Work out the stored energy E = ½ × L × I². Write only the number, in µJ.</p>", ar: "<p>ملف 100 µH يحمل 2 A. احسب الطاقة المخزنة E = ½ × L × I². اكتب الرقم فقط، بالـ µJ.</p>", id: "<p>Kumparan 100 µH membawa 2 A. Hitung energi tersimpan E = ½ × L × I². Tulis angkanya saja, dalam µJ.</p>" },
    example: "E = … µJ",
    inputs: [{ id: "e", label: "E", placeholder: "µJ" }],
    checks: [{ label: "E = ½ × L × I²", test: function (c) { return Q(c, "e", 200, "", 0.02); } }],
    hints: [{ en: "½ × 100 × 4 = 200.", ar: "‏½ × 100 × 4 = 200.", id: "½ × 100 × 4 = 200." }]
  });
})();
