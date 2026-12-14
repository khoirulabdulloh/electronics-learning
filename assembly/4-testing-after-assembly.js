/* Assembly, module 4 "Testing after assembly": power-off checks, safe power-up with a current limit, test points, test record. */
(function () {
  "use strict";
  var near = Instr.near;
  function has(seen, a, b, kind) { return (kind + ":" + a + "-" + b) in seen || (kind + ":" + b + "-" + a) in seen; }

  /* ---------- try it ---------- */
  FB1.board(document.getElementById("offTry"), { power: false, mode: "ohm", look: false });

  /* ---------- your turn 1: power-off check ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "assembly-4-off",
    title: { en: "Check for a short before power", ar: "افحص القصر قبل التشغيل", id: "Cek korsleting sebelum diberi daya" },
    html: { en: "<p>Power stays <b>off</b>. Measure TP1–GND and TP3–GND in Ω. Then answer.</p>", ar: "<p>التغذية تبقى <b>مفصولة</b>. قِس TP1–GND و TP3–GND بالـ Ω. ثم أجب.</p>", id: "<p>Daya tetap <b>mati</b>. Ukur TP1–GND dan TP3–GND dalam Ω. Lalu jawab.</p>" },
    example: "TP1 → GND: OL Ω   TP3 → GND: 19.84 kΩ",
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return FB1.board(d, { power: false, mode: "ohm", look: false }); },
    inputs: [{ id: "s", label: { en: "Is there a short circuit (close to 0 Ω)?", ar: "هل يوجد قصر (قريب من 0 Ω)؟", id: "Apakah ada korsleting (mendekati 0 Ω)?" }, options: [["no", { en: "No: safe to power", ar: "لا: آمن للتشغيل", id: "Tidak: aman diberi daya" }], ["yes", { en: "Yes: do not power", ar: "نعم: لا تشغّل", id: "Ya: jangan diberi daya" }]] }],
    checks: [
      { label: "TP1–GND (Ω)", test: function (c) { return has(c.inst.state().seen, "TP1", "GND", "R") || { en: "Measure TP1 to GND in Ω with the power off.", ar: "قِس TP1 إلى GND بالـ Ω والتغذية مفصولة.", id: "Ukur TP1 ke GND dalam Ω dengan daya mati." }; } },
      { label: "TP3–GND (Ω)", test: function (c) { return has(c.inst.state().seen, "TP3", "GND", "R"); } },
      { label: { en: "Power still off", ar: "التغذية ما زالت مفصولة", id: "Daya masih mati" }, test: function (c) { return !c.inst.state().power || { en: "Switch the power off: a resistance test needs the power off.", ar: "افصل التغذية: اختبار المقاومة يحتاج التغذية مفصولة.", id: "Matikan daya: uji resistansi harus saat daya mati." }; } },
      { label: { en: "Answer", ar: "الإجابة", id: "Jawaban" }, test: function (c) { return c.val("s") === "no"; } }
    ]
  });

  /* ---------- your turn 2: safe power-up ---------- */
  var LOADS = [{ id: "none", kind: "none", label: { en: "Nothing", ar: "لا شيء", id: "Tidak ada" } }, { id: "fb1", kind: "r", r: 726, pmax: 1, label: { en: "Your FB-1 board", ar: "لوحة FB-1 الخاصة بك", id: "Papan FB-1 kamu" } }];
  Instr.task(document.getElementById("t2"), {
    id: "assembly-4-psu",
    title: { en: "Power up safely", ar: "شغّل بأمان", id: "Nyalakan dengan aman" },
    html: { en: "<p>Set <b>9.0 V</b> and a current limit of <b>50 mA or less</b> while the output is off. Then connect your FB-1 board and switch the output on. Type the current you read.</p>", ar: "<p>اضبط <b>9.0 V</b> وحد تيار <b>50 mA أو أقل</b> والمخرج مطفأ. ثم وصّل لوحة FB-1 وشغّل المخرج. اكتب التيار الذي تقرؤه.</p>", id: "<p>Atur <b>9,0 V</b> dan batas arus <b>50 mA atau kurang</b> saat output mati. Lalu sambungkan papan FB-1 dan nyalakan output. Ketik arus yang terbaca.</p>" },
    example: { en: "9.00 V  0.012 A  CV  →  12 mA", ar: "9.00 V  0.012 A  CV  ←  12 mA", id: "9,00 V  0,012 A  CV  →  12 mA" },
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return Instr.psu(d, { loads: LOADS, vset: 0, ilim: 1 }); },
    inputs: [{ id: "i", label: { en: "Current", ar: "التيار", id: "Arus" }, placeholder: "mA" }],
    checks: [
      { label: "9.0 V", test: function (c) { return near(c.inst.state().vset, 9, 0.006); } },
      { label: { en: "Limit set before power", ar: "الحد مضبوط قبل التشغيل", id: "Batas diatur sebelum daya" }, test: function (c) {
        var ev = c.inst.state().events.filter(function (e) { return e.load === "fb1"; });
        if (!ev.length) return { en: "Connect your FB-1 board with the output on.", ar: "وصّل لوحة FB-1 والمخرج يعمل.", id: "Sambungkan papan FB-1 dengan output menyala." };
        return ev.every(function (e) { return e.ilim <= 0.05 + 1e-9 && e.vset <= 9.05; }) || { en: "The board got power with a limit over 50 mA (or more than 9 V). Switch off, set the limit, try again.", ar: "حصلت اللوحة على تغذية بحد أكبر من 50 mA (أو أكثر من 9 V). أطفئ واضبط الحد وحاول مجدداً.", id: "Papan mendapat daya dengan batas di atas 50 mA (atau lebih dari 9 V). Matikan, atur batas, coba lagi." };
      } },
      { label: { en: "Board on, CV", ar: "اللوحة تعمل، CV", id: "Papan menyala, CV" }, test: function (c) { var s = c.inst.state(); return s.out && s.load === "fb1" && s.mode === "CV" || { en: "Output on, FB-1 connected, CV lamp lit (the limit must be above the board current).", ar: "المخرج يعمل، FB-1 موصولة، مصباح CV مضاء (الحد يجب أن يكون أكبر من تيار اللوحة).", id: "Output menyala, FB-1 tersambung, lampu CV menyala (batas harus di atas arus papan)." }; } },
      { label: "≈ 12 mA", test: function (c) { var q = c.q("i"); if (!q) return false; var v = q.unit === "A" ? q.v : q.v; if (v > 1) v = v / 1000; return near(v, 9 / 726, 0.08) || (near(v * 1000, 9 / 726, 0.08) ? { en: "Write the unit: 12 mA (or 0.012 A).", ar: "اكتب الوحدة: 12 mA (أو 0.012 A).", id: "Tulis satuannya: 12 mA (atau 0,012 A)." } : false); } }
    ],
    hints: [{ en: "Output OFF shows the settings. Use −0.1 / −0.01 on the current limit to get 0.05 A or less.", ar: "عند إطفاء المخرج تظهر الإعدادات. استخدم −0.1 / −0.01 على حد التيار لتصل إلى 0.05 A أو أقل.", id: "Saat output OFF yang tampil adalah pengaturan. Pakai −0.1 / −0.01 di batas arus sampai 0,05 A atau kurang." }]
  });

  /* ---------- your turn 3: test points ---------- */
  var E = FB1.expected();
  var TPS = ["TP2", "TP3", "TP4", "TP5"];
  Instr.task(document.getElementById("t3"), {
    id: "assembly-4-tp",
    title: { en: "Measure the test points", ar: "قِس نقاط الاختبار", id: "Ukur titik uji" },
    html: { en: "<p>Power on, meter in V⎓, black probe on GND. Measure TP2 to TP5 and type the readings with units.</p>", ar: "<p>التغذية تعمل، المقياس على V⎓، المجس الأسود على GND. قِس TP2 إلى TP5 واكتب القراءات بالوحدات.</p>", id: "<p>Daya menyala, multimeter di V⎓, probe hitam di GND. Ukur TP2 sampai TP5 dan ketik hasilnya dengan satuan.</p>" },
    example: "TP2 8.3 V · TP3 5.0 V · TP4 2.5 V · TP5 ≈ 2.0 V",
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return FB1.board(d, { power: true, mode: "vdc", look: false }); },
    inputs: TPS.map(function (t) { return { id: t, label: t, placeholder: "V" }; }),
    checks: TPS.map(function (t) {
      return { label: t, test: function (c) {
        if (!c.inst.measured(t)) return { en: "Measure " + t + " to GND first.", ar: "قِس " + t + " إلى GND أولاً.", id: "Ukur " + t + " ke GND dulu." };
        var q = c.q(t); if (!q || (q.unit && q.unit !== "V")) return { en: "Type a voltage, like 5.0 V.", ar: "اكتب جهداً، مثل 5.0 V.", id: "Ketik tegangan, seperti 5,0 V." };
        return near(q.v, E[t], 0.04);
      } };
    })
  });

  /* ---------- level up ---------- */
  var PF = [["pass", { en: "Pass", ar: "نجاح", id: "Lulus" }], ["fail", { en: "Fail", ar: "فشل", id: "Gagal" }]];
  Instr.task(document.getElementById("l1"), {
    id: "assembly-4-l1",
    title: { en: "Pass or fail? (tolerance ±5 %)", ar: "نجاح أم فشل؟ (التفاوت ±5 %)", id: "Lulus atau gagal? (toleransi ±5 %)" },
    html: { en: "<p>±5 % of 5.00 V = ±0.25 V, so TP3 may be 4.75 V to 5.25 V. TP4: 2.375 V to 2.625 V.</p>", ar: "<p>±5 % من 5.00 V = ±0.25 V، إذن TP3 يمكن أن يكون من 4.75 V إلى 5.25 V. ‏TP4: من 2.375 V إلى 2.625 V.</p>", id: "<p>±5 % dari 5,00 V = ±0,25 V, jadi TP3 boleh 4,75 V sampai 5,25 V. TP4: 2,375 V sampai 2,625 V.</p>" },
    inputs: [{ id: "a", label: "TP3 = 4.86 V", options: PF }, { id: "b", label: "TP3 = 4.60 V", options: PF }, { id: "c", label: "TP4 = 2.43 V", options: PF }, { id: "d", label: "TP4 = 2.70 V", options: PF }],
    checks: [{ label: "4.86 V", test: function (c) { return c.val("a") === "pass"; } }, { label: "4.60 V", test: function (c) { return c.val("b") === "fail"; } }, { label: "2.43 V", test: function (c) { return c.val("c") === "pass"; } }, { label: "2.70 V", test: function (c) { return c.val("d") === "fail"; } }]
  });

  var LB = [{ id: "none", kind: "none", label: { en: "Nothing", ar: "لا شيء", id: "Tidak ada" } }, { id: "b", kind: "short", label: { en: "Board B (from a classmate)", ar: "اللوحة B (من زميل)", id: "Papan B (dari teman)" } }];
  Instr.task(document.getElementById("l2"), {
    id: "assembly-4-l2",
    title: { en: "Board B has a problem", ar: "اللوحة B فيها مشكلة", id: "Papan B bermasalah" },
    html: { en: "<p>Set 9.0 V and 50 mA, connect board B and switch on. Watch the lamps and the numbers.</p>", ar: "<p>اضبط 9.0 V و 50 mA، وصّل اللوحة B وشغّل. راقب المصابيح والأرقام.</p>", id: "<p>Atur 9,0 V dan 50 mA, sambungkan papan B lalu nyalakan. Perhatikan lampu dan angkanya.</p>" },
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return Instr.psu(d, { loads: LB, vset: 9, ilim: 0.05 }); },
    inputs: [
      { id: "a", label: { en: "Which lamp is lit?", ar: "أي مصباح مضاء؟", id: "Lampu mana yang menyala?" }, options: [["cv", "CV"], ["cc", "CC"]] },
      { id: "b", label: { en: "The voltage at the output is …", ar: "الجهد عند المخرج …", id: "Tegangan di output …" }, options: [["9", "≈ 9 V"], ["0", "≈ 0 V"]] },
      { id: "c", label: { en: "What do you do?", ar: "ماذا تفعل؟", id: "Apa yang kamu lakukan?" }, options: [["off", { en: "Switch off, then look for the short with Ω", ar: "أطفئ ثم ابحث عن القصر بالـ Ω", id: "Matikan, lalu cari korsleting dengan Ω" }], ["up", { en: "Raise the current limit", ar: "ارفع حد التيار", id: "Naikkan batas arus" }]] }
    ],
    checks: [
      { label: { en: "Tried it", ar: "جرّبت", id: "Sudah dicoba" }, test: function (c) { return c.inst.state().events.some(function (e) { return e.load === "b"; }) || { en: "Connect board B with the output on.", ar: "وصّل اللوحة B والمخرج يعمل.", id: "Sambungkan papan B dengan output menyala." }; } },
      { label: { en: "Limit kept small", ar: "الحد بقي صغيراً", id: "Batas tetap kecil" }, test: function (c) { return c.inst.state().events.filter(function (e) { return e.load === "b"; }).every(function (e) { return e.ilim <= 0.05 + 1e-9; }); } },
      { label: { en: "Lamp", ar: "المصباح", id: "Lampu" }, test: function (c) { return c.val("a") === "cc"; } },
      { label: { en: "Voltage", ar: "الجهد", id: "Tegangan" }, test: function (c) { return c.val("b") === "0"; } },
      { label: { en: "Action", ar: "الإجراء", id: "Tindakan" }, test: function (c) { return c.val("c") === "off" || (c.val("c") ? { en: "More current only makes the short hotter.", ar: "تيار أكبر يجعل القصر أسخن فقط.", id: "Arus lebih besar hanya membuat korsleting makin panas." } : false); } }
    ]
  });

  Instr.task(document.getElementById("l3"), {
    id: "assembly-4-l3",
    title: { en: "Is 12 mA right? Prove it.", ar: "هل 12 mA صحيح؟ أثبت ذلك.", id: "Apakah 12 mA benar? Buktikan." },
    html: { en: "<p>Measured: TP3 = 5.00 V, TP5 = 1.98 V, R3 = 330 Ω, R1 + R2 = 20 kΩ. The 78L05 itself uses about 3 mA.</p>", ar: "<p>المقيس: TP3 = 5.00 V، ‏TP5 = 1.98 V، ‏R3 = 330 Ω، ‏R1 + R2 = 20 kΩ. الـ 78L05 نفسه يستهلك حوالي 3 mA.</p>", id: "<p>Terukur: TP3 = 5,00 V, TP5 = 1,98 V, R3 = 330 Ω, R1 + R2 = 20 kΩ. 78L05 sendiri memakai sekitar 3 mA.</p>" },
    example: "I_LED = (5.00 − 1.98) ÷ 330",
    inputs: [{ id: "led", label: { en: "LED current", ar: "تيار الـ LED", id: "Arus LED" }, placeholder: "mA" }, { id: "tot", label: { en: "Total supply current", ar: "تيار التغذية الكلي", id: "Arus catu total" }, placeholder: "mA" }],
    checks: [
      { label: "≈ 9.2 mA", test: function (c) { var q = c.q("led"); return !!q && near(q.v > 1 ? q.v / 1000 : q.v, 3.02 / 330, 0.04); } },
      { label: "≈ 12.4 mA", test: function (c) { var q = c.q("tot"); return !!q && near(q.v > 1 ? q.v / 1000 : q.v, 3.02 / 330 + 0.00025 + 0.003, 0.05); } }
    ],
    hints: [{ en: "Divider: 5 V ÷ 20 kΩ = 0.25 mA.", ar: "المقسم: 5 V ÷ 20 kΩ = 0.25 mA.", id: "Pembagi: 5 V ÷ 20 kΩ = 0,25 mA." }, { en: "Total = LED + divider + 78L05.", ar: "الكلي = LED + المقسم + 78L05.", id: "Total = LED + pembagi + 78L05." }]
  });
})();
