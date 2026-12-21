/* Basic electronics, module 10 "The 555 timer and PWM": 555 astable on a scope, PWM average, checked tasks. */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  var eng = Instr.eng, Q = Bench.checkQ, near = Instr.near;
  var TSTEPS = [1e-6, 2e-6, 5e-6, 1e-5, 2e-5, 5e-5, 1e-4, 2e-4, 5e-4, 1e-3, 2e-3, 5e-3, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1];
  function f555(r1, r2, c) { return 1.44 / ((r1 + 2 * r2) * c); }
  function d555(r1, r2) { return (r1 + r2) / (r1 + 2 * r2); }
  function scopeIn(slot, o) { var d = document.createElement("div"); slot.appendChild(d); return Instr.scope(d, o); }

  /* ---------- try it: 555 on a scope ---------- */
  var box = document.getElementById("t555");
  var bench = document.createElement("div"); bench.className = "bench"; box.appendChild(bench);
  var out = Bench.readout(box);
  var RES = Bench.series(Bench.E12, 1000, 100000);
  var scope = scopeIn(box, { channels: [{ sig: { shape: "pulse", freq: 686, vpp: 4.5, offset: 0, duty: 0.524, rise: 1e-7 }, probe: 1 }], start: { ch: [{ vdiv: 2, pos: -2 }], tdiv: 5e-4, trig: { level: 4.5 }, meas: ["freq", "duty"] }, show: ["horiz", "meas", "run"] });
  var s1 = Bench.slider(bench, { label: "R1", list: RES, value: 1000, unit: "Ω", onInput: draw });
  var s2 = Bench.slider(bench, { label: "R2", list: RES, value: 10000, unit: "Ω", onInput: draw });
  var sC = Bench.slider(bench, { label: "C", list: [1e-9, 2.2e-9, 4.7e-9, 10e-9, 22e-9, 47e-9, 100e-9, 220e-9, 470e-9, 1e-6], value: 100e-9, unit: "F", onInput: draw });
  function draw() {
    var r1 = s1.get(), r2 = s2.get(), c = sC.get(), f = f555(r1, r2, c), d = d555(r1, r2);
    scope.setSignal(0, { shape: "pulse", freq: f, vpp: 4.5, offset: 0, duty: d, rise: 1e-7 });
    var td = TSTEPS.filter(function (t) { return t * 10 >= 2.5 / f; })[0] || 1;
    scope.set(function (s) { s.tdiv = td; });
    out.set([["tH", eng(0.693 * (r1 + r2) * c, "s", 3)], ["tL", eng(0.693 * r2 * c, "s", 3)], ["f", eng(f, "Hz", 3)], ["D", (d * 100).toFixed(1) + " %"]]);
  }
  draw();

  /* ---------- try it: PWM average ---------- */
  var pb = document.getElementById("pwmTry");
  var pp = document.createElement("div"); pb.appendChild(pp);
  var pbench = document.createElement("div"); pbench.className = "bench"; pb.appendChild(pbench);
  var pout = Bench.readout(pb);
  var sD = Bench.slider(pbench, { label: { en: "Duty cycle", ar: "نسبة التشغيل", id: "Duty cycle" }, min: 0, max: 100, step: 5, value: 25, fmt: function (v) { return v + " %"; }, onInput: drawPwm });
  function drawPwm() {
    var d = sD.get() / 100, path = "M20 110", x = 20, w = 80;
    for (var k = 0; k < 5; k++) { var h = w * d; path += d > 0 ? " V30 H" + (x + h) + " V110 H" + (x + w) : " H" + (x + w); x += w; }
    var avgY = 110 - 80 * d;
    pp.innerHTML = '<svg class="bench-pic" viewBox="0 0 520 140" role="img" aria-label="PWM wave between 0 and 12 V, and a dashed line at the average voltage. An LED on the right gets brighter with the duty cycle." data-label-ar="موجة PWM بين 0 و 12 V، وخط متقطع عند متوسط الجهد. ‏LED على اليمين يزداد سطوعاً مع نسبة التشغيل." data-label-id="Gelombang PWM antara 0 dan 12 V, dan garis putus-putus pada tegangan rata-rata. LED di kanan makin terang dengan duty cycle.">' +
      '<path d="M20 110 H420" stroke="#9AA7B8"/><text x="14" y="34" font-size="11" fill="#5A6B82" text-anchor="end">12</text><text x="14" y="114" font-size="11" fill="#5A6B82" text-anchor="end">0</text>' +
      '<path d="' + path + '" stroke="#D9621E" stroke-width="3" fill="none"/>' +
      '<path d="M20 ' + avgY + ' H420" stroke="#2563C9" stroke-width="2.5" stroke-dasharray="7 5"/><text x="424" y="' + (avgY + 4) + '" font-size="12" font-weight="800" fill="#2563C9">avg</text>' +
      '<circle cx="480" cy="70" r="' + (16 + 22 * d) + '" fill="#F5D90A" opacity="' + (0.85 * d).toFixed(2) + '"/><circle cx="480" cy="70" r="14" fill="#FFF3B0" stroke="#1B2A41" stroke-width="2"/></svg>';
    pout.set([["Vavg = D × 12 V", eng(d * 12, "V", 3)], [{ en: "Power to the load", ar: "القدرة إلى الحِمل", id: "Daya ke beban" }, Math.round(d * 100) + " %"]]);
  }
  drawPwm();

  /* ---------- your turn ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "basics-10-astable",
    title: { en: "Astable: frequency and duty", ar: "Astable: التردد ونسبة التشغيل", id: "Astable: frekuensi dan duty" },
    html: { en: "<p>R1 = 1 kΩ, R2 = 10 kΩ, C = 100 nF. Work out f and the duty cycle.</p>", ar: "<p>R1 = 1 kΩ، و R2 = 10 kΩ، و C = 100 nF. احسب f ونسبة التشغيل.</p>", id: "<p>R1 = 1 kΩ, R2 = 10 kΩ, C = 100 nF. Hitung f dan duty cycle.</p>" },
    example: "f = … Hz   D = … %",
    inputs: [{ id: "f", label: "f", placeholder: "Hz" }, { id: "d", label: "D", placeholder: "%" }],
    checks: [
      { label: "f = 1.44 ÷ ((R1 + 2 R2) C)", test: function (c) { return Q(c, "f", f555(1000, 10000, 100e-9), "Hz"); } },
      { label: "D = (R1 + R2) ÷ (R1 + 2 R2)", test: function (c) { return Q(c, "d", 1100 / 21, "%"); } }
    ],
    hints: [{ en: "R1 + 2 × R2 = 21 kΩ. 21 kΩ × 100 nF = 2.1 ms. 1.44 ÷ 2.1 ms = ?", ar: "‏R1 + 2 × R2 = 21 kΩ. ‏21 kΩ × 100 nF = 2.1 ms. ‏1.44 ÷ 2.1 ms = ؟", id: "R1 + 2 × R2 = 21 kΩ. 21 kΩ × 100 nF = 2,1 ms. 1,44 ÷ 2,1 ms = ?" }, { en: "D = 11 ÷ 21.", ar: "D = 11 ÷ 21.", id: "D = 11 ÷ 21." }]
  });

  Instr.task(document.getElementById("t2"), {
    id: "basics-10-mono",
    title: { en: "Monostable delay", ar: "تأخير monostable", id: "Tunda monostable" },
    html: { en: "<p>A 555 monostable with R = 100 kΩ and C = 100 µF. How long does the light stay on after one press?</p>", ar: "<p>‏555 في وضع monostable مع R = 100 kΩ و C = 100 µF. كم يبقى الضوء مشتعلاً بعد ضغطة واحدة؟</p>", id: "<p>555 monostable dengan R = 100 kΩ dan C = 100 µF. Berapa lama lampu menyala setelah satu tekan?</p>" },
    example: "T = … s",
    inputs: [{ id: "t", label: "T", placeholder: "s" }],
    checks: [{ label: "T = 1.1 × R × C", test: function (c) { return Q(c, "t", 11, "s"); } }],
    hints: [{ en: "100 kΩ × 100 µF = 10 s. Times 1.1.", ar: "‏100 kΩ × 100 µF = 10 s. ثم × 1.1.", id: "100 kΩ × 100 µF = 10 s. Kali 1,1." }]
  });

  Instr.task(document.getElementById("t3"), {
    id: "basics-10-scope",
    title: { en: "Read the 555 on the scope", ar: "اقرأ الـ 555 على راسم الإشارة", id: "Baca 555 di osiloskop" },
    html: { en: "<p>This is pin 3 of a 555 on 9 V. Read Freq and Duty from the screen. Then work out the average voltage.</p>", ar: "<p>هذا الطرف 3 من 555 على 9 V. اقرأ Freq و Duty من الشاشة. ثم احسب متوسط الجهد.</p>", id: "<p>Ini pin 3 dari 555 pada 9 V. Baca Freq dan Duty di layar. Lalu hitung tegangan rata-ratanya.</p>" },
    example: "f = 1.20 kHz   D = 70 %   Vavg = …",
    setup: function (slot) { return scopeIn(slot, { channels: [{ sig: { shape: "pulse", freq: 1200, vpp: 4.5, offset: 0, duty: 0.7, rise: 1e-7 }, probe: 1 }], start: { ch: [{ vdiv: 2, pos: -2 }], tdiv: 5e-4, trig: { level: 4.5 }, meas: ["freq", "duty"] }, show: ["horiz", "meas", "run"] }); },
    inputs: [{ id: "f", label: "f", placeholder: "kHz" }, { id: "d", label: "D", placeholder: "%" }, { id: "v", label: "Vavg", placeholder: "V" }],
    checks: [
      { label: "f", test: function (c) { return Q(c, "f", 1200, "Hz"); } },
      { label: "D", test: function (c) { return Q(c, "d", 70, "%"); } },
      { label: "Vavg = D × 9 V", test: function (c) { return Q(c, "v", 6.3, "V"); } }
    ],
    hints: [{ en: "Freq and Duty are written under the screen.", ar: "‏Freq و Duty مكتوبان تحت الشاشة.", id: "Freq dan Duty tertulis di bawah layar." }, { en: "0.70 × 9 V = ?", ar: "‏0.70 × 9 V = ؟", id: "0,70 × 9 V = ?" }]
  });

  Instr.task(document.getElementById("t4"), {
    id: "basics-10-pwm",
    title: { en: "PWM for a 12 V motor", ar: "‏PWM لمحرك 12 V", id: "PWM untuk motor 12 V" },
    html: { en: "<p>A 12 V motor gets PWM. a) Duty 25 %: what is the average voltage? b) Which duty cycle gives an average of 9 V?</p>", ar: "<p>محرك 12 V يأخذ PWM. أ) نسبة التشغيل 25 %: كم متوسط الجهد؟ ب) أي نسبة تشغيل تعطي متوسطاً 9 V؟</p>", id: "<p>Motor 12 V mendapat PWM. a) Duty 25 %: berapa tegangan rata-ratanya? b) Duty berapa yang memberi rata-rata 9 V?</p>" },
    example: "a) 3 V",
    inputs: [{ id: "a", label: "a) Vavg", placeholder: "V" }, { id: "b", label: "b) D", placeholder: "%" }],
    checks: [
      { label: "a) Vavg = D × Vcc", test: function (c) { return Q(c, "a", 3, "V"); } },
      { label: "b) D = Vavg ÷ Vcc", test: function (c) { return Q(c, "b", 75, "%"); } }
    ],
    hints: [{ en: "b) 9 ÷ 12 = 0.75.", ar: "ب) ‏9 ÷ 12 = 0.75.", id: "b) 9 ÷ 12 = 0,75." }]
  });

  Instr.task(document.getElementById("t5"), {
    id: "basics-10-bistable",
    title: { en: "The 555 as a bistable", ar: "الـ 555 كـ bistable", id: "555 sebagai bistable" },
    html: { en: "<p>A 555 bistable runs on 9 V. Which voltage level on pin 2 (trigger) sets the output HIGH, and on pin 6 (threshold) sets it LOW? Then: you press the pin 2 button, release it, and press nothing else. What is the output?</p>", ar: "<p>‏555 كـ bistable يعمل على 9 V. عند أي جهد على الطرف 2 (القدح) يصبح الخرج HIGH، وعند أي جهد على الطرف 6 (العتبة) يصبح LOW؟ ثم: تضغط زر الطرف 2 وتتركه ولا تضغط شيئاً آخر. ماذا يكون الخرج؟</p>", id: "<p>555 bistable bekerja pada 9 V. Pada tegangan berapa di pin 2 (trigger) output menjadi HIGH, dan di pin 6 (threshold) output menjadi LOW? Lalu: kamu menekan tombol pin 2, melepasnya, dan tidak menekan yang lain. Berapa output-nya?</p>" },
    example: "trigger below … V   threshold above … V   output: …",
    inputs: [{ id: "a", label: { en: "Trigger: below", ar: "القدح: تحت", id: "Trigger: di bawah" }, placeholder: "V" }, { id: "b", label: { en: "Threshold: above", ar: "العتبة: فوق", id: "Threshold: di atas" }, placeholder: "V" }, { id: "o", label: { en: "Output", ar: "الخرج", id: "Output" }, options: [["high", "HIGH"], ["low", "LOW"]] }],
    checks: [
      { label: { en: "1/3 of 9 V", ar: "ثلث 9 V", id: "1/3 dari 9 V" }, test: function (c) { return Q(c, "a", 3, "V"); } },
      { label: { en: "2/3 of 9 V", ar: "ثلثا 9 V", id: "2/3 dari 9 V" }, test: function (c) { return Q(c, "b", 6, "V"); } },
      { label: { en: "It remembers the last button", ar: "يتذكر آخر زر", id: "Ia mengingat tombol terakhir" }, test: function (c) { return c.val("o") === "high"; } }
    ],
    hints: [{ en: "9 ÷ 3 = 3 V and 9 × 2 ÷ 3 = 6 V. Pin 2 sets HIGH, so after it the output stays HIGH.", ar: "‏9 ÷ 3 = 3 V و 9 × 2 ÷ 3 = 6 V. الطرف 2 يجعل الخرج HIGH، فيبقى HIGH بعده.", id: "9 ÷ 3 = 3 V dan 9 × 2 ÷ 3 = 6 V. Pin 2 membuat HIGH, jadi setelahnya output tetap HIGH." }]
  });

  /* ---------- level up ---------- */
  var CS = [["1u", "1 µF"], ["10u", "10 µF"], ["100u", "100 µF"]];
  Instr.task(document.getElementById("l1"), {
    id: "basics-10-l1",
    title: { en: "A 1 Hz blinker", ar: "مومض 1 Hz", id: "Lampu kedip 1 Hz" },
    html: { en: "<p>R1 = 1 kΩ, R2 = 68 kΩ. You want about 1 blink per second (1 Hz). Work out C, then choose the nearest capacitor.</p>", ar: "<p>R1 = 1 kΩ، و R2 = 68 kΩ. تريد ومضة تقريباً كل ثانية (1 Hz). احسب C، ثم اختر أقرب مكثف.</p>", id: "<p>R1 = 1 kΩ, R2 = 68 kΩ. Kamu ingin sekitar 1 kedip per detik (1 Hz). Hitung C, lalu pilih kapasitor terdekat.</p>" },
    example: "C = … µF",
    inputs: [{ id: "c", label: "C", placeholder: "µF" }, { id: "p", label: { en: "Buy", ar: "اشترِ", id: "Beli" }, options: CS }],
    checks: [
      { label: "C = 1.44 ÷ ((R1 + 2 R2) × f)", test: function (c) { return Q(c, "c", 1.44 / 137000, "F", 0.03); } },
      { label: { en: "Nearest value", ar: "أقرب قيمة", id: "Nilai terdekat" }, test: function (c) { return c.val("p") === "10u"; } }
    ],
    hints: [{ en: "R1 + 2 × R2 = 137 kΩ. 1.44 ÷ 137 000 = ?", ar: "‏R1 + 2 × R2 = 137 kΩ. ‏1.44 ÷ 137 000 = ؟", id: "R1 + 2 × R2 = 137 kΩ. 1,44 ÷ 137 000 = ?" }]
  });

  Instr.task(document.getElementById("l2"), {
    id: "basics-10-l2",
    title: { en: "A 5 second timer", ar: "مؤقّت 5 ثوانٍ", id: "Timer 5 detik" },
    html: { en: "<p>Monostable, T = 5 s, C = 47 µF. Work out R. Choose the nearest E12 value. What is the real time with it?</p>", ar: "<p>Monostable، ‏T = 5 s، و C = 47 µF. احسب R. اختر أقرب قيمة E12. كم الزمن الحقيقي بها؟</p>", id: "<p>Monostable, T = 5 s, C = 47 µF. Hitung R. Pilih nilai E12 terdekat. Berapa waktu sebenarnya?</p>" },
    example: "R = 96.7 kΩ → E12 … → T = …",
    inputs: [{ id: "r", label: "R", placeholder: "kΩ" }, { id: "e", label: "E12", placeholder: "kΩ" }, { id: "t", label: { en: "Real T", ar: "T الحقيقي", id: "T sebenarnya" }, placeholder: "s" }],
    checks: [
      { label: "R = T ÷ (1.1 × C)", test: function (c) { return Q(c, "r", 5 / (1.1 * 47e-6), "Ω"); } },
      { label: "E12", test: function (c) { return Q(c, "e", 100000, "Ω", 0.001); } },
      { label: "T = 1.1 × 100 kΩ × 47 µF", test: function (c) { return Q(c, "t", 1.1 * 100000 * 47e-6, "s"); } }
    ],
    hints: [{ en: "5 ÷ (1.1 × 0.000047) = 96 712 Ω. E12 near 96.7 k: 82 k or 100 k.", ar: "‏5 ÷ (1.1 × 0.000047) = 96 712 Ω. قيم E12 قرب 96.7 k: ‏82 k أو 100 k.", id: "5 ÷ (1,1 × 0,000047) = 96 712 Ω. E12 dekat 96,7 k: 82 k atau 100 k." }]
  });

  Instr.task(document.getElementById("l3"), {
    id: "basics-10-l3",
    title: { en: "10 kHz, 25 % with a diode", ar: "‏10 kHz و 25 % مع دايود", id: "10 kHz, 25 % dengan dioda" },
    html: { en: "<p>A diode across R2 makes t<sub>H</sub> = 0.693 × R1 × C and t<sub>L</sub> = 0.693 × R2 × C. You want f = 10 kHz and D = 25 % with C = 10 nF. Work out R1 and R2.</p>", ar: "<p>دايود على R2 يجعل t<sub>H</sub> = 0.693 × R1 × C و t<sub>L</sub> = 0.693 × R2 × C. تريد f = 10 kHz و D = 25 % مع C = 10 nF. احسب R1 و R2.</p>", id: "<p>Dioda paralel R2 membuat t<sub>H</sub> = 0,693 × R1 × C dan t<sub>L</sub> = 0,693 × R2 × C. Kamu ingin f = 10 kHz dan D = 25 % dengan C = 10 nF. Hitung R1 dan R2.</p>" },
    example: "tH = 25 µs   tL = 75 µs",
    inputs: [{ id: "a", label: "R1", placeholder: "kΩ" }, { id: "b", label: "R2", placeholder: "kΩ" }],
    checks: [
      { label: "R1 = tH ÷ (0.693 C)", test: function (c) { return Q(c, "a", 25e-6 / (0.693 * 10e-9), "Ω", 0.03); } },
      { label: "R2 = tL ÷ (0.693 C)", test: function (c) { return Q(c, "b", 75e-6 / (0.693 * 10e-9), "Ω", 0.03); } }
    ],
    hints: [{ en: "T = 100 µs. tH = 25 µs, tL = 75 µs.", ar: "‏T = 100 µs. ‏tH = 25 µs، و tL = 75 µs.", id: "T = 100 µs. tH = 25 µs, tL = 75 µs." }, { en: "25 µs ÷ (0.693 × 10 nF) = 3.61 kΩ.", ar: "‏25 µs ÷ (0.693 × 10 nF) = 3.61 kΩ.", id: "25 µs ÷ (0,693 × 10 nF) = 3,61 kΩ." }]
  });
  void T; void near;
})();
