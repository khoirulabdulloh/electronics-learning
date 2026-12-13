/* Instruments, module 4 "Oscilloscope 2: measure": try-it scope with Measure and cursors, and the checked tasks. */
(function () {
  "use strict";
  var near = Instr.near, eng = Instr.eng;
  function scopeIn(slot, o) { var d = document.createElement("div"); slot.appendChild(d); return Instr.scope(d, o); }
  function typed(c, id, unit, want, rel, what) {
    var q = c.q(id);
    if (!q) return { en: "Type a number and a unit for " + what + ".", ar: "اكتب رقماً ووحدة لـ " + what + ".", id: "Ketik angka dan satuan untuk " + what + "." };
    if (q.unit !== unit) return { en: "The unit for " + what + " is " + unit + ".", ar: "وحدة " + what + " هي " + unit + ".", id: "Satuan untuk " + what + " adalah " + unit + "." };
    return near(q.v, want, rel) || { en: what + " is not close enough yet (more than " + Math.round(rel * 100) + " % away).", ar: what + " ليست قريبة بما يكفي بعد (البعد أكثر من " + Math.round(rel * 100) + " %).", id: what + " belum cukup dekat (selisih lebih dari " + Math.round(rel * 100) + " %)." };
  }
  function measOn(name, key) {
    return function (c) {
      var s = c.inst.state();
      if (s.meas.indexOf(key) < 0) return { en: "Turn on " + name + " in Measure.", ar: "شغّل " + name + " في القياس.", id: "Nyalakan " + name + " di Ukur." };
      var m = s.m[0]; if (!m) return false;
      if (m[key] === null || m[key] === undefined) return { en: name + " shows \"?\" or \"<\". Fix the screen first (see Step 3).", ar: name + " يعرض \"?\" أو \"<\". أصلح الشاشة أولاً (انظر الخطوة 3).", id: name + " menunjukkan \"?\" atau \"<\". Perbaiki layar dulu (lihat Langkah 3)." };
      return true;
    };
  }

  scopeIn(document.getElementById("scopeTry"), {
    channels: [{ sig: { shape: "square", freq: 2000, vpp: 5, offset: 2.5, duty: 0.25, rise: 5e-7 }, probe: 10 }],
    start: { ch: [{ vdiv: 1, probe: 10, pos: -2.5 }], tdiv: 2e-4, trig: { level: 2.4 } }
  });

  Instr.task(document.getElementById("t1"), {
    id: "instr-4-cursor",
    title: { en: "Frequency with time cursors", ar: "التردد بمؤشري الزمن", id: "Frekuensi dengan cursor waktu" },
    html: { en: "<p>This scope has no Measure buttons. Choose Cursors → Time. Put cursor A on one rising zero crossing and cursor B on the next one: exactly one period. Read 1/ΔT.</p>", ar: "<p>هذا الراسم ليس فيه أزرار قياس. اختر المؤشرات ← الزمن. ضع المؤشر A على عبور صاعد للصفر والمؤشر B على العبور التالي: دور واحد بالضبط. اقرأ 1/ΔT.</p>", id: "<p>Osiloskop ini tidak punya tombol Measure. Pilih Cursor → Waktu. Letakkan cursor A di satu titik nol naik dan cursor B di titik nol naik berikutnya: tepat satu periode. Baca 1/ΔT.</p>" },
    example: "ΔT 303.0 µs   1/ΔT 3.300 kHz",
    setup: function (slot) {
      return scopeIn(slot, { channels: [{ sig: { shape: "triangle", freq: 3300, vpp: 2 }, probe: 1 }], start: { ch: [{ vdiv: 0.5 }], tdiv: 1e-4, trig: { level: 0 } }, show: ["horiz", "cur", "run"] });
    },
    inputs: [{ id: "f", label: { en: "Frequency", ar: "التردد", id: "Frekuensi" }, placeholder: "kHz" }],
    checks: [
      { label: { en: "Time cursors on exactly one period (within 3 %)", ar: "مؤشرا الزمن على دور واحد بالضبط (ضمن 3 %)", id: "Cursor waktu tepat satu periode (dalam 3 %)" }, test: function (c) { var s = c.inst.state(); if (s.cur.mode !== "time") return { en: "Choose Cursors → Time.", ar: "اختر المؤشرات ← الزمن.", id: "Pilih Cursor → Waktu." }; return near(s.cur.dt, 1 / 3300, 0.03) || { en: "ΔT is " + eng(s.cur.dt, "s") + ". One period is from one rising crossing to the next.", ar: "ΔT يساوي " + eng(s.cur.dt, "s") + ". الدور الواحد من عبور صاعد إلى التالي.", id: "ΔT = " + eng(s.cur.dt, "s") + ". Satu periode dari satu titik naik ke titik naik berikutnya." }; } },
      { label: { en: "Frequency typed with unit", ar: "التردد مكتوب مع الوحدة", id: "Frekuensi diketik dengan satuan" }, test: function (c) { return typed(c, "f", "Hz", 3300, 0.03, "f"); } }
    ],
    hints: [{ en: "The trigger point (middle of the screen) is a rising zero crossing. Put A there (slider about 500).", ar: "نقطة الزناد (وسط الشاشة) هي عبور صاعد للصفر. ضع A هناك (المنزلق حوالي 500).", id: "Titik trigger (tengah layar) adalah titik nol naik. Letakkan A di sana (slider sekitar 500)." }, { en: "You can drag the cursor lines on the screen too.", ar: "يمكنك أيضاً سحب خطوط المؤشرات على الشاشة.", id: "Kamu juga bisa menyeret garis cursor di layar." }]
  });

  Instr.task(document.getElementById("t2"), {
    id: "instr-4-measure",
    title: { en: "Measure a PWM signal", ar: "قِس إشارة PWM", id: "Ukur sinyal PWM" },
    html: { en: "<p>A ×10 probe is on a PWM pin. Set the screen up well (module 3), turn on Freq, Vpp and Duty, and copy the three values.</p>", ar: "<p>مجس ×10 على طرف PWM. جهّز الشاشة جيداً (الوحدة 3)، شغّل Freq و Vpp و Duty، وانسخ القيم الثلاث.</p>", id: "<p>Probe ×10 terpasang di pin PWM. Atur layar dengan baik (modul 3), nyalakan Freq, Vpp dan Duty, lalu salin ketiga nilainya.</p>" },
    example: "f = 2.000 kHz   Vpp = 5.000 V   Duty = 25.0 %",
    setup: function (slot) {
      return scopeIn(slot, { channels: [{ sig: { shape: "square", freq: 2000, vpp: 5, offset: 2.5, duty: 0.25, rise: 5e-7 }, probe: 10 }], start: { ch: [{ vdiv: 0.1, probe: 1 }], tdiv: 2e-3, trig: { level: 0.3 } }, show: ["vert", "horiz", "trig", "meas", "run"] });
    },
    inputs: [{ id: "f", label: "Freq", placeholder: "kHz" }, { id: "v", label: "Vpp", placeholder: "V" }, { id: "d", label: "Duty", placeholder: "%" }],
    checks: [
      { label: { en: "Freq is on and shows a number", ar: "Freq يعمل ويعرض رقماً", id: "Freq menyala dan menunjukkan angka" }, test: measOn("Freq", "freq") },
      { label: { en: "Vpp is on and shows a number", ar: "Vpp يعمل ويعرض رقماً", id: "Vpp menyala dan menunjukkan angka" }, test: measOn("Vpp", "vpp") },
      { label: { en: "Duty is on and shows a number", ar: "Duty يعمل ويعرض رقماً", id: "Duty menyala dan menunjukkan angka" }, test: measOn("Duty", "duty") },
      { label: { en: "The probe setting is right (Vpp is real)", ar: "إعداد المجس صحيح (Vpp حقيقي)", id: "Pengaturan probe benar (Vpp asli)" }, test: function (c) { return c.inst.state().probeOk[0]; } },
      { label: { en: "Three values typed with units", ar: "ثلاث قيم مكتوبة مع الوحدات", id: "Tiga nilai diketik dengan satuan" }, test: function (c) { var a = typed(c, "f", "Hz", 2000, 0.02, "Freq"); if (a !== true) return a; a = typed(c, "v", "V", 5, 0.03, "Vpp"); if (a !== true) return a; return typed(c, "d", "%", 25, 0.06, "Duty"); } }
    ],
    hints: [{ en: "First the probe: ×10. Then 1 V/div with the ground marker 2.5 squares down, 200 µs/div, trigger 2.5 V.", ar: "أولاً المجس: ×10. ثم 1 V/div مع علامة الأرضي 2.5 مربع للأسفل، و 200 µs/div، والزناد 2.5 V.", id: "Pertama probe: ×10. Lalu 1 V/div dengan tanda ground 2,5 kotak ke bawah, 200 µs/div, trigger 2,5 V." }]
  });

  Instr.task(document.getElementById("t3"), {
    id: "instr-4-rise",
    title: { en: "Rise time of a fast edge", ar: "زمن الصعود لحافة سريعة", id: "Rise time tepi yang cepat" },
    html: { en: "<p>A 3.3 V clock at 50 kHz. Measure the rise time of the rising edge. The number is only right when you zoom in: the edge must be at least half a square wide. Keep the edge in the middle (horizontal position 0).</p>", ar: "<p>ساعة 3.3 V بتردد 50 kHz. قِس زمن صعود الحافة الصاعدة. الرقم صحيح فقط عندما تكبّر: يجب أن يكون عرض الحافة نصف مربع على الأقل. أبقِ الحافة في الوسط (الموضع الأفقي 0).</p>", id: "<p>Clock 3,3 V pada 50 kHz. Ukur rise time tepi naik. Angkanya hanya benar kalau kamu memperbesar: lebar tepi minimal setengah kotak. Biarkan tepi di tengah (posisi horizontal 0).</p>" },
    example: "Rise(1) 250.0 ns   at 200 ns/div",
    setup: function (slot) {
      return scopeIn(slot, { channels: [{ sig: { shape: "square", freq: 50000, vpp: 3.3, offset: 1.65, rise: 2.5e-7 }, probe: 1 }], start: { ch: [{ vdiv: 1, pos: -2 }], tdiv: 5e-6, trig: { level: 1.6 }, meas: ["rise"] }, show: ["vert", "horiz", "trig", "meas", "run"] });
    },
    inputs: [{ id: "r", label: { en: "Rise time", ar: "زمن الصعود", id: "Rise time" }, placeholder: "ns" }],
    checks: [
      { label: { en: "Rise is on and shows a number (not \"<\")", ar: "Rise يعمل ويعرض رقماً (ليس \"<\")", id: "Rise menyala dan menunjukkan angka (bukan \"<\")" }, test: measOn("Rise", "rise") },
      { label: { en: "Zoomed in: time/div 500 ns or less", ar: "مكبَّر: time/div يساوي 500 ns أو أقل", id: "Diperbesar: time/div 500 ns atau kurang" }, test: function (c) { return c.inst.state().tdiv <= 5e-7 + 1e-12; } },
      { label: { en: "Triggered on the rising edge, position 0", ar: "الزناد على الحافة الصاعدة، الموضع 0", id: "Trigger di tepi naik, posisi 0" }, test: function (c) { var s = c.inst.state(); return s.triggered && s.trig.edge === "rise" && s.hpos === 0; } },
      { label: { en: "Rise time typed (error below 5 %)", ar: "زمن الصعود مكتوب (الخطأ أقل من 5 %)", id: "Rise time diketik (galat di bawah 5 %)" }, test: function (c) { return typed(c, "r", "s", 2.5e-7, 0.05, "Rise"); } }
    ],
    hints: [{ en: "Turn time/div down step by step and watch Rise: when \"<\" goes away, the value is real.", ar: "اخفض time/div خطوة بخطوة وراقب Rise: عندما تختفي \"<\" تصبح القيمة حقيقية.", id: "Turunkan time/div langkah demi langkah dan lihat Rise: saat \"<\" hilang, nilainya asli." }, { en: "Write ns (or n, like 250 ns).", ar: "اكتب ns (مثل 250 ns).", id: "Tulis ns (seperti 250 ns)." }]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "instr-4-l1",
    title: { en: "Read ΔT, find f", ar: "اقرأ ΔT واحسب f", id: "Baca ΔT, cari f" },
    html: { en: "<p>The cursors are already on one period. Read ΔT under the screen and work out the frequency yourself. Then compare with 1/ΔT.</p>", ar: "<p>المؤشران على دور واحد مسبقاً. اقرأ ΔT تحت الشاشة واحسب التردد بنفسك. ثم قارن مع 1/ΔT.</p>", id: "<p>Cursor sudah berada di satu periode. Baca ΔT di bawah layar dan hitung frekuensinya sendiri. Lalu bandingkan dengan 1/ΔT.</p>" },
    example: "T = 2.5 ms → f = 1 ÷ 0.0025 s = 400 Hz",
    setup: function (slot) {
      var s = scopeIn(slot, { channels: [{ sig: { shape: "square", freq: 400, vpp: 4, offset: 0 }, probe: 1 }], start: { ch: [{ vdiv: 1 }], tdiv: 1e-3, trig: { level: 0 } }, show: [] });
      s.set(function (st) { st.cur.mode = "time"; st.cur.a = 500; st.cur.b = 750; });
      return s;
    },
    inputs: [{ id: "t", label: "T", placeholder: "ms" }, { id: "f", label: "f", placeholder: "Hz" }],
    checks: [
      { label: "T = 2.5 ms", test: function (c) { return typed(c, "t", "s", 2.5e-3, 0.02, "T"); } },
      { label: "f = 400 Hz", test: function (c) { return typed(c, "f", "Hz", 400, 0.02, "f"); } }
    ],
    hints: [{ en: "2.5 ms = 0.0025 s. 1 ÷ 0.0025 = 400.", ar: "2.5 ms = 0.0025 s. ‏1 ÷ 0.0025 = 400.", id: "2,5 ms = 0,0025 s. 1 ÷ 0,0025 = 400." }]
  });

  Instr.task(document.getElementById("l2"), {
    id: "instr-4-l2",
    title: { en: "Calculated vs measured", ar: "المحسوب مقابل المقاس", id: "Hitungan vs ukuran" },
    html: { en: "<p>A 555 astable: R1 = 1 kΩ, R2 = 10 kΩ, C = 68 nF. Calculate <code>f = 1.44 ÷ ((R1 + 2·R2) · C)</code>. Read the measured frequency on the scope. Work out the error in %. The task allows 5 %.</p>", ar: "<p>مؤقّت 555 مهتز: R1 = 1 kΩ و R2 = 10 kΩ و C = 68 nF. احسب <code>f = 1.44 ÷ ((R1 + 2·R2) · C)</code>. اقرأ التردد المقاس على الراسم. احسب الخطأ بالـ %. المهمة تسمح بـ 5 %.</p>", id: "<p>555 astabil: R1 = 1 kΩ, R2 = 10 kΩ, C = 68 nF. Hitung <code>f = 1.44 ÷ ((R1 + 2·R2) · C)</code>. Baca frekuensi terukur di osiloskop. Hitung galatnya dalam %. Tugas mengizinkan 5 %.</p>" },
    example: "expected 1008 Hz   measured 1.046 kHz   error 3.8 %   → OK",
    setup: function (slot) {
      return scopeIn(slot, { channels: [{ sig: { shape: "square", freq: 1046, vpp: 9, offset: 4.5, duty: 0.524, rise: 1e-7 }, probe: 10 }], start: { ch: [{ vdiv: 2, probe: 10, pos: -2.5 }], tdiv: 5e-4, trig: { level: 4.4 }, meas: ["freq", "duty"] }, show: [] });
    },
    inputs: [{ id: "e", label: { en: "Expected f", ar: "f المتوقع", id: "f perkiraan" }, placeholder: "Hz" }, { id: "err", label: { en: "Error", ar: "الخطأ", id: "Galat" }, placeholder: "%" },
      { id: "ok", label: { en: "Within 5 %?", ar: "ضمن 5 %؟", id: "Dalam 5 %?" }, options: [["yes", { en: "Yes, OK", ar: "نعم، مقبول", id: "Ya, OK" }], ["no", { en: "No, not OK", ar: "لا، غير مقبول", id: "Tidak, tidak OK" }]] }],
    checks: [
      { label: { en: "Expected f ≈ 1008 Hz", ar: "f المتوقع ≈ 1008 Hz", id: "f perkiraan ≈ 1008 Hz" }, test: function (c) { return typed(c, "e", "Hz", 1.44 / (21000 * 68e-9), 0.01, "f"); } },
      { label: { en: "Error ≈ 3.7 %", ar: "الخطأ ≈ 3.7 %", id: "Galat ≈ 3,7 %" }, test: function (c) { var want = Math.abs(1046 - 1.44 / (21000 * 68e-9)) / (1.44 / (21000 * 68e-9)) * 100; return typed(c, "err", "%", want, 0.06, "error %"); } },
      { label: { en: "Verdict", ar: "الحكم", id: "Keputusan" }, test: function (c) { return c.val("ok") === "yes"; } }
    ],
    hints: [{ en: "R1 + 2·R2 = 21 kΩ = 21000 Ω. 68 nF = 0.000000068 F.", ar: "R1 + 2·R2 = 21 kΩ = 21000 Ω. ‏68 nF = 0.000000068 F.", id: "R1 + 2·R2 = 21 kΩ = 21000 Ω. 68 nF = 0,000000068 F." }, { en: "Error = |1046 − 1008| ÷ 1008 × 100.", ar: "الخطأ = |1046 − 1008| ÷ 1008 × 100.", id: "Galat = |1046 − 1008| ÷ 1008 × 100." }]
  });

  Instr.task(document.getElementById("l3"), {
    id: "instr-4-l3",
    title: { en: "Phase shift of a filter", ar: "فرق الطور لمرشّح", id: "Beda fase sebuah filter" },
    html: { en: "<p>CH1 is the input of an RC filter, CH2 the output (1 kHz). Use time cursors from the rising zero crossing of CH1 to the next rising zero crossing of CH2. Then calculate the phase.</p>", ar: "<p>CH1 هو دخل مرشّح RC و CH2 هو الخرج (1 kHz). استخدم مؤشري الزمن من العبور الصاعد للصفر في CH1 إلى العبور الصاعد التالي في CH2. ثم احسب الطور.</p>", id: "<p>CH1 adalah input filter RC, CH2 output-nya (1 kHz). Pakai cursor waktu dari titik nol naik CH1 ke titik nol naik berikutnya di CH2. Lalu hitung fasenya.</p>" },
    example: "ΔT = 166.7 µs   phase = 166.7 µs ÷ 1 ms × 360° = 60°",
    setup: function (slot) {
      return scopeIn(slot, { channels: [{ sig: { shape: "sine", freq: 1000, vpp: 4 }, probe: 1 }, { sig: { shape: "sine", freq: 1000, vpp: 2, phase: -60 }, probe: 1 }], start: { ch: [{ vdiv: 1 }, { vdiv: 0.5 }], tdiv: 1e-4, trig: { level: 0 } }, show: ["horiz", "cur", "run"] });
    },
    inputs: [{ id: "dt", label: "ΔT", placeholder: "µs" }, { id: "ph", label: { en: "Phase (degrees)", ar: "الطور (درجات)", id: "Fase (derajat)" }, placeholder: "°" }],
    checks: [
      { label: { en: "Cursors on the two crossings (within 3 %)", ar: "المؤشران على نقطتي العبور (ضمن 3 %)", id: "Cursor di dua titik nol (dalam 3 %)" }, test: function (c) { var s = c.inst.state(); return (s.cur.mode === "time" && near(s.cur.dt, 1 / 6000, 0.03)) || false; } },
      { label: "ΔT ≈ 167 µs", test: function (c) { return typed(c, "dt", "s", 1 / 6000, 0.03, "ΔT"); } },
      { label: { en: "Phase ≈ 60°", ar: "الطور ≈ 60°", id: "Fase ≈ 60°" }, test: function (c) { var v = parseFloat(c.val("ph").replace(",", ".").replace("°", "")); return near(Math.abs(v), 60, 0.04); } }
    ],
    hints: [{ en: "CH1 crosses zero going up in the middle of the screen. CH2 crosses a little later (to the right).", ar: "CH1 يعبر الصفر صاعداً في وسط الشاشة. CH2 يعبر بعده بقليل (إلى اليمين).", id: "CH1 melewati nol naik di tengah layar. CH2 melewati sedikit kemudian (ke kanan)." }]
  });
})();
