/* Circuit design, module 4 "LTspice 2": .ac with AC 1, .meas, .step, .four, high-pass fc. */
(function () {
  "use strict";
  var near = Instr.near, P = Practice.parseSpice;
  function tpl(id) { var t = document.getElementById(id); return t ? t.innerHTML : ""; }
  function sim(slot, o) { var d = document.createElement("div"); slot.appendChild(d); o.sch = tpl(o.kind === "rc-high" ? "schHigh" : "schLow"); return Practice.spice(d, o); }
  function err(s) { return s.error ? { en: "SPICE error: " + s.error, ar: "خطأ SPICE: " + s.error, id: "Error SPICE: " + s.error } : null; }
  var NEED_RUN = { en: "Press ▶ Run.", ar: "اضغط ▶ Run.", id: "Tekan ▶ Run." };

  sim(document.getElementById("spTry"), { kind: "rc-low", start: { src: "PULSE(0 5 0 1u 1u 1m 2m)", R: "1k", C: "100n", dir: ".ac dec 100 10 100k" } });

  /* ---------- your turn 1: Bode and fc ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "design-4-bode",
    title: { en: "Find fc on the Bode plot", ar: "اعثر على fc في رسم بود", id: "Temukan fc di plot Bode" },
    html: { en: "<p>R1 = 1 kΩ, C1 = 100 nF. Make V1 ready for an AC analysis, run <code>.ac dec 100 10 100k</code>, put the cursor on <b>−3 dB</b> and type fc. Check: fc = 1 ÷ (2π × 1 kΩ × 100 nF).</p>", ar: "<p>R1 = 1 kΩ، ‏C1 = 100 nF. جهّز V1 للتحليل المتردد، وشغّل <code>.ac dec 100 10 100k</code>، وضع المؤشر على <b>−3 dB</b> واكتب fc. للتحقق: fc = 1 ÷ (2π × 1 kΩ × 100 nF).</p>", id: "<p>R1 = 1 kΩ, C1 = 100 nF. Siapkan V1 untuk analisis AC, jalankan <code>.ac dec 100 10 100k</code>, letakkan cursor di <b>−3 dB</b> dan ketik fc. Cek: fc = 1 ÷ (2π × 1 kΩ × 100 nF).</p>" },
    example: "V1: AC 1\nf = 1.59 kHz   V(out) = -3.01 dB   phase -45.0°",
    setup: function (slot) { return sim(slot, { kind: "rc-low", start: { src: "0", R: "1k", C: "100n", dir: ".ac dec 100 10 100k" }, lock: ["R", "C"] }); },
    inputs: [{ id: "fc", label: "fc", placeholder: "Hz" }],
    checks: [
      { label: { en: "V1 has AC 1", ar: "V1 فيه AC 1", id: "V1 punya AC 1" }, test: function (c) { var p = c.inst.state().src0; return (!!p && !p.error && p.ac > 0) || { en: "Write AC 1 in V1.", ar: "اكتب AC 1 في V1.", id: "Tulis AC 1 di V1." }; } },
      { label: { en: ".ac run", ar: "تم تشغيل ‎.ac", id: ".ac dijalankan" }, test: function (c) { var s = c.inst.state(); return err(s) || (s.ran && s.analysis.type === ".ac") || NEED_RUN; } },
      { label: { en: "Cursor at −3 dB (± 0.3 dB)", ar: "المؤشر عند −3 dB (± 0.3 dB)", id: "Cursor di −3 dB (± 0,3 dB)" }, test: function (c) { var s = c.inst.state(); return (s.cursor.ys.length && Math.abs(s.cursor.ys[0] + 3.01) <= 0.3) || { en: "Drag the cursor where the curve has fallen by 3 dB.", ar: "اسحب المؤشر حيث انخفض المنحنى 3 dB.", id: "Seret cursor ke tempat kurva turun 3 dB." }; } },
      { label: "fc ≈ 1.59 kHz", test: function (c) { var q = c.q("fc"); return (!!q && q.unit === "Hz" && near(q.v, 1591.5, 0.03)) || { en: "Type the f of the cursor with Hz.", ar: "اكتب f للمؤشر مع Hz.", id: "Ketik f cursor dengan Hz." }; } }
    ],
    hints: [{ en: "V1 can be just: AC 1", ar: "يمكن أن يكون V1 فقط: AC 1", id: "V1 cukup: AC 1" }, { en: "1 ÷ (6.283 × 1000 × 0.0000001) = 1592 Hz.", ar: "1 ÷ (6.283 × 1000 × 0.0000001) = 1592 Hz.", id: "1 ÷ (6,283 × 1000 × 0,0000001) = 1592 Hz." }]
  });

  /* ---------- your turn 2: .meas in steady state ---------- */
  Instr.task(document.getElementById("t2"), {
    id: "design-4-meas",
    title: { en: "Measure the ripple with .meas", ar: "قِس التموّج بـ ‎.meas", id: "Ukur riak dengan .meas" },
    html: { en: "<p>A 1 kHz square wave goes into a slow RC (τ = 1 ms). Run <b>20 ms, but show only from 10 ms</b> (steady state). Add two .meas lines named <code>vpp</code> (peak-to-peak) and <code>vavg</code> (average) of V(out). Copy their results.</p>", ar: "<p>موجة مربعة 1 kHz تدخل دائرة RC بطيئة (τ = 1 ms). شغّل <b>20 ms واعرض فقط من 10 ms</b> (الحالة المستقرة). أضف سطري ‎.meas باسم <code>vpp</code> (من القمة للقمة) و <code>vavg</code> (المتوسط) لـ V(out). انسخ نتائجهما.</p>", id: "<p>Gelombang kotak 1 kHz masuk ke RC lambat (τ = 1 ms). Jalankan <b>20 ms, tapi tampilkan dari 10 ms</b> (kondisi stabil). Tambahkan dua baris .meas bernama <code>vpp</code> (puncak ke puncak) dan <code>vavg</code> (rata-rata) dari V(out). Salin hasilnya.</p>" },
    example: ".tran 0 20m 10m\n.meas tran vpp PP V(out)\n.meas tran vavg AVG V(out)\n→ vpp: 1.224 V   vavg: 2.500 V",
    setup: function (slot) { return sim(slot, { kind: "rc-low", start: { src: "PULSE(0 5 0 1u 1u 0.5m 1m)", R: "1k", C: "1u", dir: ".tran 20m" }, lock: ["src", "R", "C"] }); },
    inputs: [{ id: "pp", label: "vpp", placeholder: "V" }, { id: "av", label: "vavg", placeholder: "V" }],
    checks: [
      { label: { en: ".tran starts showing at 10 ms or later", ar: "‎.tran يبدأ العرض عند 10 ms أو بعدها", id: ".tran mulai tampil di 10 ms atau setelahnya" }, test: function (c) { var s = c.inst.state(); return err(s) || (s.ran && s.analysis.type === ".tran" && s.analysis.start >= 0.01 * 0.999) || { en: "Write the start time as the third number: .tran 0 20m 10m", ar: "اكتب زمن البدء كرقم ثالث: ‎.tran 0 20m 10m", id: "Tulis waktu mulai sebagai angka ketiga: .tran 0 20m 10m" }; } },
      { label: { en: ".meas vpp and vavg in the log", ar: "‎.meas vpp و vavg في السجل", id: ".meas vpp dan vavg di log" }, test: function (c) { var m = c.inst.state().meas; return (m.vpp !== undefined && m.vpp !== null && m.vavg !== undefined && m.vavg !== null) || { en: "Name them exactly vpp and vavg.", ar: "سمِّهما بالضبط vpp و vavg.", id: "Beri nama persis vpp dan vavg." }; } },
      { label: { en: "vpp copied with unit", ar: "vpp منسوخة بالوحدة", id: "vpp disalin dengan satuan" }, test: function (c) { var m = c.inst.state().meas, q = c.q("pp"); return !!q && q.unit === "V" && m.vpp && near(q.v, m.vpp, 0.01); } },
      { label: { en: "vavg copied with unit", ar: "vavg منسوخة بالوحدة", id: "vavg disalin dengan satuan" }, test: function (c) { var m = c.inst.state().meas, q = c.q("av"); return !!q && q.unit === "V" && m.vavg && near(q.v, m.vavg, 0.01); } }
    ],
    hints: [{ en: "PP = peak to peak, AVG = average. One .meas per line.", ar: "PP = من القمة للقمة، AVG = المتوسط. ‏‎.meas واحد في كل سطر.", id: "PP = puncak ke puncak, AVG = rata-rata. Satu .meas per baris." }]
  });

  /* ---------- your turn 3: .step ---------- */
  Instr.task(document.getElementById("t3"), {
    id: "design-4-step",
    title: { en: "Which resistor gives fc closest to 1 kHz?", ar: "أي مقاومة تعطي fc الأقرب إلى 1 kHz؟", id: "Resistor mana yang memberi fc paling dekat 1 kHz?" },
    html: { en: "<p>The BOM has 1 kΩ, 1.5 kΩ and 2.2 kΩ. C1 = 100 nF. Write R1 = <code>{R}</code>, step the three values in <b>one run</b> of <code>.ac dec 100 10 100k</code>, put the cursor at 1 kHz and choose.</p>", ar: "<p>في الـ BOM: ‏1 kΩ و 1.5 kΩ و 2.2 kΩ. ‏C1 = 100 nF. اكتب R1 = <code>{R}</code>، وامسح القيم الثلاث في <b>تشغيل واحد</b> لـ <code>.ac dec 100 10 100k</code>، وضع المؤشر عند 1 kHz واختر.</p>", id: "<p>BOM punya 1 kΩ, 1,5 kΩ dan 2,2 kΩ. C1 = 100 nF. Tulis R1 = <code>{R}</code>, step ketiga nilai dalam <b>satu run</b> <code>.ac dec 100 10 100k</code>, letakkan cursor di 1 kHz lalu pilih.</p>" },
    example: ".step param R list 1k 1.5k 2.2k\n.ac dec 100 10 100k\nf = 1.000 kHz   [1k] V(out) = …   [1.5k] V(out) = …   [2.2k] …",
    setup: function (slot) { return sim(slot, { kind: "rc-low", start: { src: "AC 1", R: "1k", C: "100n", dir: ".ac dec 100 10 100k" }, lock: ["src", "C"] }); },
    inputs: [{ id: "r", label: { en: "Best R1", ar: "أفضل R1", id: "R1 terbaik" }, options: [["1k", "1 kΩ"], ["1.5k", "1.5 kΩ"], ["2.2k", "2.2 kΩ"]] }],
    checks: [
      { label: { en: "R1 = {R}", ar: "R1 = {R}", id: "R1 = {R}" }, test: function (c) { return /^\{\s*r\s*\}$/i.test(c.inst.state().R.trim()) || { en: "Write {R} with curly braces in R1.", ar: "اكتب {R} بأقواس معقوفة في R1.", id: "Tulis {R} dengan kurung kurawal di R1." }; } },
      { label: { en: "Three steps in one .ac run", ar: "ثلاث خطوات في تشغيل ‎.ac واحد", id: "Tiga step dalam satu run .ac" }, test: function (c) { var s = c.inst.state(); if (err(s)) return err(s); if (!s.ran || s.analysis.type !== ".ac") return NEED_RUN; var v = (s.steps || []).map(function (x) { return Math.round(x); }); return (v.length === 3 && v.indexOf(1000) >= 0 && v.indexOf(1500) >= 0 && v.indexOf(2200) >= 0) || { en: "Use .step param R list 1k 1.5k 2.2k", ar: "استخدم ‎.step param R list 1k 1.5k 2.2k", id: "Pakai .step param R list 1k 1.5k 2.2k" }; } },
      { label: { en: "Best value chosen", ar: "تم اختيار أفضل قيمة", id: "Nilai terbaik dipilih" }, test: function (c) { return c.val("r") === "1.5k" || (c.val("r") ? { en: "At 1 kHz, which curve is closest to −3 dB?", ar: "عند 1 kHz، أي منحنى أقرب إلى −3 dB؟", id: "Di 1 kHz, kurva mana paling dekat −3 dB?" } : false); } }
    ],
    hints: [{ en: "fc = 1 ÷ (2π R C). For 1 kHz you need about 1.6 kΩ.", ar: "fc = 1 ÷ (2π R C). لـ 1 kHz تحتاج حوالي 1.6 kΩ.", id: "fc = 1 ÷ (2π R C). Untuk 1 kHz butuh sekitar 1,6 kΩ." }]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "design-4-l1",
    title: { en: "The .ac plot is a flat line at the bottom", ar: "رسم ‎.ac خط مسطح في الأسفل", id: "Grafik .ac garis datar di bawah" },
    inputs: [{ id: "a", label: { en: "Why?", ar: "لماذا؟", id: "Kenapa?" }, options: [["ac", { en: "V1 has no AC value", ar: "V1 ليس له قيمة AC", id: "V1 tidak punya nilai AC" }], ["r", { en: "R1 is too big", ar: "R1 كبيرة جداً", id: "R1 terlalu besar" }], ["tran", { en: ".tran is too short", ar: "‎.tran قصير جداً", id: ".tran terlalu pendek" }]] }],
    checks: [{ label: { en: "Answer", ar: "الجواب", id: "Jawaban" }, test: function (c) { return c.val("a") === "ac"; } }]
  });
  Instr.task(document.getElementById("l2"), {
    id: "design-4-l2",
    title: { en: "THD of a filtered square wave", ar: "THD لموجة مربعة بعد الترشيح", id: "THD gelombang kotak yang difilter" },
    html: { en: "<p>Add <code>.four 1k V(out)</code> and run. Copy the THD from the log. Then answer: is the output a clean sine?</p>", ar: "<p>أضف <code>.four 1k V(out)</code> وشغّل. انسخ THD من السجل. ثم أجب: هل الخرج موجة جيبية نظيفة؟</p>", id: "<p>Tambahkan <code>.four 1k V(out)</code> dan jalankan. Salin THD dari log. Lalu jawab: apakah output sinus yang bersih?</p>" },
    setup: function (slot) { return sim(slot, { kind: "rc-low", start: { src: "PULSE(0 1 0 1u 1u 0.5m 1m)", R: "1k", C: "100n", dir: ".tran 0 10m 5m" }, lock: ["src", "R", "C"] }); },
    inputs: [{ id: "thd", label: "THD", placeholder: "%" }, { id: "clean", label: { en: "Clean sine?", ar: "جيبية نظيفة؟", id: "Sinus bersih?" }, options: [["yes", { en: "Yes (THD below 1 %)", ar: "نعم (THD أقل من 1 %)", id: "Ya (THD di bawah 1 %)" }], ["no", { en: "No", ar: "لا", id: "Tidak" }]] }],
    checks: [
      { label: { en: ".four in the log", ar: "‎.four في السجل", id: ".four di log" }, test: function (c) { var f = c.inst.state().four; return (!!f && !f.error && f.thd !== null) || NEED_RUN; } },
      { label: { en: "THD copied", ar: "تم نسخ THD", id: "THD disalin" }, test: function (c) { var f = c.inst.state().four, q = c.q("thd"); return !!f && !!q && q.unit === "%" && near(q.v, f.thd, 0.02); } },
      { label: { en: "Verdict", ar: "الحكم", id: "Keputusan" }, test: function (c) { return c.val("clean") === "no"; } }
    ]
  });
  Instr.task(document.getElementById("l3"), {
    id: "design-4-l3",
    title: { en: "fc of a high-pass, measured by .meas", ar: "fc لمرشح تمرير عالٍ بواسطة ‎.meas", id: "fc high-pass, diukur dengan .meas" },
    html: { en: "<p>C1 = 22 nF, R1 = 4.7 kΩ in a high-pass. Write a .meas named <code>fc</code> that finds where mag(V(out)) = 0.7071. Run .ac and copy the result.</p>", ar: "<p>C1 = 22 nF و R1 = 4.7 kΩ في مرشح تمرير عالٍ. اكتب ‎.meas باسم <code>fc</code> يجد أين mag(V(out)) = 0.7071. شغّل ‎.ac وانسخ النتيجة.</p>", id: "<p>C1 = 22 nF, R1 = 4,7 kΩ dalam high-pass. Tulis .meas bernama <code>fc</code> yang mencari titik mag(V(out)) = 0,7071. Jalankan .ac dan salin hasilnya.</p>" },
    example: ".meas ac fc WHEN mag(V(out))=0.7071\n→ fc: f=1.539 kHz",
    setup: function (slot) { return sim(slot, { kind: "rc-high", start: { src: "AC 1", R: "4.7k", C: "22n", dir: ".ac dec 100 10 100k" }, lock: ["src", "R", "C"] }); },
    inputs: [{ id: "fc", label: "fc", placeholder: "Hz" }],
    checks: [
      { label: { en: ".meas fc found a value", ar: "‎.meas fc وجد قيمة", id: ".meas fc menemukan nilai" }, test: function (c) { var s = c.inst.state(); return err(s) || (s.ran && !!s.meas.fc) || { en: "Write .meas ac fc WHEN mag(V(out))=0.7071 and run .ac.", ar: "اكتب ‎.meas ac fc WHEN mag(V(out))=0.7071 وشغّل ‎.ac.", id: "Tulis .meas ac fc WHEN mag(V(out))=0.7071 lalu jalankan .ac." }; } },
      { label: "fc ≈ 1.54 kHz", test: function (c) { var q = c.q("fc"), s = c.inst.state(); return !!q && q.unit === "Hz" && !!s.meas.fc && near(q.v, s.meas.fc, 0.01) && near(q.v, 1 / (2 * Math.PI * 4700 * 22e-9), 0.02); } }
    ]
  });
})();
