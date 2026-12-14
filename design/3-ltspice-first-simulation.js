/* Circuit design, module 3 "LTspice 1": the mini SPICE on the page, transient runs, cursor, units and tau. */
(function () {
  "use strict";
  var near = Instr.near, P = Practice.parseSpice;
  function tpl(id) { var t = document.getElementById(id); return t ? t.innerHTML : ""; }
  function sim(slot, o) { var d = document.createElement("div"); slot.appendChild(d); o.sch = tpl(o.kind === "rc-high" ? "schHigh" : "schLow"); return Practice.spice(d, o); }
  var PUL = "PULSE(0 5 0 1u 1u 1m 2m)";

  sim(document.getElementById("spTry"), { kind: "rc-low", start: { src: PUL, R: "1k", C: "100n", dir: ".tran 4m" } });

  function ranTran(s, minStop) {
    if (s.error) return { en: "SPICE error: " + s.error, ar: "خطأ SPICE: " + s.error, id: "Error SPICE: " + s.error };
    if (!s.ran || !s.analysis || s.analysis.type !== ".tran") return { en: "Write a .tran line and press ▶ Run.", ar: "اكتب سطر ‎.tran واضغط ▶ Run.", id: "Tulis baris .tran dan tekan ▶ Run." };
    if (minStop && s.analysis.stop < minStop * 0.999) return { en: "The run is too short: you see less than needed.", ar: "المحاكاة قصيرة جداً: ترى أقل مما يلزم.", id: "Simulasinya terlalu pendek: yang terlihat kurang." };
    return true;
  }

  /* ---------- your turn 1 ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "design-3-first",
    title: { en: "Two periods, cursor at τ", ar: "دورتان، والمؤشر عند τ", id: "Dua periode, cursor di τ" },
    html: { en: "<p>V1 is <code>" + PUL + "</code>: one period is 2 ms. Write a <code>.tran</code> that shows <b>two periods</b> (not more than 10 ms), run it, put the cursor at <b>t = 100 µs</b> (= τ) and type the value of V(out).</p>", ar: "<p>V1 هو <code>" + PUL + "</code>: الدورة الواحدة 2 ms. اكتب <code>.tran</code> يُظهر <b>دورتين</b> (ليس أكثر من 10 ms)، شغّله، ضع المؤشر عند <b>t = 100 µs</b> (= τ) واكتب قيمة V(out).</p>", id: "<p>V1 adalah <code>" + PUL + "</code>: satu periode 2 ms. Tulis <code>.tran</code> yang menampilkan <b>dua periode</b> (tidak lebih dari 10 ms), jalankan, letakkan cursor di <b>t = 100 µs</b> (= τ) dan ketik nilai V(out).</p>" },
    example: ".tran 4m\nt = 100.0 µs   V(out) = 3.16 V",
    setup: function (slot) { return sim(slot, { kind: "rc-low", start: { src: PUL, R: "1k", C: "100n", dir: "" }, lock: ["src", "R", "C"] }); },
    inputs: [{ id: "v", label: { en: "V(out) at t = 100 µs", ar: "V(out) عند t = 100 µs", id: "V(out) di t = 100 µs" }, placeholder: "V" }],
    checks: [
      { label: { en: ".tran shows two periods (4 ms to 10 ms)", ar: "‎.tran يُظهر دورتين (4 ms إلى 10 ms)", id: ".tran menampilkan dua periode (4 ms sampai 10 ms)" }, test: function (c) { var s = c.inst.state(), r = ranTran(s, 4e-3); if (r !== true) return r; return s.analysis.stop <= 10e-3 * 1.001 || { en: "Too long: the edges become very thin. Use 4m to 10m.", ar: "طويل جداً: تصبح الحواف رفيعة. استخدم 4m إلى 10m.", id: "Terlalu panjang: tepinya jadi sangat tipis. Pakai 4m sampai 10m." }; } },
      { label: { en: "Cursor at 100 µs (± 10 µs)", ar: "المؤشر عند 100 µs (± 10 µs)", id: "Cursor di 100 µs (± 10 µs)" }, test: function (c) { var s = c.inst.state(); return (s.ran && s.cursor.x !== null && Math.abs(s.cursor.x - 1e-4) <= 1e-5) || { en: "Drag the cursor near the left edge. Use the arrow keys for small steps.", ar: "اسحب المؤشر قرب الحافة اليسرى. استخدم الأسهم لخطوات صغيرة.", id: "Seret cursor dekat tepi kiri. Pakai tombol panah untuk langkah kecil." }; } },
      { label: { en: "Value typed with unit, same as the cursor", ar: "القيمة مكتوبة بالوحدة، مثل المؤشر", id: "Nilai diketik dengan satuan, sama dengan cursor" }, test: function (c) { var s = c.inst.state(), q = c.q("v"); if (!q || q.unit !== "V") return { en: "Type a number and V, like 3.16 V.", ar: "اكتب رقماً و V، مثل 3.16 V.", id: "Ketik angka dan V, seperti 3.16 V." }; return (s.cursor.ys.length && near(q.v, s.cursor.ys[0], 0.02) && near(q.v, 3.16, 0.04)) || { en: "Read the number next to V(out) under the plot.", ar: "اقرأ الرقم بجانب V(out) تحت الرسم.", id: "Baca angka di sebelah V(out) di bawah grafik." }; } }
    ],
    hints: [{ en: "Two periods of 2 ms = 4 ms. Write .tran 4m", ar: "دورتان من 2 ms = 4 ms. اكتب ‎.tran 4m", id: "Dua periode 2 ms = 4 ms. Tulis .tran 4m" }, { en: "With .tran 4m, 100 µs is very close to the left edge: 1/40 of the width.", ar: "مع ‎.tran 4m تكون 100 µs قريبة جداً من الحافة اليسرى: 1/40 من العرض.", id: "Dengan .tran 4m, 100 µs sangat dekat tepi kiri: 1/40 lebar." }, { en: "Expected: 5 V × 0.632 = 3.16 V.", ar: "المتوقع: 5 V × 0.632 = 3.16 V.", id: "Perkiraan: 5 V × 0,632 = 3,16 V." }]
  });

  /* ---------- your turn 2: units ---------- */
  Instr.task(document.getElementById("t2"), {
    id: "design-3-units",
    title: { en: "Type the values the SPICE way", ar: "اكتب القيم بطريقة SPICE", id: "Ketik nilai dengan cara SPICE" },
    html: { en: "<p>The task says: <b>R1 = 4.7 MΩ</b>, <b>C1 = 22 pF</b>, V1 a pulse of <b>0 to 3.3 V</b>, period <b>1 ms</b>, half on, edges 1 µs. Type them into the fields, add <code>.tran 3m</code> and run.</p>", ar: "<p>المهمة تقول: <b>R1 = 4.7 MΩ</b>، <b>C1 = 22 pF</b>، و V1 نبضة من <b>0 إلى 3.3 V</b>، الدورة <b>1 ms</b>، نصفها تشغيل، والحواف 1 µs. اكتبها في الحقول، وأضف <code>.tran 3m</code> وشغّل.</p>", id: "<p>Soal menyebut: <b>R1 = 4.7 MΩ</b>, <b>C1 = 22 pF</b>, V1 pulsa <b>0 sampai 3,3 V</b>, periode <b>1 ms</b>, setengah menyala, tepi 1 µs. Ketik ke kolom, tambahkan <code>.tran 3m</code> lalu jalankan.</p>" },
    example: "R1: 4.7meg   C1: 22p\nV1: PULSE(0 3.3 0 1u 1u 0.5m 1m)",
    setup: function (slot) { return sim(slot, { kind: "rc-low", start: { src: "PULSE(0 1 0 1u 1u 1m 2m)", R: "1k", C: "1n", dir: "" } }); },
    checks: [
      { label: "R1 = 4.7 MΩ", test: function (c) { var v = P(c.inst.state().R); if (v === null) return false; if (near(v, 4.7e-3, 0.01)) return { en: "4.7M is 4.7 milli-ohm in SPICE! Write 4.7meg.", ar: "‏4.7M تعني 4.7 ملّي أوم في SPICE! اكتب 4.7meg.", id: "4.7M itu 4,7 mili-ohm di SPICE! Tulis 4.7meg." }; return near(v, 4.7e6, 0.001); } },
      { label: "C1 = 22 pF", test: function (c) { var v = P(c.inst.state().C); return v !== null && near(v, 22e-12, 0.001); } },
      { label: { en: "V1: 0 → 3.3 V, 0.5 ms on, 1 ms period", ar: "V1: ‏0 ← 3.3 V، ‏0.5 ms تشغيل، دورة 1 ms", id: "V1: 0 → 3,3 V, 0,5 ms menyala, periode 1 ms" }, test: function (c) { var p = c.inst.state().src0; if (!p || p.error || !p.pulse) return { en: "Write PULSE( … ) with 7 numbers.", ar: "اكتب PULSE( … ) بسبعة أرقام.", id: "Tulis PULSE( … ) dengan 7 angka." }; var x = p.pulse; return x[0] === 0 && near(x[1], 3.3, 0.001) && near(x[5], 5e-4, 0.01) && near(x[6], 1e-3, 0.001) && x[3] <= 2e-6 && x[4] <= 2e-6; } },
      { label: { en: "Run with .tran 3m", ar: "شغّل مع ‎.tran 3m", id: "Run dengan .tran 3m" }, test: function (c) { return ranTran(c.inst.state(), 3e-3); } }
    ],
    hints: [{ en: "Mega = meg. Pico = p.", ar: "ميغا = meg. بيكو = p.", id: "Mega = meg. Piko = p." }, { en: "PULSE(V1 V2 Tdelay Trise Tfall Ton Tperiod)", ar: "PULSE(V1 V2 Tdelay Trise Tfall Ton Tperiod)", id: "PULSE(V1 V2 Tdelay Trise Tfall Ton Tperiod)" }]
  });

  /* ---------- your turn 3: tau ---------- */
  Instr.task(document.getElementById("t3"), {
    id: "design-3-tau",
    title: { en: "Calculate τ, then prove it", ar: "احسب τ ثم أثبته", id: "Hitung τ, lalu buktikan" },
    html: { en: "<p>R1 = 10 kΩ, C1 = 47 nF, a 0 → 5 V step at t = 0. Calculate τ. Then run, and find with the cursor the time when V(out) reaches <b>3.16 V</b>.</p>", ar: "<p>R1 = 10 kΩ، ‏C1 = 47 nF، قفزة 0 ← 5 V عند t = 0. احسب τ. ثم شغّل، وابحث بالمؤشر عن الزمن الذي يصل فيه V(out) إلى <b>3.16 V</b>.</p>", id: "<p>R1 = 10 kΩ, C1 = 47 nF, lompatan 0 → 5 V di t = 0. Hitung τ. Lalu jalankan, dan cari dengan cursor waktu saat V(out) mencapai <b>3,16 V</b>.</p>" },
    example: "τ = 470 µs   (cursor: t = 470 µs, V(out) = 3.16 V)",
    setup: function (slot) { return sim(slot, { kind: "rc-low", start: { src: "PULSE(0 5 0 1u 1u 10m 20m)", R: "10k", C: "47n", dir: ".tran 3m" }, lock: ["src", "R", "C"] }); },
    inputs: [{ id: "tau", label: { en: "τ calculated", ar: "τ المحسوب", id: "τ dihitung" }, placeholder: "s" }, { id: "t", label: { en: "time from the cursor", ar: "الزمن من المؤشر", id: "waktu dari cursor" }, placeholder: "s" }],
    checks: [
      { label: { en: "τ = 470 µs", ar: "τ = 470 µs", id: "τ = 470 µs" }, test: function (c) { var q = c.q("tau"); return (!!q && q.unit === "s" && near(q.v, 4.7e-4, 0.01)) || { en: "τ = R × C = 10 000 × 0.000 000 047. Write the unit s (with a prefix).", ar: "τ = R × C = 10 000 × 0.000 000 047. اكتب الوحدة s (مع بادئة).", id: "τ = R × C = 10 000 × 0,000 000 047. Tulis satuan s (dengan awalan)." }; } },
      { label: { en: "Simulation run", ar: "تم تشغيل المحاكاة", id: "Simulasi sudah dijalankan" }, test: function (c) { return ranTran(c.inst.state(), 1e-3); } },
      { label: { en: "Cursor where V(out) = 3.16 V, time typed", ar: "المؤشر حيث V(out) = 3.16 V، والزمن مكتوب", id: "Cursor di V(out) = 3,16 V, waktu diketik" }, test: function (c) { var s = c.inst.state(), q = c.q("t"); if (!s.cursor.ys.length || Math.abs(s.cursor.ys[0] - 3.16) > 0.08) return { en: "Move the cursor until V(out) shows about 3.16 V.", ar: "حرّك المؤشر حتى يُظهر V(out) حوالي 3.16 V.", id: "Geser cursor sampai V(out) sekitar 3,16 V." }; return (!!q && q.unit === "s" && near(q.v, s.cursor.x, 0.03) && near(q.v, 4.7e-4, 0.05)) || { en: "Type the t value of the cursor with its unit.", ar: "اكتب قيمة t للمؤشر مع وحدتها.", id: "Ketik nilai t cursor dengan satuannya." }; } }
    ],
    hints: [{ en: "10 kΩ × 47 nF = 470 µs (k × n = µ).", ar: "10 kΩ × 47 nF = 470 µs ‏(k × n = µ).", id: "10 kΩ × 47 nF = 470 µs (k × n = µ)." }]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "design-3-l1",
    title: { en: "Make it slower", ar: "اجعله أبطأ", id: "Buat lebih lambat" },
    html: { en: "<p>Change R1 so the curve rises <b>more slowly</b> than with 1k, keep C1. Run. Then answer.</p>", ar: "<p>غيّر R1 بحيث يصعد المنحنى <b>ببطء أكبر</b> مما مع 1k، وأبقِ C1. شغّل. ثم أجب.</p>", id: "<p>Ganti R1 supaya kurva naik <b>lebih lambat</b> dibanding 1k, C1 tetap. Jalankan. Lalu jawab.</p>" },
    setup: function (slot) { return sim(slot, { kind: "rc-low", start: { src: PUL, R: "1k", C: "100n", dir: ".tran 4m" }, lock: ["src", "C"] }); },
    inputs: [{ id: "a", label: { en: "A bigger R makes τ", ar: "R أكبر يجعل τ", id: "R lebih besar membuat τ" }, options: [["big", { en: "bigger (slower)", ar: "أكبر (أبطأ)", id: "lebih besar (lebih lambat)" }], ["small", { en: "smaller (faster)", ar: "أصغر (أسرع)", id: "lebih kecil (lebih cepat)" }]] }],
    checks: [
      { label: { en: "R1 bigger than 1 kΩ, run done", ar: "R1 أكبر من 1 kΩ، وتم التشغيل", id: "R1 lebih dari 1 kΩ, sudah dijalankan" }, test: function (c) { var s = c.inst.state(), v = P(s.R); return !!v && v > 1000 && s.ran; } },
      { label: { en: "Answer", ar: "الجواب", id: "Jawaban" }, test: function (c) { return c.val("a") === "big"; } }
    ]
  });
  Instr.task(document.getElementById("l2"), {
    id: "design-3-l2",
    title: { en: "What does this PULSE make?", ar: "ماذا يصنع هذا الـ PULSE؟", id: "Apa yang dibuat PULSE ini?" },
    html: { en: "<p><code>PULSE(0 12 0 10n 10n 250u 1m)</code></p>", ar: "<p><code>PULSE(0 12 0 10n 10n 250u 1m)</code></p>", id: "<p><code>PULSE(0 12 0 10n 10n 250u 1m)</code></p>" },
    example: "high 12 V   f = …   duty = …",
    inputs: [{ id: "hi", label: { en: "High level", ar: "المستوى العالي", id: "Level tinggi" }, placeholder: "V" }, { id: "f", label: { en: "Frequency", ar: "التردد", id: "Frekuensi" }, placeholder: "Hz" }, { id: "d", label: { en: "Duty cycle", ar: "نسبة التشغيل", id: "Duty cycle" }, placeholder: "%" }],
    checks: [
      { label: "12 V", test: function (c) { var q = c.q("hi"); return !!q && q.unit === "V" && near(q.v, 12, 0.001); } },
      { label: "1 kHz", test: function (c) { var q = c.q("f"); return (!!q && q.unit === "Hz" && near(q.v, 1000, 0.001)) || { en: "f = 1 ÷ Tperiod = 1 ÷ 1 ms.", ar: "f = 1 ÷ Tperiod = 1 ÷ 1 ms.", id: "f = 1 ÷ Tperiod = 1 ÷ 1 ms." }; } },
      { label: "25 %", test: function (c) { var q = c.q("d"); return (!!q && q.unit === "%" && near(q.v, 25, 0.03)) || { en: "duty = Ton ÷ Tperiod × 100.", ar: "النسبة = Ton ÷ Tperiod × 100.", id: "duty = Ton ÷ Tperiod × 100." }; } }
    ]
  });
  Instr.task(document.getElementById("l3"), {
    id: "design-3-l3",
    title: { en: "High-pass: what is left after τ?", ar: "التمرير العالي: ماذا يبقى بعد τ؟", id: "High-pass: berapa yang tersisa setelah τ?" },
    html: { en: "<p>C1 and R1 swap places. Now V(out) jumps up at the edge and then <b>falls</b>. Run, put the cursor at t = τ = 100 µs and type V(out). Expected: 5 V × 0.368.</p>", ar: "<p>تبادل C1 و R1 مكانيهما. الآن يقفز V(out) عند الحافة ثم <b>ينخفض</b>. شغّل، ضع المؤشر عند t = τ = 100 µs واكتب V(out). المتوقع: 5 V × 0.368.</p>", id: "<p>C1 dan R1 bertukar tempat. Sekarang V(out) melompat naik di tepi lalu <b>turun</b>. Jalankan, letakkan cursor di t = τ = 100 µs dan ketik V(out). Perkiraan: 5 V × 0,368.</p>" },
    example: "t = 100.0 µs   V(out) = 1.84 V",
    setup: function (slot) { return sim(slot, { kind: "rc-high", start: { src: PUL, R: "1k", C: "100n", dir: ".tran 4m" }, lock: ["src", "R", "C"] }); },
    inputs: [{ id: "v", label: "V(out)", placeholder: "V" }],
    checks: [
      { label: { en: "Cursor at 100 µs (± 10 µs)", ar: "المؤشر عند 100 µs (± 10 µs)", id: "Cursor di 100 µs (± 10 µs)" }, test: function (c) { var s = c.inst.state(); return s.ran && s.cursor.x !== null && Math.abs(s.cursor.x - 1e-4) <= 1e-5; } },
      { label: "V(out) ≈ 1.84 V", test: function (c) { var s = c.inst.state(), q = c.q("v"); return !!q && q.unit === "V" && s.cursor.ys.length && near(q.v, s.cursor.ys[0], 0.03) && near(q.v, 1.84, 0.06); } }
    ]
  });
})();
