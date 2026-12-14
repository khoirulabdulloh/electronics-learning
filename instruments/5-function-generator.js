/* Instruments, module 5 "Function generator": generator + scope on the page, and the checked tasks. */
(function () {
  "use strict";
  var near = Instr.near, eng = Instr.eng;
  function box(slot) { var d = document.createElement("div"); slot.appendChild(d); return d; }
  /* a scope with a generator wired to channel 1 */
  function bench(slot, g, sc) {
    var gbox = box(slot); /* generator first on the page, scope below */
    var scope = Instr.scope(box(slot), {
      channels: [{ sig: { shape: "dc", offset: 0, vpp: 0 }, probe: 1 }],
      start: sc.start, show: sc.show || ["vert", "horiz", "trig", "meas", "run"]
    });
    var gen = Instr.gen(gbox, { start: g.start, loads: g.loads, shapes: g.shapes, scope: scope, ch: 0 });
    return { gen: gen, scope: scope };
  }
  function typed(c, id, unit, want, rel, what) {
    var q = c.q(id);
    if (!q) return { en: "Type a number and a unit for " + what + ".", ar: "اكتب رقماً ووحدة لـ " + what + ".", id: "Ketik angka dan satuan untuk " + what + "." };
    if (q.unit !== unit) return { en: "The unit for " + what + " is " + unit + ".", ar: "وحدة " + what + " هي " + unit + ".", id: "Satuan untuk " + what + " adalah " + unit + "." };
    return near(q.v, want, rel) || { en: what + " is not close enough yet (more than " + Math.round(rel * 100) + " % away).", ar: what + " ليست قريبة بما يكفي بعد (البعد أكثر من " + Math.round(rel * 100) + " %).", id: what + " belum cukup dekat (selisih lebih dari " + Math.round(rel * 100) + " %)." };
  }
  function g(c) { return c.inst.gen.state(); }
  function isShape(want, name) {
    return function (c) { return g(c).shape === want || { en: "Choose the shape " + name + ".", ar: "اختر الشكل " + name + ".", id: "Pilih bentuk " + name + "." }; };
  }
  function isFreq(want) {
    return function (c) {
      var f = g(c).freq;
      if (near(f, want, 0.005)) return true;
      if (near(f, want * 1e6, 0.005) || near(f, want / 1e6, 0.005)) return { en: "Look at the prefix: m (milli) and M (mega) are very different.", ar: "انظر إلى البادئة: m (ملّي) و M (ميغا) مختلفتان جداً.", id: "Lihat awalannya: m (mili) dan M (mega) sangat berbeda." };
      return { en: "Frequency is " + eng(f, "Hz") + ".", ar: "التردد هو " + eng(f, "Hz") + ".", id: "Frekuensi sekarang " + eng(f, "Hz") + "." };
    };
  }
  function outOn(c) { return g(c).out || { en: "Press OUTPUT so it shows ON.", ar: "اضغط OUTPUT حتى يظهر ON.", id: "Tekan OUTPUT sampai menunjukkan ON." }; }
  /* what really arrives at the scope: lowest and highest voltage */
  function level(which, want) {
    return function (c) {
      var s = g(c);
      if (!s.out) return { en: "The output is OFF: nothing arrives.", ar: "الخرج مطفأ: لا يصل شيء.", id: "Output OFF: tidak ada yang sampai." };
      var v = s.actual[which];
      if (Math.abs(v - want) <= Math.max(0.03, Math.abs(want) * 0.02)) return true;
      var hint = s.load === "50" ? { en: " The load setting is 50 Ω but the scope is High-Z: everything is doubled.", ar: " إعداد الحمل 50 Ω لكن الراسم High-Z: كل شيء مضاعف.", id: " Pengaturan beban 50 Ω tapi osiloskop High-Z: semuanya jadi dua kali." } : { en: "", ar: "", id: "" };
      var nm = which === "min" ? { en: "lowest", ar: "الأدنى", id: "terendah" } : which === "max" ? { en: "highest", ar: "الأعلى", id: "tertinggi" } : { en: "peak-to-peak", ar: "من القمة إلى القمة", id: "puncak ke puncak" };
      return { en: "The " + nm.en + " voltage at the scope is " + eng(v, "V") + "." + hint.en, ar: "الجهد " + nm.ar + " عند الراسم هو " + eng(v, "V") + "." + hint.ar, id: "Tegangan " + nm.id + " di osiloskop " + eng(v, "V") + "." + hint.id };
    };
  }
  function measOn(name, key) {
    return function (c) {
      var s = c.inst.scope.state();
      if (s.meas.indexOf(key) < 0) return { en: "Turn on " + name + " in Measure.", ar: "شغّل " + name + " في القياس.", id: "Nyalakan " + name + " di Ukur." };
      var m = s.m[0]; if (!m) return false;
      if (m[key] === null || m[key] === undefined) return { en: name + " shows \"?\". Set the scope up first (module 3).", ar: name + " يعرض \"?\". جهّز الراسم أولاً (الوحدة 3).", id: name + " menunjukkan \"?\". Atur osiloskop dulu (modul 3)." };
      return true;
    };
  }
  var LOADS = [
    { id: "scope", label: { en: "Scope only (1 MΩ)", ar: "الراسم فقط (1 MΩ)", id: "Osiloskop saja (1 MΩ)" }, r: 1e6 },
    { id: "r50", label: { en: "50 Ω terminator + scope", ar: "مُنهي 50 Ω + الراسم", id: "Terminator 50 Ω + osiloskop" }, r: 50 }
  ];

  /* ---------- try it ---------- */
  bench(document.getElementById("genTry"),
    { start: { shape: "sine", freq: 1000, vpp: 2, offset: 0, out: true }, loads: LOADS },
    { start: { ch: [{ vdiv: 1 }], tdiv: 2e-4, trig: { level: 0, mode: "auto" }, meas: ["freq", "vpp", "vmax", "vmin"] } });

  /* ---------- your turn ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "instr-5-sine",
    title: { en: "A test sine: 1 kHz, 2 Vpp", ar: "جيب اختبار: 1 kHz، ‏2 Vpp", id: "Sinus uji: 1 kHz, 2 Vpp" },
    html: { en: "<p>The task sheet says: <b>\"Apply a 1 kHz sine, 2 Vpp, no offset.\"</b> Set the generator. The output goes to the scope (High-Z). Turn the output on and check the wave on the scope.</p>", ar: "<p>ورقة المهمة تقول: <b>\"طبّق جيباً 1 kHz، ‏2 Vpp، بدون إزاحة.\"</b> اضبط المولّد. الخرج يذهب إلى الراسم (High-Z). شغّل الخرج وافحص الموجة على الراسم.</p>", id: "<p>Lembar tugas berkata: <b>\"Berikan sinus 1 kHz, 2 Vpp, tanpa offset.\"</b> Atur generator. Output masuk ke osiloskop (High-Z). Nyalakan output dan cek gelombangnya di osiloskop.</p>" },
    example: "SINE   Freq 1.000 kHz   Ampl 2.000 Vpp   Offset 0 V   Load High-Z   OUT ON\nscope: Freq 1.000 kHz   Vpp 2.000 V",
    setup: function (slot) {
      return bench(slot, { start: { shape: "square", freq: 50, vpp: 1, offset: 0.5, load: "50", out: false } },
        { start: { ch: [{ vdiv: 0.5 }], tdiv: 5e-4, trig: { level: 0, mode: "auto" }, meas: ["freq", "vpp"] } });
    },
    checks: [
      { label: { en: "Shape: sine", ar: "الشكل: جيبي", id: "Bentuk: sinus" }, test: isShape("sine", "Sine") },
      { label: { en: "Frequency 1 kHz", ar: "التردد 1 kHz", id: "Frekuensi 1 kHz" }, test: isFreq(1000) },
      { label: { en: "Output is ON", ar: "الخرج يعمل", id: "Output ON" }, test: outOn },
      { label: { en: "The scope really gets 2 Vpp", ar: "الراسم يستقبل فعلاً 2 Vpp", id: "Osiloskop benar-benar menerima 2 Vpp" }, test: level("vpp", 2) },
      { label: { en: "No offset: the wave is centred on 0 V", ar: "بدون إزاحة: الموجة في وسط 0 V", id: "Tanpa offset: gelombang di tengah 0 V" }, test: function (c) { var s = g(c); return Math.abs(s.offset) < 0.005 || { en: "Offset is " + eng(s.offset, "V") + ". Set it to 0 V.", ar: "الإزاحة " + eng(s.offset, "V") + ". اجعلها 0 V.", id: "Offset " + eng(s.offset, "V") + ". Jadikan 0 V." }; } }
    ],
    hints: [
      { en: "Type in the fields and press Set (or Enter): 1 kHz, 2 Vpp, 0 V.", ar: "اكتب في الحقول واضغط اضبط (أو Enter): ‏1 kHz و 2 Vpp و 0 V.", id: "Ketik di kolom lalu tekan Atur (atau Enter): 1 kHz, 2 Vpp, 0 V." },
      { en: "Look at the load setting. The scope is High-Z, so the generator must be set to High-Z too.", ar: "انظر إلى إعداد الحمل. الراسم High-Z، لذلك يجب ضبط المولّد على High-Z أيضاً.", id: "Lihat pengaturan beban. Osiloskop High-Z, jadi generator juga harus High-Z." }
    ]
  });

  Instr.task(document.getElementById("t2"), {
    id: "instr-5-logic",
    title: { en: "0 V to 5 V square for a logic input", ar: "مربعة من 0 V إلى 5 V لدخل منطقي", id: "Kotak 0 V sampai 5 V untuk input logika" },
    html: { en: "<p>You want to test a counter chip. Its input needs a square wave from <b>0 V to 5 V</b> at <b>500 Hz</b>. It must never go below 0 V. Find the amplitude and the offset, set them, and check the lowest and highest voltage on the scope (Vmin, Vmax).</p>", ar: "<p>تريد اختبار شريحة عدّاد. دخلها يحتاج موجة مربعة من <b>0 V إلى 5 V</b> بتردد <b>500 Hz</b>. يجب ألا تنزل أبداً تحت 0 V. جد السعة والإزاحة، اضبطهما، وافحص أدنى وأعلى جهد على الراسم (Vmin و Vmax).</p>", id: "<p>Kamu ingin menguji chip pencacah. Inputnya butuh gelombang kotak dari <b>0 V sampai 5 V</b> pada <b>500 Hz</b>. Tidak boleh turun di bawah 0 V. Cari amplitudo dan offset, atur, lalu cek tegangan terendah dan tertinggi di osiloskop (Vmin, Vmax).</p>" },
    example: "SQUARE   Freq 500 Hz   Ampl 5 Vpp   Offset 2.5 V   OUT ON\nscope: Vmin 0 V   Vmax 5.000 V",
    exampleNote: { en: "Amplitude = high − low. Offset = (high + low) ÷ 2.", ar: "السعة = الأعلى − الأدنى. الإزاحة = (الأعلى + الأدنى) ÷ 2.", id: "Amplitudo = tinggi − rendah. Offset = (tinggi + rendah) ÷ 2." },
    setup: function (slot) {
      return bench(slot, { start: { shape: "sine", freq: 1000, vpp: 5, offset: 0, out: true } },
        { start: { ch: [{ vdiv: 1, pos: -2 }], tdiv: 1e-3, trig: { level: 2.5, mode: "auto" }, meas: ["vmax", "vmin", "freq"] } });
    },
    checks: [
      { label: { en: "Shape: square", ar: "الشكل: مربعة", id: "Bentuk: kotak" }, test: isShape("square", "Square") },
      { label: { en: "Frequency 500 Hz", ar: "التردد 500 Hz", id: "Frekuensi 500 Hz" }, test: isFreq(500) },
      { label: { en: "Lowest voltage at the scope: 0 V (never negative)", ar: "أدنى جهد عند الراسم: 0 V (ليس سالباً أبداً)", id: "Tegangan terendah di osiloskop: 0 V (tidak pernah negatif)" }, test: level("min", 0) },
      { label: { en: "Highest voltage at the scope: 5 V", ar: "أعلى جهد عند الراسم: 5 V", id: "Tegangan tertinggi di osiloskop: 5 V" }, test: level("max", 5) }
    ],
    hints: [
      { en: "High 5 V, low 0 V: amplitude 5 − 0 = 5 Vpp, offset (5 + 0) ÷ 2 = 2.5 V.", ar: "الأعلى 5 V والأدنى 0 V: السعة 5 − 0 = 5 Vpp، والإزاحة (5 + 0) ÷ 2 = 2.5 V.", id: "Tinggi 5 V, rendah 0 V: amplitudo 5 − 0 = 5 Vpp, offset (5 + 0) ÷ 2 = 2,5 V." },
      { en: "Without offset the square goes from −2.5 V to +2.5 V. That can damage a chip.", ar: "بدون إزاحة تذهب المربعة من −2.5 V إلى +2.5 V. هذا قد يتلف الشريحة.", id: "Tanpa offset, kotaknya dari −2,5 V sampai +2,5 V. Itu bisa merusak chip." }
    ]
  });

  Instr.task(document.getElementById("t3"), {
    id: "instr-5-pwm",
    title: { en: "A PWM test signal, with proof", ar: "إشارة PWM للاختبار، مع الإثبات", id: "Sinyal uji PWM, dengan bukti" },
    html: { en: "<p>Make a 3.3 V logic PWM: <b>0 V to 3.3 V, 2 kHz, 25 % duty</b> (shape Pulse). Then prove it: set the scope so 2–5 waves are on the screen, turn on Freq, Vpp and Duty, and type what the scope measures.</p>", ar: "<p>اصنع PWM منطقياً بجهد 3.3 V: <b>من 0 V إلى 3.3 V، ‏2 kHz، نسبة تشغيل 25 %</b> (الشكل نبضة). ثم أثبت ذلك: اضبط الراسم لتظهر 2–5 موجات على الشاشة، شغّل Freq و Vpp و Duty، واكتب ما يقيسه الراسم.</p>", id: "<p>Buat PWM logika 3,3 V: <b>0 V sampai 3,3 V, 2 kHz, duty 25 %</b> (bentuk Pulse). Lalu buktikan: atur osiloskop agar ada 2–5 gelombang di layar, nyalakan Freq, Vpp dan Duty, dan ketik hasil ukurnya.</p>" },
    example: "PULSE   Freq 2.000 kHz   Ampl 3.300 Vpp   Offset 1.650 V   Duty 25.0 %\nscope: Freq 2.000 kHz   Vpp 3.300 V   Duty 25.0 %",
    setup: function (slot) {
      return bench(slot, { start: { shape: "sine", freq: 1000, vpp: 1, offset: 0, out: false } },
        { start: { ch: [{ vdiv: 0.2 }], tdiv: 0.01, trig: { level: 0, mode: "auto" } } });
    },
    inputs: [{ id: "f", label: "Freq", placeholder: "kHz" }, { id: "v", label: "Vpp", placeholder: "V" }, { id: "d", label: "Duty", placeholder: "%" }],
    checks: [
      { label: { en: "Generator: Pulse, 2 kHz, 25 % duty, output ON", ar: "المولّد: نبضة، ‏2 kHz، ‏25 %، الخرج يعمل", id: "Generator: Pulse, 2 kHz, duty 25 %, output ON" }, test: function (c) {
        var a = isShape("pulse", "Pulse")(c); if (a !== true) return a;
        a = isFreq(2000)(c); if (a !== true) return a;
        if (Math.abs(g(c).duty - 25) > 0.05) return { en: "Duty is " + g(c).duty + " %.", ar: "نسبة التشغيل " + g(c).duty + " %.", id: "Duty " + g(c).duty + " %." };
        return outOn(c);
      } },
      { label: { en: "At the scope: from 0 V to 3.3 V", ar: "عند الراسم: من 0 V إلى 3.3 V", id: "Di osiloskop: dari 0 V sampai 3,3 V" }, test: function (c) { var a = level("min", 0)(c); return a === true ? level("max", 3.3)(c) : a; } },
      { label: { en: "Scope Measure: Freq, Vpp and Duty show numbers", ar: "قياس الراسم: Freq و Vpp و Duty تعرض أرقاماً", id: "Measure osiloskop: Freq, Vpp dan Duty menunjukkan angka" }, test: function (c) { var a = measOn("Freq", "freq")(c); if (a !== true) return a; a = measOn("Vpp", "vpp")(c); return a === true ? measOn("Duty", "duty")(c) : a; } },
      { label: { en: "Measured values typed with units", ar: "القيم المقاسة مكتوبة مع الوحدات", id: "Nilai ukur diketik dengan satuan" }, test: function (c) { var a = typed(c, "f", "Hz", 2000, 0.02, "Freq"); if (a !== true) return a; a = typed(c, "v", "V", 3.3, 0.03, "Vpp"); if (a !== true) return a; return typed(c, "d", "%", 25, 0.06, "Duty"); } }
    ],
    hints: [
      { en: "Pulse is a square wave where you can choose the duty. Amplitude 3.3 Vpp, offset 1.65 V.", ar: "النبضة موجة مربعة تستطيع أن تختار نسبة تشغيلها. السعة 3.3 Vpp والإزاحة 1.65 V.", id: "Pulse adalah gelombang kotak yang duty-nya bisa dipilih. Amplitudo 3,3 Vpp, offset 1,65 V." },
      { en: "Scope: 1 V/div with the ground marker 2 squares down, 200 µs/div, trigger 1.6 V.", ar: "الراسم: ‏1 V/div مع علامة الأرضي مربعين للأسفل، و 200 µs/div، والزناد 1.6 V.", id: "Osiloskop: 1 V/div dengan tanda ground 2 kotak ke bawah, 200 µs/div, trigger 1,6 V." }
    ]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "instr-5-l1",
    title: { en: "Vpp, peak and rms of a sine", ar: "Vpp والقمة و rms للجيب", id: "Vpp, puncak dan rms sinus" },
    html: { en: "<p>The generator shows <b>SINE, Ampl 4 Vpp, Offset 0 V</b>. What is the peak voltage (Vpk)? What does a multimeter on AC volts show (Vrms)?</p>", ar: "<p>المولّد يعرض <b>SINE، ‏Ampl 4 Vpp، ‏Offset 0 V</b>. ما جهد القمة (Vpk)؟ ماذا يعرض جهاز القياس المتعدد على فولت AC ‏(Vrms)؟</p>", id: "<p>Generator menunjukkan <b>SINE, Ampl 4 Vpp, Offset 0 V</b>. Berapa tegangan puncaknya (Vpk)? Berapa yang ditunjukkan multimeter di volt AC (Vrms)?</p>" },
    example: "2 Vpp sine → Vpk = 2 ÷ 2 = 1 V → Vrms = 1 × 0.707 = 0.707 V",
    inputs: [{ id: "pk", label: "Vpk", placeholder: "V" }, { id: "rms", label: "Vrms", placeholder: "V" }],
    checks: [
      { label: "Vpk = 2 V", test: function (c) { return typed(c, "pk", "V", 2, 0.01, "Vpk"); } },
      { label: "Vrms ≈ 1.41 V", test: function (c) { return typed(c, "rms", "V", 2 * Math.SQRT1_2, 0.02, "Vrms"); } }
    ],
    hints: [{ en: "Peak = half of peak-to-peak. For a sine, rms = peak × 0.707.", ar: "القمة = نصف القيمة من القمة إلى القمة. للجيب: rms = القمة × 0.707.", id: "Puncak = setengah puncak-ke-puncak. Untuk sinus, rms = puncak × 0,707." }]
  });

  Instr.task(document.getElementById("l2"), {
    id: "instr-5-l2",
    title: { en: "The 50 Ω trap", ar: "فخ الـ 50 Ω", id: "Jebakan 50 Ω" },
    html: { en: "<p>A friend set the generator to 2 Vpp, but the scope shows 4 Vpp. The probe setting is right. Find the reason and fix the generator so the scope shows 2 Vpp. The display must still say 2 Vpp.</p>", ar: "<p>صديقك ضبط المولّد على 2 Vpp، لكن الراسم يعرض 4 Vpp. إعداد المجس صحيح. جد السبب وأصلح المولّد ليعرض الراسم 2 Vpp. يجب أن تبقى الشاشة تقول 2 Vpp.</p>", id: "<p>Temanmu mengatur generator 2 Vpp, tapi osiloskop menunjukkan 4 Vpp. Pengaturan probe sudah benar. Cari penyebabnya dan perbaiki generator agar osiloskop menunjukkan 2 Vpp. Layar generator harus tetap 2 Vpp.</p>" },
    example: "reason: load setting 50 Ω, but the scope is High-Z\nfix: Load High-Z → scope Vpp 2.000 V",
    setup: function (slot) {
      return bench(slot, { start: { shape: "sine", freq: 1000, vpp: 2, offset: 0, load: "50", out: true } },
        { start: { ch: [{ vdiv: 1 }], tdiv: 2e-4, trig: { level: 0, mode: "auto" }, meas: ["vpp"] }, show: ["meas"] });
    },
    inputs: [{ id: "why", label: { en: "Reason", ar: "السبب", id: "Penyebab" }, options: [
      ["probe", { en: "The probe is ×10", ar: "المجس ×10", id: "Probe ×10" }],
      ["load", { en: "Load setting 50 Ω, but the scope is High-Z", ar: "إعداد الحمل 50 Ω، لكن الراسم High-Z", id: "Pengaturan beban 50 Ω, tapi osiloskop High-Z" }],
      ["broken", { en: "The generator is broken", ar: "المولّد معطّل", id: "Generator rusak" }]] }],
    checks: [
      { label: { en: "Reason", ar: "السبب", id: "Penyebab" }, test: function (c) { return c.val("why") === "load"; } },
      { label: { en: "The display still says 2 Vpp", ar: "الشاشة ما زالت تقول 2 Vpp", id: "Layar tetap 2 Vpp" }, test: function (c) { return near(g(c).vpp, 2, 0.01) || { en: "Do not change the amplitude to 1 Vpp. Fix the real cause.", ar: "لا تغيّر السعة إلى 1 Vpp. أصلح السبب الحقيقي.", id: "Jangan ubah amplitudo jadi 1 Vpp. Perbaiki penyebab aslinya." }; } },
      { label: { en: "The scope gets 2 Vpp", ar: "الراسم يستقبل 2 Vpp", id: "Osiloskop menerima 2 Vpp" }, test: level("vpp", 2) }
    ],
    hints: [{ en: "With 50 Ω chosen, the generator doubles its inside voltage, because it expects half to be lost in a 50 Ω load. A scope does not take that half.", ar: "عند اختيار 50 Ω يضاعف المولّد جهده الداخلي، لأنه يتوقع أن يضيع النصف في حمل 50 Ω. الراسم لا يأخذ هذا النصف.", id: "Kalau 50 Ω dipilih, generator menggandakan tegangan dalamnya, karena ia mengira separuhnya hilang di beban 50 Ω. Osiloskop tidak mengambil separuh itu." }]
  });

  Instr.task(document.getElementById("l3"), {
    id: "instr-5-l3",
    title: { en: "Arbitrary wave: a staircase", ar: "موجة اختيارية: درج", id: "Gelombang arbitrary: tangga" },
    html: { en: "<p>Test an ADC with a staircase: <b>0 V, 1 V, 2 V, 3 V</b>, each step 250 µs, then it starts again. Use shape Arb. Type the points (−1 … +1), then choose amplitude, offset and frequency.</p>", ar: "<p>اختبر محوّل ADC بدرج: <b>0 V، ‏1 V، ‏2 V، ‏3 V</b>، كل درجة 250 µs، ثم يبدأ من جديد. استخدم الشكل Arb. اكتب النقاط (−1 … +1)، ثم اختر السعة والإزاحة والتردد.</p>", id: "<p>Uji ADC dengan tangga: <b>0 V, 1 V, 2 V, 3 V</b>, tiap anak tangga 250 µs, lalu mulai lagi. Pakai bentuk Arb. Ketik titik-titiknya (−1 … +1), lalu pilih amplitudo, offset dan frekuensi.</p>" },
    example: "ARB   points −1, −0.333, 0.333, 1   Ampl 3 Vpp   Offset 1.5 V   Freq 1 kHz",
    exampleNote: { en: "The generator holds each point for the same time, like a DAC. Volts = offset + point × amplitude ÷ 2.", ar: "المولّد يثبّت كل نقطة نفس الزمن، مثل DAC. الفولت = الإزاحة + النقطة × السعة ÷ 2.", id: "Generator menahan setiap titik dengan waktu sama, seperti DAC. Volt = offset + titik × amplitudo ÷ 2." },
    setup: function (slot) {
      return bench(slot, { start: { shape: "arb", freq: 500, vpp: 2, offset: 0, points: [0, 1, 0, -1], out: true } },
        { start: { ch: [{ vdiv: 1, pos: -2 }], tdiv: 2e-4, trig: { level: 0.5, mode: "auto" } }, show: ["vert", "horiz", "trig", "run"] });
    },
    checks: [
      { label: { en: "Shape Arb, output ON", ar: "الشكل Arb، الخرج يعمل", id: "Bentuk Arb, output ON" }, test: function (c) { var a = isShape("arb", "Arb")(c); return a === true ? outOn(c) : a; } },
      { label: { en: "Repeats every 1 ms (4 × 250 µs)", ar: "يتكرر كل 1 ms ‏(4 × 250 µs)", id: "Berulang tiap 1 ms (4 × 250 µs)" }, test: isFreq(1000) },
      { label: { en: "Steps at 0 V, 1 V, 2 V and 3 V", ar: "درجات عند 0 V و 1 V و 2 V و 3 V", id: "Anak tangga di 0 V, 1 V, 2 V dan 3 V" }, test: function (c) {
        var s = g(c), sig = s.sig, got = [];
        if (!s.out) return false;
        for (var k = 0; k < 4; k++) got.push(Instr.wave(sig, (k + 0.5) / 4 / sig.freq));
        var ok = got.every(function (v, k) { return Math.abs(v - k) <= 0.03; });
        return ok || { en: "The four steps are now " + got.map(function (v) { return v.toFixed(2); }).join(", ") + " V.", ar: "الدرجات الأربع الآن " + got.map(function (v) { return v.toFixed(2); }).join("، ") + " V.", id: "Keempat anak tangga sekarang " + got.map(function (v) { return v.toFixed(2); }).join("; ") + " V." };
      } }
    ],
    hints: [
      { en: "From 0 V to 3 V: amplitude 3 Vpp, offset 1.5 V. Then −1 is 0 V and +1 is 3 V.", ar: "من 0 V إلى 3 V: السعة 3 Vpp والإزاحة 1.5 V. عندها −1 تساوي 0 V و +1 تساوي 3 V.", id: "Dari 0 V ke 3 V: amplitudo 3 Vpp, offset 1,5 V. Maka −1 = 0 V dan +1 = 3 V." },
      { en: "1 V and 2 V are a third of the way: −0.333 and 0.333. Four steps of 250 µs = 1 ms = 1 kHz.", ar: "1 V و 2 V على بعد الثلث: −0.333 و 0.333. أربع درجات × 250 µs = 1 ms = 1 kHz.", id: "1 V dan 2 V ada di sepertiga jalan: −0,333 dan 0,333. Empat anak tangga 250 µs = 1 ms = 1 kHz." }
    ]
  });
})();
