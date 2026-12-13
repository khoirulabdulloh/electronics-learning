/* Instruments, module 6 "Measurement evidence": the capture rules, file names, units and the checked tasks. */
(function () {
  "use strict";
  var near = Instr.near, T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  var SIG555 = { shape: "square", freq: 1500, vpp: 9, offset: 4.5, duty: 0.6, rise: 1e-7 };
  var NAME_RE = /^[A-Z]\d_T\d+_C\d{2}_[A-Za-z0-9]+\.png$/;
  function scopeIn(slot, o) { var d = document.createElement("div"); slot.appendChild(d); return Instr.scope(d, o); }
  function steadyOk(s) { var m = s.m[0]; return !!m && s.triggered && !m.clipped && m.heightDiv >= 3.9 && m.heightDiv <= 8.05; }
  function hasNumber(s) { var m = s.m[0]; return !!m && s.meas.some(function (k) { return m[k] !== null && m[k] !== undefined; }); }

  /* ---------- try it: the six rules turn green ---------- */
  var RULES = [
    { k: "point", t: { en: "1 point: label set", ar: "1 النقطة: الاسم مكتوب", id: "1 titik: label diisi" }, ok: function (s) { return s.ch[0].label.trim().length > 0; } },
    { k: "set", t: { en: "2 settings: probe matches", ar: "2 الإعدادات: المجس مطابق", id: "2 pengaturan: probe cocok" }, ok: function (s) { return s.probeOk[0]; } },
    { k: "steady", t: { en: "3 steady: triggered, 4–8 squares", ar: "3 الثبات: زناد، 4–8 مربعات", id: "3 stabil: trigger, 4–8 kotak" }, ok: steadyOk },
    { k: "num", t: { en: "4 number on screen", ar: "4 رقم على الشاشة", id: "4 angka di layar" }, ok: hasNumber },
    { k: "stop", t: { en: "Stop pressed", ar: "تم ضغط Stop", id: "Stop ditekan" }, ok: function (s) { return !s.run; } },
    { k: "name", t: { en: "5 name: saved as X0_T0_C00_POINT.png", ar: "5 الاسم: محفوظ باسم X0_T0_C00_POINT.png", id: "5 nama: disimpan sebagai X0_T0_C00_POINT.png" }, ok: function (s) { return !!s.saved && NAME_RE.test(s.saved.name); } }
  ];
  var gBox = document.getElementById("goals");
  RULES.forEach(function (r) { var e = document.createElement("span"); e.setAttribute("data-k", r.k); e.textContent = T(r.t); gBox.appendChild(e); });
  var tryScope = scopeIn(document.getElementById("scopeTry"), {
    channels: [{ sig: SIG555, probe: 10 }], start: { ch: [{ vdiv: 5, probe: 1 }], tdiv: 1e-3, trig: { level: 1 } },
    show: ["vert", "horiz", "trig", "meas", "run", "save", "label"]
  });
  function paint(s) {
    RULES.forEach(function (r) {
      var e = gBox.querySelector('[data-k="' + r.k + '"]'), ok = !!r.ok(s);
      e.classList.toggle("ok", ok); e.textContent = T(r.t) + (ok ? " ✓" : "");
    });
  }
  tryScope.onChange(paint); paint(tryScope.state());

  /* ---------- your turn ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "instr-6-capture",
    title: { en: "Save a capture as evidence", ar: "احفظ لقطة كإثبات", id: "Simpan capture sebagai bukti" },
    html: {
      en: "<p>Task A4, part 3. You are competitor 07. Show the 555 output at TP3 (×10 probe). The judge wants the frequency and Vpp on the capture. Set the label to <b>TP3</b>, turn on Freq and Vpp, press Stop, and save as <code>A4_T3_C07_TP3.png</code>.</p>",
      ar: "<p>المهمة A4، الجزء 3. أنت المتسابق 07. اعرض مخرج 555 عند TP3 (مجس ×10). الحَكَم يريد التردد و Vpp على اللقطة. اكتب الاسم <b>TP3</b>، شغّل Freq و Vpp، اضغط Stop، واحفظ باسم <code>A4_T3_C07_TP3.png</code>.</p>",
      id: "<p>Tugas A4, bagian 3. Kamu peserta 07. Tampilkan output 555 di TP3 (probe ×10). Juri ingin frekuensi dan Vpp ada di capture. Isi label <b>TP3</b>, nyalakan Freq dan Vpp, tekan Stop, dan simpan sebagai <code>A4_T3_C07_TP3.png</code>.</p>"
    },
    example: "CH1 TP3  2 V/div DC ×10  H 200 µs/div  ...  Stop\nFreq(1) 1.500 kHz   Vpp(1) 9.000 V\nfile: A4_T3_C07_TP3.png",
    setup: function (slot) {
      return scopeIn(slot, { channels: [{ sig: SIG555, probe: 10 }], start: { ch: [{ vdiv: 5, probe: 1 }], tdiv: 1e-3, trig: { level: 1 } }, show: ["vert", "horiz", "trig", "meas", "run", "save", "label"] });
    },
    checks: [
      { label: { en: "You saved a picture", ar: "حفظت صورة", id: "Kamu sudah menyimpan gambar" }, test: function (c) { return !!c.inst.state().saved || { en: "Press Save picture when everything is ready.", ar: "اضغط حفظ الصورة عندما يكون كل شيء جاهزاً.", id: "Tekan Simpan gambar saat semuanya siap." }; } },
      { label: { en: "File name exactly A4_T3_C07_TP3.png", ar: "اسم الملف بالضبط A4_T3_C07_TP3.png", id: "Nama file persis A4_T3_C07_TP3.png" }, test: function (c) { var s = c.inst.state().saved; return !!s && (s.name === "A4_T3_C07_TP3.png" || { en: "You saved \"" + s.name + "\".", ar: "حفظت \"" + s.name + "\".", id: "Kamu menyimpan \"" + s.name + "\"." }); } },
      { label: { en: "On the saved picture: label TP3, probe ×10", ar: "في الصورة المحفوظة: الاسم TP3، والمجس ×10", id: "Di gambar tersimpan: label TP3, probe ×10" }, test: function (c) { var s = c.inst.state().saved; if (!s) return false; return (/TP3/i.test(s.state.ch[0].label) && s.state.probeOk[0]) || false; } },
      { label: { en: "On the saved picture: triggered, 4–8 squares, not cut off, stopped", ar: "في الصورة المحفوظة: زناد، 4–8 مربعات، غير مقطوعة، متوقفة", id: "Di gambar tersimpan: ter-trigger, 4–8 kotak, tidak terpotong, berhenti" }, test: function (c) { var s = c.inst.state().saved; if (!s) return false; if (s.state.run) return { en: "Press Stop before you save.", ar: "اضغط Stop قبل الحفظ.", id: "Tekan Stop sebelum menyimpan." }; return steadyOk(s.state); } },
      { label: { en: "On the saved picture: Freq and Vpp with numbers", ar: "في الصورة المحفوظة: Freq و Vpp بأرقام", id: "Di gambar tersimpan: Freq dan Vpp dengan angka" }, test: function (c) { var s = c.inst.state().saved; if (!s) return false; var m = s.state.m[0]; return s.state.meas.indexOf("freq") >= 0 && s.state.meas.indexOf("vpp") >= 0 && m.freq !== null && m.vpp !== null; } }
    ],
    hints: [{ en: "First the screen (probe ×10, 2 V/div, ground 2.5 squares down, 200 µs/div, trigger 4.5 V). Then label, Measure, Stop, name, Save.", ar: "أولاً الشاشة (المجس ×10، ‏2 V/div، الأرضي 2.5 مربع للأسفل، ‏200 µs/div، الزناد 4.5 V). ثم الاسم والقياس و Stop واسم الملف والحفظ.", id: "Layar dulu (probe ×10, 2 V/div, ground 2,5 kotak ke bawah, 200 µs/div, trigger 4,5 V). Lalu label, Measure, Stop, nama, Simpan." }, { en: "The checker looks at the picture at the moment you saved it. Change something? Save again.", ar: "الفاحص ينظر إلى الصورة لحظة الحفظ. غيّرت شيئاً؟ احفظ من جديد.", id: "Pemeriksa melihat gambar saat kamu menyimpan. Mengubah sesuatu? Simpan lagi." }]
  });

  var PRE = [
    { id: "a", from: "0.0047 A", v: 0.0047, unit: "A", want: "4.7 mA" },
    { id: "b", from: "1500 Hz", v: 1500, unit: "Hz", want: "1.5 kHz" },
    { id: "c", from: "0.000022 F", v: 22e-6, unit: "F", want: "22 µF" },
    { id: "d", from: "4700000 Ω", v: 4.7e6, unit: "Ω", want: "4.7 MΩ" },
    { id: "e", from: "0.00000025 s", v: 2.5e-7, unit: "s", want: "250 ns" }
  ];
  Instr.task(document.getElementById("t2"), {
    id: "instr-6-prefix",
    title: { en: "Write values with a prefix", ar: "اكتب القيم مع بادئة", id: "Tulis nilai dengan awalan" },
    html: { en: "<p>Rewrite each value with a prefix, so the number is between 1 and 999. Type µ as µ or u.</p>", ar: "<p>أعد كتابة كل قيمة مع بادئة، ليكون الرقم بين 1 و 999. اكتب µ كـ µ أو u.</p>", id: "<p>Tulis ulang setiap nilai dengan awalan, supaya angkanya antara 1 dan 999. Ketik µ sebagai µ atau u.</p>" },
    example: "0.0047 A  →  4.7 mA",
    inputs: PRE.map(function (p) { return { id: p.id, label: p.from, placeholder: "" }; }),
    checks: PRE.map(function (p) {
      return { label: p.from + " → " + p.want, test: function (c) {
        var q = c.q(p.id);
        if (!q) return false;
        if (q.unit !== p.unit || !near(q.v, p.v, 0.001)) return { en: "Not the same value. Check the prefix.", ar: "ليست نفس القيمة. افحص البادئة.", id: "Nilainya tidak sama. Cek awalannya." };
        return (Math.abs(q.num) >= 1 && Math.abs(q.num) < 1000) || { en: "Right value, but choose a prefix so the number is between 1 and 999.", ar: "القيمة صحيحة، لكن اختر بادئة ليكون الرقم بين 1 و 999.", id: "Nilainya benar, tapi pilih awalan supaya angkanya antara 1 dan 999." };
      } };
    }),
    hints: [{ en: "Move the point 3 places for each prefix step: 0.0047 A = 4.7 mA, 0.0000047 A = 4.7 µA.", ar: "حرّك الفاصلة 3 خانات لكل خطوة بادئة: 0.0047 A = 4.7 mA، و 0.0000047 A = 4.7 µA.", id: "Geser koma 3 tempat untuk setiap langkah awalan: 0,0047 A = 4,7 mA, 0,0000047 A = 4,7 µA." }]
  });

  Instr.task(document.getElementById("t3"), {
    id: "instr-6-table",
    title: { en: "Fill the answer sheet: error and OK?", ar: "املأ ورقة الإجابة: الخطأ وهل هو مقبول؟", id: "Isi lembar jawaban: galat dan OK?" },
    html: { en: "<p>The task says: f must be within <b>5 %</b>, Vpp within <b>3 %</b>.</p><div class='scroll'><table class='ltr' style='min-width:380px'><thead><tr><th>Value</th><th>Expected</th><th>Measured</th></tr></thead><tbody><tr><td>f</td><td>1.00 kHz</td><td>1.046 kHz</td></tr><tr><td>Vpp</td><td>9.0 V</td><td>8.72 V</td></tr></tbody></table></div>", ar: "<p>المهمة تقول: f يجب أن يكون ضمن <b>5 %</b>، و Vpp ضمن <b>3 %</b>.</p><div class='scroll'><table class='ltr' style='min-width:380px'><thead><tr><th>Value</th><th>Expected</th><th>Measured</th></tr></thead><tbody><tr><td>f</td><td>1.00 kHz</td><td>1.046 kHz</td></tr><tr><td>Vpp</td><td>9.0 V</td><td>8.72 V</td></tr></tbody></table></div>", id: "<p>Soal menyebut: f harus dalam <b>5 %</b>, Vpp dalam <b>3 %</b>.</p><div class='scroll'><table class='ltr' style='min-width:380px'><thead><tr><th>Value</th><th>Expected</th><th>Measured</th></tr></thead><tbody><tr><td>f</td><td>1.00 kHz</td><td>1.046 kHz</td></tr><tr><td>Vpp</td><td>9.0 V</td><td>8.72 V</td></tr></tbody></table></div>" },
    example: "f: error 4.6 %, OK",
    inputs: [
      { id: "ef", label: { en: "f: error", ar: "f: الخطأ", id: "f: galat" }, placeholder: "%" },
      { id: "of", label: { en: "f: OK?", ar: "f: مقبول؟", id: "f: OK?" }, options: [["yes", { en: "Yes", ar: "نعم", id: "Ya" }], ["no", { en: "No", ar: "لا", id: "Tidak" }]] },
      { id: "ev", label: { en: "Vpp: error", ar: "Vpp: الخطأ", id: "Vpp: galat" }, placeholder: "%" },
      { id: "ov", label: { en: "Vpp: OK?", ar: "Vpp: مقبول؟", id: "Vpp: OK?" }, options: [["yes", { en: "Yes", ar: "نعم", id: "Ya" }], ["no", { en: "No", ar: "لا", id: "Tidak" }]] }
    ],
    checks: [
      { label: { en: "f: error 4.6 %", ar: "f: الخطأ 4.6 %", id: "f: galat 4,6 %" }, test: function (c) { var q = c.q("ef"); return !!q && q.unit === "%" && near(q.v, 4.6, 0.03); } },
      { label: { en: "f: verdict", ar: "f: الحكم", id: "f: keputusan" }, test: function (c) { return c.val("of") === "yes"; } },
      { label: { en: "Vpp: error 3.1 %", ar: "Vpp: الخطأ 3.1 %", id: "Vpp: galat 3,1 %" }, test: function (c) { var q = c.q("ev"); return !!q && q.unit === "%" && near(q.v, 0.28 / 9 * 100, 0.04); } },
      { label: { en: "Vpp: verdict", ar: "Vpp: الحكم", id: "Vpp: keputusan" }, test: function (c) { return c.val("ov") === "no" || (c.val("ov") ? { en: "3.1 % is more than 3 %.", ar: "3.1 % أكبر من 3 %.", id: "3,1 % lebih dari 3 %." } : false); } }
    ],
    hints: [{ en: "error % = |measured − expected| ÷ expected × 100. Write the % sign.", ar: "الخطأ % = |المقاسة − المتوقعة| ÷ المتوقعة × 100. اكتب علامة %.", id: "galat % = |ukur − perkiraan| ÷ perkiraan × 100. Tulis tanda %." }, { en: "Vpp: |8.72 − 9.0| = 0.28. 0.28 ÷ 9.0 × 100 = ?", ar: "Vpp: |8.72 − 9.0| = 0.28. ‏0.28 ÷ 9.0 × 100 = ؟", id: "Vpp: |8,72 − 9,0| = 0,28. 0,28 ÷ 9,0 × 100 = ?" }]
  });

  /* ---------- level up ---------- */
  var ACC = [["acc", { en: "Accept", ar: "قبول", id: "Terima" }], ["rej", { en: "Reject", ar: "رفض", id: "Tolak" }]];
  var CASES = [
    { q: { en: "A: capture with label TP3, Freq 1.500 kHz on the screen, file A4_T3_C07_TP3.png", ar: "A: لقطة باسم TP3، و Freq 1.500 kHz على الشاشة، والملف A4_T3_C07_TP3.png", id: "A: capture dengan label TP3, Freq 1.500 kHz di layar, file A4_T3_C07_TP3.png" }, a: "acc" },
    { q: { en: "B: a blurry phone photo of the scope screen", ar: "B: صورة غير واضحة لشاشة الراسم بالهاتف", id: "B: foto HP buram dari layar osiloskop" }, a: "rej" },
    { q: { en: "C: capture where the wave is cut off and Vpp shows \"?\"", ar: "C: لقطة الموجة فيها مقطوعة و Vpp يعرض \"?\"", id: "C: capture yang gelombangnya terpotong dan Vpp menunjukkan \"?\"" }, a: "rej" },
    { q: { en: "D: answer sheet says \"f = 1500\"", ar: "D: ورقة الإجابة تقول \"f = 1500\"", id: "D: lembar jawaban menulis \"f = 1500\"" }, a: "rej" }
  ];
  Instr.task(document.getElementById("l1"), {
    id: "instr-6-l1",
    title: { en: "Be the judge", ar: "كن الحَكَم", id: "Jadilah juri" },
    html: { en: "<p>Would a judge accept this evidence?</p>", ar: "<p>هل يقبل الحَكَم هذا الإثبات؟</p>", id: "<p>Apakah juri akan menerima bukti ini?</p>" },
    inputs: CASES.map(function (k, i) { return { id: "c" + i, label: k.q, options: ACC }; }),
    checks: CASES.map(function (k, i) { return { label: { en: "Case " + "ABCD"[i], ar: "الحالة " + "ABCD"[i], id: "Kasus " + "ABCD"[i] }, test: function (c) { return c.val("c" + i) === k.a; } }; }),
    hints: [{ en: "Use the six rules: point, settings, steady, number, name, unit.", ar: "استخدم القواعد الست: النقطة، الإعدادات، الثبات، الرقم، الاسم، الوحدة.", id: "Pakai enam aturan: titik, pengaturan, stabil, angka, nama, satuan." }]
  });

  var NAMES = [["n1", "TP1", "C2_T1_C12_TP1.png"], ["n2", "TP4", "C2_T1_C12_TP4.png"], ["n3", "OUT", "C2_T1_C12_OUT.png"]];
  Instr.task(document.getElementById("l2"), {
    id: "instr-6-l2",
    title: { en: "Three captures, three names", ar: "ثلاث لقطات وثلاثة أسماء", id: "Tiga capture, tiga nama" },
    html: { en: "<p>Module C2, task 1. You are competitor 12. You measured at TP1, TP4 and OUT. Write the three file names with the pattern <code>Module_Task_Competitor_Point.png</code>.</p>", ar: "<p>الوحدة C2، المهمة 1. أنت المتسابق 12. قِست عند TP1 و TP4 و OUT. اكتب أسماء الملفات الثلاثة بالنمط <code>Module_Task_Competitor_Point.png</code>.</p>", id: "<p>Modul C2, tugas 1. Kamu peserta 12. Kamu mengukur di TP1, TP4 dan OUT. Tulis tiga nama file dengan pola <code>Module_Task_Competitor_Point.png</code>.</p>" },
    example: "C2_T1_C12_TP1.png",
    inputs: NAMES.map(function (n) { return { id: n[0], label: n[1], text: true }; }),
    checks: NAMES.map(function (n) { return { label: n[1], test: function (c) { var v = c.val(n[0]); return v === n[2] || (v.toLowerCase() === n[2].toLowerCase() ? { en: "Capital letters must match the pattern.", ar: "الحروف الكبيرة يجب أن تطابق النمط.", id: "Huruf besar harus sama dengan pola." } : false); } }; }),
    hints: [{ en: "Competitor numbers have two digits: C12. Task 1 is T1.", ar: "أرقام المتسابقين من خانتين: C12. المهمة 1 هي T1.", id: "Nomor peserta dua digit: C12. Tugas 1 adalah T1." }]
  });

  Instr.task(document.getElementById("l3"), {
    id: "instr-6-l3",
    title: { en: "Is 4.982 V within 5.00 V ± 1 %?", ar: "هل 4.982 V ضمن 5.00 V ± 1 %؟", id: "Apakah 4,982 V dalam 5,00 V ± 1 %?" },
    html: { en: "<p>The meter shows <b>4.982 V</b> on its 6.000 V range, accuracy ±(0.5 % + 3 digits). Work out the ± value. The real voltage is somewhere in reading ± that value. Is all of that inside the spec 5.00 V ± 1 % (4.95 V to 5.05 V)?</p>", ar: "<p>الجهاز يعرض <b>4.982 V</b> على مدى 6.000 V، والدقة ±(0.5 % + 3 digits). احسب قيمة ±. الجهد الحقيقي في مكان ما ضمن القراءة ± هذه القيمة. هل كل ذلك داخل المواصفة 5.00 V ± 1 % (من 4.95 V إلى 5.05 V)؟</p>", id: "<p>Meter menunjukkan <b>4.982 V</b> pada range 6.000 V, akurasi ±(0,5 % + 3 digit). Hitung nilai ± nya. Tegangan sebenarnya ada di antara bacaan ± nilai itu. Apakah semuanya di dalam spesifikasi 5,00 V ± 1 % (4,95 V sampai 5,05 V)?</p>" },
    example: "4.982 V ± 0.028 V  →  4.954 V … 5.010 V",
    inputs: [{ id: "u", label: { en: "± value", ar: "قيمة ±", id: "Nilai ±" }, placeholder: "V" }, { id: "in", label: { en: "Inside the spec?", ar: "داخل المواصفة؟", id: "Di dalam spesifikasi?" }, options: [["yes", { en: "Yes, all of it", ar: "نعم، كلها", id: "Ya, seluruhnya" }], ["no", { en: "No", ar: "لا", id: "Tidak" }]] }],
    checks: [
      { label: "± 0.028 V", test: function (c) { var q = c.q("u"); return (!!q && q.unit === "V" && near(q.v, 0.005 * 4.982 + 0.003, 0.04)) || { en: "0.5 % of 4.982 V = 0.0249 V. 3 digits = 0.003 V. Add them.", ar: "0.5 % من 4.982 V = 0.0249 V. و 3 digits = 0.003 V. اجمعهما.", id: "0,5 % dari 4,982 V = 0,0249 V. 3 digit = 0,003 V. Jumlahkan." }; } },
      { label: { en: "Verdict", ar: "الحكم", id: "Keputusan" }, test: function (c) { return c.val("in") === "yes"; } }
    ],
    hints: [{ en: "Lowest: 4.982 − 0.028 = 4.954 V. Highest: 5.010 V. Compare with 4.95 and 5.05.", ar: "الأدنى: 4.982 − 0.028 = 4.954 V. الأعلى: 5.010 V. قارن مع 4.95 و 5.05.", id: "Terendah: 4,982 − 0,028 = 4,954 V. Tertinggi: 5,010 V. Bandingkan dengan 4,95 dan 5,05." }]
  });
})();
