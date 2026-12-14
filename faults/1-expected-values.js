/* Fault finding, module 1 "Know the good values": expected voltages, bands, power-off resistance. */
(function () {
  "use strict";
  var near = Instr.near;
  function num(c, id) { var q = c.q(id); return q ? q.v : null; }
  function has(seen, a, b, k) { return (k + ":" + a + "-" + b) in seen || (k + ":" + b + "-" + a) in seen; }
  function get(seen, a, b, k) { var x = seen[k + ":" + a + "-" + b]; return x !== undefined ? x : seen[k + ":" + b + "-" + a]; }

  FB1.board(document.getElementById("fbTry"), { power: true, mode: "vdc" });

  /* ---------- your turn 1: expected values, no meter ---------- */
  var EXP = { TP1: 9, TP2: 8.3, TP3: 5, TP4: 2.5 };
  Instr.task(document.getElementById("t1"), {
    id: "faults-1-expected",
    title: { en: "Write the expected values", ar: "اكتب القيم المتوقعة", id: "Tulis nilai harapan" },
    html: { en: "<p>No meter this time. Use the schematic and the rules in step 4. Input is 9.0 V.</p>", ar: "<p>بدون مقياس هذه المرة. استخدم المخطط والقواعد في الخطوة 4. الدخل 9.0 V.</p>", id: "<p>Kali ini tanpa multimeter. Pakai skema dan aturan di langkah 4. Input 9,0 V.</p>" },
    example: "TP1 9 V · TP2 … · TP3 … · TP4 … · TP5 …",
    inputs: ["TP1", "TP2", "TP3", "TP4", "TP5"].map(function (t) { return { id: t, label: t, placeholder: "V" }; }),
    checks: Object.keys(EXP).map(function (t) { return { label: t, test: function (c) { return near(num(c, t), EXP[t], 0.03); } }; }).concat([
      { label: "TP5", test: function (c) { var v = num(c, "TP5"); return v !== null && v >= 1.7 && v <= 2.3 || { en: "A red LED takes about 1.8–2.2 V.", ar: "الـ LED الأحمر يأخذ حوالي 1.8–2.2 V.", id: "LED merah mengambil sekitar 1,8–2,2 V." }; } }]),
    hints: [{ en: "TP2: the diode D1 takes 0.7 V.", ar: "TP2: الدايود D1 يأخذ 0.7 V.", id: "TP2: dioda D1 mengambil 0,7 V." }, { en: "TP4: 5 × 10k ÷ (10k + 10k).", ar: "TP4: 5 × 10k ÷ (10k + 10k).", id: "TP4: 5 × 10k ÷ (10k + 10k)." }]
  });

  /* ---------- your turn 2: bands ---------- */
  Instr.task(document.getElementById("t2"), {
    id: "faults-1-band",
    title: { en: "Pass band ±5 %", ar: "نطاق النجاح ±5 %", id: "Rentang lulus ±5 %" },
    html: { en: "<p>The test spec says ±5 % for TP3 and TP4. Type the lowest and highest value that still pass.</p>", ar: "<p>مواصفة الاختبار تقول ±5 % لـ TP3 و TP4. اكتب أقل وأعلى قيمة ما زالت ناجحة.</p>", id: "<p>Spesifikasi uji menyebut ±5 % untuk TP3 dan TP4. Ketik nilai terendah dan tertinggi yang masih lulus.</p>" },
    example: "TP1 (9 V ± 5 %): 8.55 V … 9.45 V",
    inputs: [{ id: "a", label: { en: "TP3 lowest", ar: "TP3 الأدنى", id: "TP3 terendah" }, placeholder: "V" }, { id: "b", label: { en: "TP3 highest", ar: "TP3 الأعلى", id: "TP3 tertinggi" }, placeholder: "V" },
      { id: "c", label: { en: "TP4 lowest", ar: "TP4 الأدنى", id: "TP4 terendah" }, placeholder: "V" }, { id: "d", label: { en: "TP4 highest", ar: "TP4 الأعلى", id: "TP4 tertinggi" }, placeholder: "V" }],
    checks: [
      { label: "4.75 V", test: function (c) { return near(num(c, "a"), 4.75, 0.004); } }, { label: "5.25 V", test: function (c) { return near(num(c, "b"), 5.25, 0.004); } },
      { label: "2.375 V", test: function (c) { return near(num(c, "c"), 2.375, 0.004); } }, { label: "2.625 V", test: function (c) { return near(num(c, "d"), 2.625, 0.004); } }
    ],
    hints: [{ en: "5 % of 2.5 V = 0.125 V.", ar: "5 % من 2.5 V = 0.125 V.", id: "5 % dari 2,5 V = 0,125 V." }]
  });

  /* ---------- your turn 3: power-off resistance ---------- */
  Instr.task(document.getElementById("t3"), {
    id: "faults-1-ohm",
    title: { en: "Measure the good resistances", ar: "قِس المقاومات السليمة", id: "Ukur resistansi yang benar" },
    html: { en: "<p>Power off, meter in Ω. Measure TP3–GND, TP4–GND and TP3–TP5. Type the readings with units.</p>", ar: "<p>التغذية مفصولة، المقياس على Ω. قِس TP3–GND و TP4–GND و TP3–TP5. اكتب القراءات بالوحدات.</p>", id: "<p>Daya mati, multimeter di Ω. Ukur TP3–GND, TP4–GND dan TP3–TP5. Ketik hasilnya dengan satuan.</p>" },
    example: "TP3–GND 19.84 kΩ",
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return FB1.board(d, { power: false, mode: "ohm", look: false }); },
    inputs: [{ id: "a", label: "TP3–GND", placeholder: "kΩ" }, { id: "b", label: "TP4–GND", placeholder: "kΩ" }, { id: "c", label: "TP3–TP5", placeholder: "Ω" }],
    checks: [["a", "TP3", "GND", 20000], ["b", "TP4", "GND", 10000], ["c", "TP3", "TP5", 330]].map(function (x) {
      return { label: x[1] + "–" + x[2], test: function (c) {
        var s = c.inst.state().seen;
        if (!has(s, x[1], x[2], "R")) return { en: "Measure " + x[1] + "–" + x[2] + " in Ω with the power off.", ar: "قِس " + x[1] + "–" + x[2] + " بالـ Ω والتغذية مفصولة.", id: "Ukur " + x[1] + "–" + x[2] + " dalam Ω dengan daya mati." };
        var q = c.q(x[0]); if (!q) return false;
        if (q.unit && q.unit !== "Ω") return { en: "Use Ω or kΩ.", ar: "استخدم Ω أو kΩ.", id: "Pakai Ω atau kΩ." };
        return near(q.v, get(s, x[1], x[2], "R"), 0.03) || (near(q.v * 1000, get(s, x[1], x[2], "R"), 0.03) ? { en: "Add the k: kΩ.", ar: "أضف k: ‏kΩ.", id: "Tambahkan k: kΩ." } : false);
      } };
    })
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "faults-1-l1",
    title: { en: "On a good FB-1 board …", ar: "في لوحة FB-1 سليمة …", id: "Di papan FB-1 yang baik …" },
    inputs: [
      { id: "a", label: { en: "the LED D2 is …", ar: "الـ LED D2 …", id: "LED D2 …" }, options: [["on", { en: "on", ar: "مضاء", id: "menyala" }], ["off", { en: "off", ar: "مطفأ", id: "mati" }]] },
      { id: "b", label: { en: "TP3 shows …", ar: "TP3 يُظهر …", id: "TP3 menunjukkan …" }, options: [["9", "9 V"], ["5", "5 V"], ["0", "0 V"]] },
      { id: "c", label: { en: "TP1–GND with the power off shows …", ar: "TP1–GND والتغذية مفصولة يُظهر …", id: "TP1–GND dengan daya mati menunjukkan …" }, options: [["ol", "OL"], ["0", "0 Ω"]] }
    ],
    checks: [{ label: "LED", test: function (c) { return c.val("a") === "on"; } }, { label: "TP3", test: function (c) { return c.val("b") === "5"; } }, { label: "TP1–GND", test: function (c) { return c.val("c") === "ol" || (c.val("c") ? { en: "0 Ω would be a short circuit.", ar: "‏0 Ω يعني قصراً.", id: "0 Ω berarti korsleting." } : false); } }]
  });
  Instr.task(document.getElementById("l2"), {
    id: "faults-1-l2",
    title: { en: "Expected TP4 with other resistors", ar: "TP4 المتوقع بمقاومات أخرى", id: "TP4 harapan dengan resistor lain" },
    inputs: [{ id: "a", label: "R1 = 10k, R2 = 4.7k", placeholder: "V" }, { id: "b", label: "R1 = 22k, R2 = 10k", placeholder: "V" }],
    checks: [{ label: "≈ 1.60 V", test: function (c) { return near(num(c, "a"), 5 * 4.7 / 14.7, 0.02); } }, { label: "≈ 1.56 V", test: function (c) { return near(num(c, "b"), 5 * 10 / 32, 0.02); } }],
    hints: [{ en: "V × R2 ÷ (R1 + R2), with V = 5 V.", ar: "V × R2 ÷ (R1 + R2)، مع V = 5 V.", id: "V × R2 ÷ (R1 + R2), dengan V = 5 V." }]
  });
  Instr.task(document.getElementById("l3"), {
    id: "faults-1-l3",
    title: { en: "Worst-case band for TP4", ar: "نطاق أسوأ حالة لـ TP4", id: "Rentang worst case TP4" },
    html: { en: "<p>78L05: 4.75–5.25 V. R1 and R2: 10 kΩ ± 5 %. Find the lowest and highest TP4 a <b>good</b> board can show.</p>", ar: "<p>78L05: ‏4.75–5.25 V. ‏R1 و R2: ‏10 kΩ ± 5 %. اعثر على أقل وأعلى TP4 يمكن أن تُظهره لوحة <b>سليمة</b>.</p>", id: "<p>78L05: 4,75–5,25 V. R1 dan R2: 10 kΩ ± 5 %. Cari TP4 terendah dan tertinggi yang bisa muncul di papan yang <b>baik</b>.</p>" },
    example: "max = 5.25 × 10.5k ÷ (9.5k + 10.5k)",
    inputs: [{ id: "lo", label: { en: "Lowest", ar: "الأدنى", id: "Terendah" }, placeholder: "V" }, { id: "hi", label: { en: "Highest", ar: "الأعلى", id: "Tertinggi" }, placeholder: "V" }],
    checks: [{ label: "≈ 2.26 V", test: function (c) { return near(num(c, "lo"), 4.75 * 9.5 / 20, 0.01); } }, { label: "≈ 2.76 V", test: function (c) { return near(num(c, "hi"), 5.25 * 10.5 / 20, 0.01); } }],
    hints: [{ en: "Lowest: low supply, R2 low (9.5k), R1 high (10.5k).", ar: "الأدنى: تغذية منخفضة، R2 منخفضة (9.5k)، R1 مرتفعة (10.5k).", id: "Terendah: catu rendah, R2 rendah (9,5k), R1 tinggi (10,5k)." }]
  });
})();
