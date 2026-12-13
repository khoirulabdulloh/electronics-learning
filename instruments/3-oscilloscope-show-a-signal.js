/* Instruments, module 3 "Oscilloscope 1: show a signal": the try-it scope and the checked tasks. */
(function () {
  "use strict";
  var near = Instr.near;
  function scopeIn(slot, o) { var d = document.createElement("div"); slot.appendChild(d); return Instr.scope(d, o); }
  var M = {
    probe: { en: "Probe setting matches the probe (×10)", ar: "إعداد المجس يطابق المجس (×10)", id: "Pengaturan probe sama dengan probe (×10)" },
    dc: { en: "Coupling: DC", ar: "الربط: DC", id: "Kopling: DC" },
    tall: { en: "The wave is 4 to 8 squares tall and not cut off", ar: "ارتفاع الموجة 4 إلى 8 مربعات وغير مقطوعة", id: "Tinggi gelombang 4 sampai 8 kotak dan tidak terpotong" },
    waves: { en: "2 to 5 waves across the screen", ar: "2 إلى 5 موجات عرض الشاشة", id: "2 sampai 5 gelombang selebar layar" },
    trig: { en: "Triggered (Trig'd): the picture stands still", ar: "تم الزناد (Trig'd): الصورة ثابتة", id: "Ter-trigger (Trig'd): gambarnya diam" }
  };
  function tallTest(i) {
    return function (c) {
      var s = c.inst.state(), m = s.m[i];
      if (!m) return false;
      if (m.clipped) return { en: "The wave is cut off at the top or bottom. Move the ground marker (Position) or make V/div bigger.", ar: "الموجة مقطوعة من الأعلى أو الأسفل. حرّك علامة الأرضي (الموضع) أو كبّر V/div.", id: "Gelombang terpotong di atas atau bawah. Geser tanda ground (Posisi) atau perbesar V/div." };
      if (m.heightDiv < 3.9) return { en: "Only " + m.heightDiv.toFixed(1) + " squares tall. Make V/div smaller.", ar: "الارتفاع " + m.heightDiv.toFixed(1) + " مربعات فقط. صغّر V/div.", id: "Tingginya hanya " + m.heightDiv.toFixed(1) + " kotak. Perkecil V/div." };
      return m.heightDiv <= 8.05 || false;
    };
  }
  function wavesTest(i) {
    return function (c) {
      var m = c.inst.state().m[i];
      if (!m) return false;
      if (!m.periods) return { en: "Less than one full wave is on the screen. Make time/div bigger.", ar: "أقل من موجة كاملة على الشاشة. كبّر time/div.", id: "Kurang dari satu gelombang penuh di layar. Perbesar time/div." };
      if (m.periods < 1.8) return { en: "About " + m.periods.toFixed(1) + " waves. Make time/div a little bigger.", ar: "حوالي " + m.periods.toFixed(1) + " موجات. كبّر time/div قليلاً.", id: "Sekitar " + m.periods.toFixed(1) + " gelombang. Perbesar time/div sedikit." };
      if (m.periods > 5.6) return { en: "About " + Math.round(m.periods) + " waves: too many. Make time/div smaller.", ar: "حوالي " + Math.round(m.periods) + " موجة: كثير جداً. صغّر time/div.", id: "Sekitar " + Math.round(m.periods) + " gelombang: terlalu banyak. Perkecil time/div." };
      return true;
    };
  }
  function trigTest(src) {
    return function (c) {
      var s = c.inst.state();
      if (src !== undefined && s.trig.src !== src) return { en: "Trigger source must be CH" + (src + 1) + ".", ar: "مصدر الزناد يجب أن يكون CH" + (src + 1) + ".", id: "Sumber trigger harus CH" + (src + 1) + "." };
      if (!s.run) return { en: "Press ▶ Run: a stopped picture is not checked.", ar: "اضغط ▶ Run: الصورة المتوقفة لا تُفحص.", id: "Tekan ▶ Run: gambar yang berhenti tidak dicek." };
      return s.triggered || { en: "Not triggered. Put the trigger level in the middle of the wave.", ar: "لم يتم الزناد. ضع مستوى الزناد في وسط الموجة.", id: "Belum ter-trigger. Letakkan level trigger di tengah gelombang." };
    };
  }

  scopeIn(document.getElementById("scopeTry"), {
    channels: [{ sig: { shape: "square", freq: 1000, vpp: 5, offset: 2.5, rise: 2e-6 }, probe: 10 }],
    start: { ch: [{ vdiv: 5, probe: 1 }], tdiv: 0.01, trig: { level: 3 } },
    show: ["vert", "horiz", "trig", "run"]
  });

  Instr.task(document.getElementById("t1"), {
    id: "instr-3-still",
    title: { en: "Make a PWM signal stand still", ar: "اجعل إشارة PWM ثابتة", id: "Buat sinyal PWM diam" },
    html: {
      en: "<p>A microcontroller pin gives a square wave: 0 to 3.3 V, 2 kHz. The probe switch is on <b>×10</b>. Do the five settings. Do not use the measure buttons yet: count squares.</p>",
      ar: "<p>طرف متحكم دقيق يعطي موجة مربعة: من 0 إلى 3.3 V، بتردد 2 kHz. مفتاح المجس على <b>×10</b>. اضبط الإعدادات الخمسة. لا تستخدم أزرار القياس بعد: عُدّ المربعات.</p>",
      id: "<p>Pin mikrokontroler memberi gelombang kotak: 0 sampai 3,3 V, 2 kHz. Sakelar probe di <b>×10</b>. Lakukan lima pengaturan. Jangan pakai tombol ukur dulu: hitung kotaknya.</p>"
    },
    example: "CH1 500 mV/div DC ×10   H 200 µs/div   T CH1 ↑ 1.60 V   Trig'd",
    exampleNote: { en: "This is one good answer. Other settings can pass too.", ar: "هذه إجابة جيدة واحدة. إعدادات أخرى قد تنجح أيضاً.", id: "Ini salah satu jawaban yang baik. Pengaturan lain juga bisa lulus." },
    setup: function (slot) {
      return scopeIn(slot, { channels: [{ sig: { shape: "square", freq: 2000, vpp: 3.3, offset: 1.65, rise: 1e-6, noise: 0.01 }, probe: 10 }],
        start: { ch: [{ vdiv: 2, probe: 1 }], tdiv: 5e-3, trig: { level: 4 } }, show: ["vert", "horiz", "trig", "run"] });
    },
    checks: [
      { label: M.probe, test: function (c) { return c.inst.state().probeOk[0]; } },
      { label: M.dc, test: function (c) { return c.inst.state().ch[0].coupling === "DC"; } },
      { label: M.tall, test: tallTest(0) },
      { label: M.waves, test: wavesTest(0) },
      { label: M.trig, test: trigTest(0) }
    ],
    hints: [
      { en: "3.3 V ÷ 6 ≈ 0.55 V, so try 500 mV/div. Then move the ground marker down 3 squares (Position −3.0).", ar: "3.3 V ÷ 6 ≈ 0.55 V، إذن جرّب 500 mV/div. ثم حرّك علامة الأرضي 3 مربعات للأسفل (الموضع −3.0).", id: "3,3 V ÷ 6 ≈ 0,55 V, jadi coba 500 mV/div. Lalu geser tanda ground 3 kotak ke bawah (Posisi −3.0)." },
      { en: "Period = 1 / 2000 Hz = 0.5 ms. 0.5 ms × 3 ÷ 10 = 150 µs: try 100 µs or 200 µs.", ar: "الدور = 1 / 2000 Hz = 0.5 ms. ‏0.5 ms × 3 ÷ 10 = 150 µs: جرّب 100 µs أو 200 µs.", id: "Periode = 1 / 2000 Hz = 0,5 ms. 0,5 ms × 3 ÷ 10 = 150 µs: coba 100 µs atau 200 µs." },
      { en: "Trigger level: half of 3.3 V ≈ 1.6 V.", ar: "مستوى الزناد: نصف 3.3 V ≈ 1.6 V.", id: "Level trigger: setengah dari 3,3 V ≈ 1,6 V." }
    ]
  });

  Instr.task(document.getElementById("t2"), {
    id: "instr-3-ripple",
    title: { en: "See the ripple on a 12 V supply", ar: "شاهد التموّج على تغذية 12 V", id: "Lihat ripple pada catu 12 V" },
    html: {
      en: "<p>A 12 V supply has a small ripple: about 0.2 V, 100 times per second. In DC coupling it is a flat line. Make the ripple <b>4 to 8 squares</b> tall, with 2 to 5 waves, triggered.</p>",
      ar: "<p>تغذية 12 V فيها تموّج صغير: حوالي 0.2 V، ‏100 مرة في الثانية. في ربط DC تظهر خطاً مستقيماً. اجعل ارتفاع التموّج <b>4 إلى 8 مربعات</b>، مع 2 إلى 5 موجات، وتم الزناد.</p>",
      id: "<p>Catu 12 V punya ripple kecil: sekitar 0,2 V, 100 kali per detik. Di kopling DC terlihat garis datar. Buat ripple setinggi <b>4 sampai 8 kotak</b>, dengan 2 sampai 5 gelombang, ter-trigger.</p>"
    },
    example: "CH1 50 mV/div AC ×10   H 5 ms/div   Trig'd",
    setup: function (slot) {
      return scopeIn(slot, { channels: [{ sig: { shape: "dc", offset: 12, ripple: { vpp: 0.2, freq: 100 }, noise: 0.002 }, probe: 10 }],
        start: { ch: [{ vdiv: 5, probe: 10, pos: -3 }], tdiv: 1e-3, trig: { level: 0 } }, show: ["vert", "horiz", "trig", "run"] });
    },
    checks: [
      { label: { en: "Coupling: AC", ar: "الربط: AC", id: "Kopling: AC" }, test: function (c) { return c.inst.state().ch[0].coupling === "AC"; } },
      { label: M.tall, test: tallTest(0) },
      { label: M.waves, test: wavesTest(0) },
      { label: M.trig, test: trigTest(0) }
    ],
    hints: [
      { en: "AC coupling removes the 12 V. Then the ripple sits around 0 V.", ar: "ربط AC يحذف الـ 12 V. عندها يكون التموّج حول 0 V.", id: "Kopling AC membuang 12 V-nya. Lalu ripple ada di sekitar 0 V." },
      { en: "0.2 V ÷ 4 squares = 50 mV/div. Move the ground marker back to the middle (Position 0).", ar: "0.2 V ÷ 4 مربعات = 50 mV/div. أرجع علامة الأرضي إلى الوسط (الموضع 0).", id: "0,2 V ÷ 4 kotak = 50 mV/div. Kembalikan tanda ground ke tengah (Posisi 0)." },
      { en: "100 Hz → period 10 ms. Try 2 ms/div or 5 ms/div. Trigger level near 0 V.", ar: "100 Hz ← الدور 10 ms. جرّب 2 ms/div أو 5 ms/div. مستوى الزناد قرب 0 V.", id: "100 Hz → periode 10 ms. Coba 2 ms/div atau 5 ms/div. Level trigger dekat 0 V." }
    ]
  });

  Instr.task(document.getElementById("t3"), {
    id: "instr-3-fall",
    title: { en: "Trigger on the falling edge", ar: "الزناد على الحافة الهابطة", id: "Trigger di tepi turun" },
    html: {
      en: "<p>A short pulse, 0 to 5 V, 10 kHz. You want to look at the moment it <b>ends</b>. Set the trigger so the falling edge is in the middle of the screen (horizontal position 0). Then count squares: how long is the pulse high?</p>",
      ar: "<p>نبضة قصيرة، من 0 إلى 5 V، بتردد 10 kHz. تريد أن تنظر إلى لحظة <b>انتهائها</b>. اضبط الزناد لتكون الحافة الهابطة في وسط الشاشة (الموضع الأفقي 0). ثم عُدّ المربعات: كم يبقى النبض مرتفعاً؟</p>",
      id: "<p>Pulsa pendek, 0 sampai 5 V, 10 kHz. Kamu ingin melihat saat pulsa <b>berakhir</b>. Atur trigger supaya tepi turun ada di tengah layar (posisi horizontal 0). Lalu hitung kotak: berapa lama pulsa tinggi?</p>"
    },
    example: "Edge ↓   level 2.5 V   pulse high: 20 µs",
    setup: function (slot) {
      return scopeIn(slot, { channels: [{ sig: { shape: "pulse", freq: 10000, vpp: 5, offset: 0, duty: 0.2, rise: 2e-7 }, probe: 1 }],
        start: { ch: [{ vdiv: 1, probe: 1, pos: -2.5 }], tdiv: 2e-5, trig: { level: 2.4 } }, show: ["vert", "horiz", "trig", "run"] });
    },
    inputs: [{ id: "w", label: { en: "Pulse high time", ar: "زمن ارتفاع النبضة", id: "Lama pulsa tinggi" }, placeholder: "µs" }],
    checks: [
      { label: { en: "Edge: falling", ar: "الحافة: هابطة", id: "Tepi: turun" }, test: function (c) { return c.inst.state().trig.edge === "fall"; } },
      { label: { en: "Level inside the pulse (0.5 V to 4.5 V) and triggered", ar: "المستوى داخل النبضة (0.5 V إلى 4.5 V) وتم الزناد", id: "Level di dalam pulsa (0,5 V sampai 4,5 V) dan ter-trigger" }, test: function (c) { var s = c.inst.state(); return (s.trig.level >= 0.5 && s.trig.level <= 4.5 && s.triggered) || trigTest(0)(c); } },
      { label: { en: "Horizontal position 0 (edge in the middle)", ar: "الموضع الأفقي 0 (الحافة في الوسط)", id: "Posisi horizontal 0 (tepi di tengah)" }, test: function (c) { return c.inst.state().hpos === 0; } },
      { label: { en: "Pulse high time: 20 µs", ar: "زمن الارتفاع: 20 µs", id: "Lama tinggi: 20 µs" }, test: function (c) { var q = c.q("w"); return (!!q && q.unit === "s" && near(q.v, 20e-6, 0.05)) || { en: "Count the squares the pulse is high, times time/div. Write the unit (µs or us).", ar: "عُدّ المربعات التي يكون فيها النبض مرتفعاً، واضربها في time/div. اكتب الوحدة (µs أو us).", id: "Hitung kotak saat pulsa tinggi, kali time/div. Tulis satuannya (µs atau us)." }; } }
    ],
    hints: [{ en: "Press ↓ Falling. The trigger mark (orange, top) is now on the end of a pulse.", ar: "اضغط ↓ هابطة. علامة الزناد (البرتقالية في الأعلى) الآن على نهاية نبضة.", id: "Tekan ↓ Turun. Tanda trigger (oranye, atas) sekarang di akhir pulsa." }, { en: "At 20 µs/div the pulse is 1 square wide.", ar: "عند 20 µs/div يكون عرض النبضة مربعاً واحداً.", id: "Pada 20 µs/div lebar pulsa 1 kotak." }]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "instr-3-l1",
    title: { en: "Read the screen", ar: "اقرأ الشاشة", id: "Baca layarnya" },
    html: { en: "<p>Look at the settings at the top of the screen. Count squares to find Vpp, the period and the frequency.</p>", ar: "<p>انظر إلى الإعدادات أعلى الشاشة. عُدّ المربعات لتجد Vpp والدور والتردد.</p>", id: "<p>Lihat pengaturan di atas layar. Hitung kotak untuk mencari Vpp, periode dan frekuensi.</p>" },
    example: "3 squares × 2 V = 6 V",
    setup: function (slot) {
      return scopeIn(slot, { channels: [{ sig: { shape: "sine", freq: 500, vpp: 6 }, probe: 1 }], start: { ch: [{ vdiv: 2, probe: 1 }], tdiv: 5e-4, trig: { level: 0 } }, show: [] });
    },
    inputs: [{ id: "vpp", label: "Vpp", placeholder: "V" }, { id: "t", label: { en: "Period T", ar: "الدور T", id: "Periode T" }, placeholder: "ms" }, { id: "f", label: { en: "Frequency f", ar: "التردد f", id: "Frekuensi f" }, placeholder: "Hz" }],
    checks: [
      { label: "Vpp = 6 V", test: function (c) { var q = c.q("vpp"); return !!q && q.unit === "V" && near(q.v, 6, 0.02); } },
      { label: "T = 2 ms", test: function (c) { var q = c.q("t"); return !!q && q.unit === "s" && near(q.v, 2e-3, 0.02); } },
      { label: "f = 500 Hz", test: function (c) { var q = c.q("f"); return !!q && q.unit === "Hz" && near(q.v, 500, 0.02); } }
    ],
    hints: [{ en: "From the lowest point to the highest point: 3 squares. One wave: 4 squares across.", ar: "من أدنى نقطة إلى أعلى نقطة: 3 مربعات. موجة واحدة: 4 مربعات عرضاً.", id: "Dari titik terendah ke tertinggi: 3 kotak. Satu gelombang: 4 kotak mendatar." }, { en: "f = 1 / T = 1 / 0.002 s.", ar: "f = 1 / T = 1 / 0.002 s.", id: "f = 1 / T = 1 / 0,002 s." }]
  });

  Instr.task(document.getElementById("l2"), {
    id: "instr-3-l2",
    title: { en: "Find the real voltage", ar: "اعثر على الجهد الحقيقي", id: "Temukan tegangan sebenarnya" },
    html: { en: "<p>A friend measured a signal. The screen shows ×1, but the switch on the probe is on <b>×10</b>. What is the real Vpp? What should your friend change?</p>", ar: "<p>صديقك قاس إشارة. الشاشة تعرض ×1، لكن المفتاح على المجس على <b>×10</b>. كم Vpp الحقيقي؟ ماذا يجب أن يغيّر صديقك؟</p>", id: "<p>Temanmu mengukur sebuah sinyal. Layar menunjukkan ×1, tapi sakelar di probe pada <b>×10</b>. Berapa Vpp sebenarnya? Apa yang harus diubah temanmu?</p>" },
    setup: function (slot) {
      return scopeIn(slot, { channels: [{ sig: { shape: "sine", freq: 1000, vpp: 10 }, probe: 10 }], start: { ch: [{ vdiv: 0.2, probe: 1 }], tdiv: 2e-4, trig: { level: 0 } }, show: [] });
    },
    inputs: [{ id: "vpp", label: { en: "Real Vpp", ar: "Vpp الحقيقي", id: "Vpp sebenarnya" }, placeholder: "V" }, { id: "fix", label: { en: "Fix", ar: "الإصلاح", id: "Perbaikan" }, options: [
      ["a", { en: "Set the probe setting on the scope to ×10", ar: "اضبط إعداد المجس في الجهاز على ×10", id: "Atur pengaturan probe di osiloskop ke ×10" }],
      ["b", { en: "Make V/div 10 times bigger", ar: "كبّر V/div عشر مرات", id: "Perbesar V/div 10 kali" }],
      ["c", { en: "Use AC coupling", ar: "استخدم ربط AC", id: "Pakai kopling AC" }]] }],
    checks: [
      { label: "Vpp = 10 V", test: function (c) { var q = c.q("vpp"); return (!!q && q.unit === "V" && near(q.v, 10, 0.03)) || { en: "The screen shows 5 squares × 0.2 V = 1 V. The probe divides by 10.", ar: "الشاشة تعرض 5 مربعات × 0.2 V = 1 V. المجس يقسم على 10.", id: "Layar menunjukkan 5 kotak × 0,2 V = 1 V. Probe membagi 10." }; } },
      { label: { en: "The right fix", ar: "الإصلاح الصحيح", id: "Perbaikan yang benar" }, test: function (c) { return c.val("fix") === "a"; } }
    ],
    hints: [{ en: "Real voltage = screen voltage × 10 when the scope does not know about the ×10 probe.", ar: "الجهد الحقيقي = جهد الشاشة × 10 عندما لا يعرف الجهاز بوجود مجس ×10.", id: "Tegangan sebenarnya = tegangan layar × 10 kalau osiloskop tidak tahu probe-nya ×10." }]
  });

  Instr.task(document.getElementById("l3"), {
    id: "instr-3-l3",
    title: { en: "Amplifier: input and output together", ar: "المضخّم: الدخل والخرج معاً", id: "Penguat: input dan output bersamaan" },
    html: {
      en: "<p>CH1 is the input of an amplifier, CH2 the output (both ×1 probes, 1 kHz). Show both waves 4 to 8 squares tall, trigger on <b>CH1</b>, 2 to 5 waves. Then read the gain: Vpp(out) ÷ Vpp(in). Is the output upside down?</p>",
      ar: "<p>CH1 هو دخل المضخّم و CH2 هو الخرج (مجسات ×1، ‏1 kHz). اعرض الموجتين بارتفاع 4 إلى 8 مربعات، والزناد على <b>CH1</b>، و 2 إلى 5 موجات. ثم اقرأ الكسب: Vpp(out) ÷ Vpp(in). هل الخرج مقلوب؟</p>",
      id: "<p>CH1 adalah input penguat, CH2 output-nya (probe ×1, 1 kHz). Tampilkan kedua gelombang setinggi 4 sampai 8 kotak, trigger di <b>CH1</b>, 2 sampai 5 gelombang. Lalu baca penguatannya: Vpp(out) ÷ Vpp(in). Apakah output-nya terbalik?</p>"
    },
    example: "Vpp(in) = 1 V, Vpp(out) = 4.7 V → gain 4.7, inverted",
    setup: function (slot) {
      return scopeIn(slot, { channels: [{ sig: { shape: "sine", freq: 1000, vpp: 1 }, probe: 1 }, { sig: { shape: "sine", freq: 1000, vpp: 4.7, phase: 180 }, probe: 1 }],
        start: { ch: [{ vdiv: 5, probe: 1 }, { vdiv: 5, probe: 1 }], tdiv: 0.01, trig: { src: 1, level: 3 } }, show: ["vert", "horiz", "trig", "run"] });
    },
    inputs: [{ id: "g", label: { en: "Gain (Vpp out ÷ Vpp in)", ar: "الكسب (Vpp خرج ÷ Vpp دخل)", id: "Penguatan (Vpp out ÷ Vpp in)" }, placeholder: "4.7" },
      { id: "inv", label: { en: "Is the output upside down?", ar: "هل الخرج مقلوب؟", id: "Apakah output terbalik?" }, options: [["yes", { en: "Yes (inverted)", ar: "نعم (مقلوب)", id: "Ya (terbalik)" }], ["no", { en: "No", ar: "لا", id: "Tidak" }]] }],
    checks: [
      { label: { en: "CH1 4 to 8 squares tall", ar: "CH1 بارتفاع 4 إلى 8 مربعات", id: "CH1 setinggi 4 sampai 8 kotak" }, test: tallTest(0) },
      { label: { en: "CH2 4 to 8 squares tall", ar: "CH2 بارتفاع 4 إلى 8 مربعات", id: "CH2 setinggi 4 sampai 8 kotak" }, test: tallTest(1) },
      { label: M.waves, test: wavesTest(0) },
      { label: { en: "Triggered on CH1", ar: "الزناد على CH1", id: "Trigger di CH1" }, test: trigTest(0) },
      { label: { en: "Gain 4.7, inverted", ar: "الكسب 4.7، مقلوب", id: "Penguatan 4,7, terbalik" }, test: function (c) { var q = c.q("g"); return !!q && near(Math.abs(q.v), 4.7, 0.03) && c.val("inv") === "yes"; } }
    ],
    hints: [{ en: "Each channel has its own V/div: 200 mV for CH1, 1 V for CH2.", ar: "لكل قناة V/div خاص: ‏200 mV لـ CH1 و 1 V لـ CH2.", id: "Setiap kanal punya V/div sendiri: 200 mV untuk CH1, 1 V untuk CH2." }, { en: "When CH1 goes up, does CH2 go down?", ar: "عندما يصعد CH1، هل ينزل CH2؟", id: "Saat CH1 naik, apakah CH2 turun?" }]
  });
})();
