/* Basic electronics, module 2 "Passive parts and RC timing": charge curve and the checked tasks. */
(function () {
  "use strict";
  var eng = Instr.eng, Q = Bench.checkQ;

  /* ---------- try it: charge curve, fixed 0..10 s axis ---------- */
  var box = document.getElementById("rcTry");
  var X0 = 50, X1 = 500, Y0 = 200, Y1 = 30, TMAX = 10, VS = 9;
  var pic = document.createElement("div");
  var grid = "";
  for (var s = 0; s <= TMAX; s += 1) { var gx = X0 + s / TMAX * (X1 - X0); grid += '<path d="M' + gx + " " + Y0 + " V" + Y1 + '" stroke="#E3E8EF"/><text x="' + gx + '" y="' + (Y0 + 18) + '" font-size="12" fill="#5A6B82" text-anchor="middle">' + s + "</text>"; }
  pic.innerHTML = '<svg class="bench-pic" viewBox="0 0 520 240" role="img" aria-label="Graph of the capacitor voltage against time, 0 to 10 seconds. The curve rises fast, then slower, towards 9 V." data-label-ar="رسم جهد المكثف مقابل الزمن من 0 إلى 10 ثوانٍ. المنحنى يرتفع بسرعة ثم ببطء نحو 9 V." data-label-id="Grafik tegangan kapasitor terhadap waktu, 0 sampai 10 detik. Kurva naik cepat, lalu melambat, menuju 9 V.">' +
    grid + '<path d="M' + X0 + " " + Y1 + " H" + X1 + '" stroke="#9AA7B8" stroke-dasharray="5 4"/>' +
    '<path d="M' + X0 + " " + Y0 + " H" + X1 + " M" + X0 + " " + Y0 + " V" + (Y1 - 10) + '" stroke="#1B2A41" stroke-width="2"/>' +
    '<text x="' + (X0 - 8) + '" y="' + (Y1 + 4) + '" font-size="12" font-weight="700" fill="#1B2A41" text-anchor="end">9 V</text><text x="' + (X0 - 8) + '" y="' + (Y0 + 4) + '" font-size="12" font-weight="700" fill="#1B2A41" text-anchor="end">0</text>' +
    '<text x="' + X1 + '" y="' + (Y0 + 36) + '" font-size="12" font-weight="700" fill="#5A6B82" text-anchor="end">t (s)</text>' +
    '<path id="tauLine" stroke="#D9621E" stroke-width="2" stroke-dasharray="6 4" fill="none"/><text id="tauTxt" font-size="13" font-weight="800" fill="#D9621E" text-anchor="middle">τ</text>' +
    '<path id="curve" stroke="#2563C9" stroke-width="4" fill="none"/><circle id="dot" r="7" fill="#D9621E" stroke="#fff" stroke-width="2"/></svg>';
  box.appendChild(pic);
  var bench = document.createElement("div"); bench.className = "bench"; box.appendChild(bench);
  var out = Bench.readout(box);
  var sR = Bench.slider(bench, { label: "R", list: Bench.series(Bench.E12, 1000, 100000), value: 10000, unit: "Ω", onInput: draw });
  var sC = Bench.slider(bench, { label: "C", list: [1e-6, 2.2e-6, 4.7e-6, 10e-6, 22e-6, 47e-6, 100e-6, 220e-6, 470e-6], value: 100e-6, unit: "F", onInput: draw });
  var sT = Bench.slider(bench, { label: { en: "Time t", ar: "الزمن t", id: "Waktu t" }, min: 0, max: TMAX, step: 0.05, value: 1, fmt: function (v) { return v.toFixed(2) + " s"; }, onInput: draw });
  function px(t) { return X0 + Math.min(t, TMAX) / TMAX * (X1 - X0); }
  function py(v) { return Y0 - v / VS * (Y0 - Y1); }
  function draw() {
    var tau = sR.get() * sC.get(), t = sT.get(), d = "M" + X0 + " " + Y0;
    for (var k = 1; k <= 200; k++) { var tt = k / 200 * TMAX; d += " L" + px(tt).toFixed(1) + " " + py(VS * (1 - Math.exp(-tt / tau))).toFixed(1); }
    pic.querySelector("#curve").setAttribute("d", d);
    var v = VS * (1 - Math.exp(-t / tau));
    var dot = pic.querySelector("#dot"); dot.setAttribute("cx", px(t)); dot.setAttribute("cy", py(v));
    var tl = pic.querySelector("#tauLine"), tt2 = pic.querySelector("#tauTxt");
    if (tau <= TMAX) { var x = px(tau); tl.setAttribute("d", "M" + x + " " + Y0 + " V" + py(VS * 0.632) + " H" + X0); tt2.setAttribute("x", x); tt2.setAttribute("y", Y0 - 6); tt2.textContent = "τ"; }
    else { tl.setAttribute("d", ""); tt2.textContent = ""; }
    out.set([
      ["τ = R × C", eng(tau, "s", 3)],
      ["5 τ", eng(5 * tau, "s", 3)],
      ["t ÷ τ", (t / tau).toFixed(2)],
      ["Vc", eng(v, "V", 3) + " (" + Math.round(v / VS * 100) + " %)", Math.abs(t / tau - 1) < 0.03 ? "good" : ""]
    ]);
  }
  draw();

  /* ---------- a resistor drawn with its bands ---------- */
  var COL = { black: "#1B1B1B", brown: "#8B4A1C", red: "#C62F2F", orange: "#F08A24", yellow: "#F2C744", green: "#2E9E4F", blue: "#2563C9", violet: "#7A4BC2", grey: "#8A8F98", white: "#FFFFFF", gold: "#D4AF37" };
  function resistor(bands, name) {
    var g = '<path d="M10 30 H50 M190 30 H230" stroke="#9AA7B8" stroke-width="4"/><rect x="50" y="14" width="140" height="32" rx="12" fill="#E8D3A6" stroke="#B89A62" stroke-width="2"/>';
    [70, 92, 114, 162].forEach(function (x, i) { g += '<rect x="' + x + '" y="14" width="12" height="32" fill="' + COL[bands[i]] + '" stroke="#5A6B82" stroke-width="0.6"/>'; });
    return '<svg viewBox="0 0 280 60" width="280" style="max-width:100%;height:auto;display:block" role="img" aria-label="' + name + ': ' + bands.join(", ") + '"><text x="276" y="36" font-size="16" font-weight="800" fill="#1B2A41" text-anchor="end">' + name + "</text>" + g + "</svg>";
  }
  var RS = [["a", "Ra", ["yellow", "violet", "red", "gold"], 4700], ["b", "Rb", ["brown", "black", "orange", "gold"], 10000], ["c", "Rc", ["red", "red", "brown", "gold"], 220]];
  Instr.task(document.getElementById("t1"), {
    id: "basics-2-colour",
    title: { en: "Read three colour codes", ar: "اقرأ ثلاثة أكواد ألوان", id: "Baca tiga kode warna" },
    html: { en: "<p>The gold band is on the right. Write each value in Ω or kΩ.</p>", ar: "<p>الحلقة الذهبية على اليمين. اكتب كل قيمة بالـ Ω أو kΩ.</p>", id: "<p>Gelang emas ada di kanan. Tulis setiap nilai dalam Ω atau kΩ.</p>" },
    example: "4.7 kΩ",
    setup: function (slot) { slot.innerHTML = RS.map(function (r) { return resistor(r[2], r[1]); }).join(""); },
    inputs: RS.map(function (r) { return { id: r[0], label: r[1], placeholder: "Ω" }; }),
    checks: RS.map(function (r) { return { label: r[1], test: function (c) { return Q(c, r[0], r[3], "Ω", 0.001); } }; }),
    hints: [{ en: "Ra: yellow 4, violet 7, red = 2 zeros: 4700 Ω.", ar: "Ra: أصفر 4، بنفسجي 7، أحمر = صفران: 4700 Ω.", id: "Ra: kuning 4, ungu 7, merah = 2 nol: 4700 Ω." }, { en: "Orange = 3 zeros. Brown = 1 zero.", ar: "البرتقالي = 3 أصفار. البني = صفر واحد.", id: "Oranye = 3 nol. Cokelat = 1 nol." }]
  });

  var SMD = [["a", "472 (resistor)", 4700, "Ω"], ["b", "4R7 (resistor)", 4.7, "Ω"], ["c", "1002 (resistor)", 10000, "Ω"], ["d", "104 (capacitor, in pF)", 100e-9, "F"]];
  Instr.task(document.getElementById("t2"), {
    id: "basics-2-smd",
    title: { en: "Read SMD codes", ar: "اقرأ أكواد SMD", id: "Baca kode SMD" },
    html: { en: "<p>Three digits: two digits, then the number of zeros. Four digits: three digits, then the zeros. Capacitor codes count in pF.</p>", ar: "<p>ثلاثة أرقام: رقمان ثم عدد الأصفار. أربعة أرقام: ثلاثة أرقام ثم الأصفار. أكواد المكثفات تُحسب بالـ pF.</p>", id: "<p>Tiga digit: dua digit, lalu jumlah nol. Empat digit: tiga digit, lalu nolnya. Kode kapasitor dihitung dalam pF.</p>" },
    example: "472 → 4.7 kΩ",
    inputs: SMD.map(function (r) { return { id: r[0], label: r[1], placeholder: r[3] }; }),
    checks: SMD.map(function (r) { return { label: r[1], test: function (c) { return Q(c, r[0], r[2], r[3], 0.001); } }; }),
    hints: [{ en: "1002 = 100 and 2 zeros = 10 000 Ω.", ar: "‏1002 = 100 وصفران = 10 000 Ω.", id: "1002 = 100 dan 2 nol = 10 000 Ω." }, { en: "104 = 10 and 4 zeros = 100 000 pF = 100 nF.", ar: "‏104 = 10 و 4 أصفار = 100 000 pF = 100 nF.", id: "104 = 10 dan 4 nol = 100 000 pF = 100 nF." }]
  });

  Instr.task(document.getElementById("t3"), {
    id: "basics-2-tau",
    title: { en: "Time constant", ar: "ثابت الزمن", id: "Konstanta waktu" },
    html: { en: "<p>9 V charges a 100 µF capacitor through 10 kΩ. Find τ, the time to be (almost) full, and the voltage after 1 τ.</p>", ar: "<p>‏9 V تشحن مكثفاً 100 µF عبر 10 kΩ. أوجد τ، والزمن ليمتلئ (تقريباً)، والجهد بعد τ واحد.</p>", id: "<p>9 V mengisi kapasitor 100 µF lewat 10 kΩ. Cari τ, waktu sampai (hampir) penuh, dan tegangan setelah 1 τ.</p>" },
    example: "τ = 1 s   5 τ = …   V(1 τ) = …",
    inputs: [{ id: "t", label: "τ", placeholder: "s" }, { id: "f", label: "5 τ", placeholder: "s" }, { id: "v", label: "V (1 τ)", placeholder: "V" }],
    checks: [
      { label: "τ = R × C", test: function (c) { return Q(c, "t", 1, "s"); } },
      { label: { en: "Full after 5 τ", ar: "ممتلئ بعد 5 τ", id: "Penuh setelah 5 τ" }, test: function (c) { return Q(c, "f", 5, "s"); } },
      { label: { en: "63 % of 9 V", ar: "‏63 % من 9 V", id: "63 % dari 9 V" }, test: function (c) { return Q(c, "v", 9 * (1 - Math.exp(-1)), "V", 0.015); } }
    ],
    hints: [{ en: "10 kΩ × 100 µF = 1000 ms.", ar: "‏10 kΩ × 100 µF = 1000 ms.", id: "10 kΩ × 100 µF = 1000 ms." }, { en: "0.632 × 9 V = ?", ar: "‏0.632 × 9 V = ؟", id: "0,632 × 9 V = ?" }]
  });

  Instr.task(document.getElementById("t4"), {
    id: "basics-2-filter",
    title: { en: "RC low-pass filter", ar: "مرشح RC للتمرير المنخفض", id: "Filter RC low-pass" },
    html: { en: "<p>R = 1.6 kΩ, C = 100 nF. Find the cut-off frequency. Then: a 10 kHz noise signal comes in. Does it pass, or does it get smaller?</p>", ar: "<p>R = 1.6 kΩ، و C = 100 nF. أوجد تردد القطع. ثم: تدخل إشارة ضجيج 10 kHz. هل تمر أم تصغر؟</p>", id: "<p>R = 1,6 kΩ, C = 100 nF. Cari frekuensi potongnya. Lalu: sinyal derau 10 kHz masuk. Apakah lewat, atau mengecil?</p>" },
    example: "fc ≈ 1 kHz",
    inputs: [{ id: "f", label: "fc", placeholder: "Hz" }, { id: "n", label: "10 kHz", options: [["pass", { en: "passes", ar: "تمر", id: "lewat" }], ["small", { en: "gets smaller", ar: "تصغر", id: "mengecil" }]] }],
    checks: [
      { label: "fc = 1 ÷ (2π R C)", test: function (c) { return Q(c, "f", 1 / (2 * Math.PI * 1600 * 100e-9), "Hz", 0.03); } },
      { label: { en: "10 kHz is above fc", ar: "‏10 kHz فوق fc", id: "10 kHz di atas fc" }, test: function (c) { return c.val("n") === "small"; } }
    ],
    hints: [{ en: "2 × 3.14 × 1600 × 0.0000001 = 0.001. 1 ÷ 0.001 = ?", ar: "‏2 × 3.14 × 1600 × 0.0000001 = 0.001. ‏1 ÷ 0.001 = ؟", id: "2 × 3,14 × 1600 × 0,0000001 = 0,001. 1 ÷ 0,001 = ?" }]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "basics-2-l1",
    title: { en: "Pick a safe capacitor", ar: "اختر مكثفاً آمناً", id: "Pilih kapasitor yang aman" },
    html: { en: "<p>The circuit runs on 12 V. You need a 100 µF electrolytic. Which voltage rating do you buy? Where does the stripe go?</p>", ar: "<p>الدائرة تعمل على 12 V. تحتاج مكثفاً إلكتروليتياً 100 µF. أي جهد مقنّن تشتري؟ وأين يذهب الشريط؟</p>", id: "<p>Rangkaian bekerja di 12 V. Kamu butuh elco 100 µF. Rating tegangan berapa yang dibeli? Ke mana garisnya?</p>" },
    inputs: [
      { id: "v", label: { en: "Voltage rating", ar: "الجهد المقنّن", id: "Rating tegangan" }, options: [["6", "6.3 V"], ["10", "10 V"], ["16", "16 V"], ["25", "25 V"]] },
      { id: "s", label: { en: "Stripe (−) goes to", ar: "الشريط (−) يذهب إلى", id: "Garis (−) ke" }, options: [["gnd", "GND (0 V)"], ["12", "+12 V"]] }
    ],
    checks: [
      { label: { en: "At least 1.5 × 12 V", ar: "على الأقل 1.5 × 12 V", id: "Minimal 1,5 × 12 V" }, test: function (c) { var v = c.val("v"); return v === "25" || (v === "16" ? { en: "16 V is only 1.33 × 12 V. Take the next one.", ar: "‏16 V هي 1.33 × 12 V فقط. خذ التالية.", id: "16 V hanya 1,33 × 12 V. Ambil yang berikutnya." } : false); } },
      { label: { en: "Polarity", ar: "القطبية", id: "Polaritas" }, test: function (c) { return c.val("s") === "gnd"; } }
    ],
    hints: [{ en: "1.5 × 12 V = 18 V. Which rating is the first one above 18 V?", ar: "‏1.5 × 12 V = 18 V. ما أول جهد مقنّن فوق 18 V؟", id: "1,5 × 12 V = 18 V. Rating mana yang pertama di atas 18 V?" }]
  });

  Instr.task(document.getElementById("l2"), {
    id: "basics-2-l2",
    title: { en: "Empty a capacitor safely", ar: "فرّغ مكثفاً بأمان", id: "Kosongkan kapasitor dengan aman" },
    html: { en: "<p>A 220 µF capacitor holds 10 V. You empty it through a 4.7 kΩ resistor. Find τ. What voltage is left after 2 τ?</p>", ar: "<p>مكثف 220 µF فيه 10 V. تفرّغه عبر مقاومة 4.7 kΩ. أوجد τ. كم يبقى من الجهد بعد 2 τ؟</p>", id: "<p>Kapasitor 220 µF berisi 10 V. Kamu mengosongkannya lewat resistor 4,7 kΩ. Cari τ. Berapa tegangan tersisa setelah 2 τ?</p>" },
    example: "τ ≈ 1 s   V(2 τ) = … V",
    inputs: [{ id: "t", label: "τ", placeholder: "s" }, { id: "v", label: "V (2 τ)", placeholder: "V" }],
    checks: [
      { label: "τ", test: function (c) { return Q(c, "t", 4700 * 220e-6, "s"); } },
      { label: { en: "14 % left after 2 τ", ar: "يبقى 14 % بعد 2 τ", id: "Tersisa 14 % setelah 2 τ" }, test: function (c) { return Q(c, "v", 10 * Math.exp(-2), "V", 0.04); } }
    ],
    hints: [{ en: "4.7 kΩ × 220 µF = 1034 ms.", ar: "‏4.7 kΩ × 220 µF = 1034 ms.", id: "4,7 kΩ × 220 µF = 1034 ms." }, { en: "Discharging: after 2 τ, 13.5 % is left.", ar: "التفريغ: بعد 2 τ يبقى 13.5 %.", id: "Membuang: setelah 2 τ, tersisa 13,5 %." }]
  });

  var Rx = 1 / (2 * Math.PI * 1000 * 10e-9);
  Instr.task(document.getElementById("l3"), {
    id: "basics-2-l3",
    title: { en: "Design a 1 kHz low-pass filter", ar: "صمّم مرشح تمرير منخفض 1 kHz", id: "Rancang filter low-pass 1 kHz" },
    html: { en: "<p>You want fc = 1 kHz. You have C = 10 nF. Work out the exact R. Choose the nearest E12 value. Work out the real fc with that value.</p>", ar: "<p>تريد fc = 1 kHz. لديك C = 10 nF. احسب R الدقيقة. اختر أقرب قيمة E12. احسب fc الحقيقي بتلك القيمة.</p>", id: "<p>Kamu ingin fc = 1 kHz. Kamu punya C = 10 nF. Hitung R yang tepat. Pilih nilai E12 terdekat. Hitung fc sebenarnya dengan nilai itu.</p>" },
    example: "R = 15.9 kΩ → E12: … → fc = …",
    inputs: [{ id: "r", label: { en: "Exact R", ar: "R الدقيقة", id: "R tepat" }, placeholder: "kΩ" }, { id: "e", label: "E12", placeholder: "kΩ" }, { id: "f", label: { en: "Real fc", ar: "fc الحقيقي", id: "fc sebenarnya" }, placeholder: "Hz" }],
    checks: [
      { label: "R = 1 ÷ (2π fc C)", test: function (c) { return Q(c, "r", Rx, "Ω", 0.02); } },
      { label: { en: "Nearest E12 value", ar: "أقرب قيمة E12", id: "Nilai E12 terdekat" }, test: function (c) { return Q(c, "e", 15000, "Ω", 0.001); } },
      { label: { en: "fc with the E12 value", ar: "fc بقيمة E12", id: "fc dengan nilai E12" }, test: function (c) { return Q(c, "f", 1 / (2 * Math.PI * 15000 * 10e-9), "Hz", 0.02); } }
    ],
    hints: [{ en: "R = 1 ÷ (6.283 × 1000 × 0.00000001) = 15 915 Ω.", ar: "‏R = 1 ÷ (6.283 × 1000 × 0.00000001) = 15 915 Ω.", id: "R = 1 ÷ (6,283 × 1000 × 0,00000001) = 15 915 Ω." }, { en: "E12 near 15.9: 15 or 18. 15 is closer.", ar: "قيم E12 قرب 15.9: ‏15 أو 18. و 15 أقرب.", id: "E12 dekat 15,9: 15 atau 18. 15 lebih dekat." }]
  });
})();
