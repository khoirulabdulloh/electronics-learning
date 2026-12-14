/* Fault finding, module 2 "Find the fault step by step": fixed and random faults on FB-1. */
(function () {
  "use strict";
  var PARTS = ["D1", "U1", "C1", "R1", "R2", "R3", "D2"].map(function (p) { return [p, p]; });
  var TYPES = [["open", { en: "Open", ar: "مفتوح", id: "Open (putus)" }], ["short", { en: "Short", ar: "قصر", id: "Short (korsleting)" }], ["value", { en: "Wrong value", ar: "قيمة خاطئة", id: "Nilai salah" }], ["reversed", { en: "Reversed", ar: "معكوس", id: "Terbalik" }], ["dead", { en: "Dead (no output)", ar: "تالف (لا مخرج)", id: "Mati (tanpa output)" }]];
  var INPUTS = [{ id: "part", label: { en: "Faulty part", ar: "القطعة المعطوبة", id: "Komponen rusak" }, options: PARTS }, { id: "type", label: { en: "Fault type", ar: "نوع العطل", id: "Jenis kerusakan" }, options: TYPES }];
  function fdef(id) { return FB1.FAULTS.filter(function (f) { return f.id === id; })[0]; }
  function vCount(seen) { return Object.keys(seen).filter(function (k) { return k !== "look"; }).length; }
  function measuredV(seen) { return Object.keys(seen).filter(function (k) { return k.indexOf("V:") === 0; }).length; }
  function has(seen, a, b, k) { return (k + ":" + a + "-" + b) in seen || (k + ":" + b + "-" + a) in seen; }
  function board(o) { return function (slot) { var d = document.createElement("div"); slot.appendChild(d); return FB1.board(d, o); }; }
  function answer(id) {
    return [
      { label: { en: "Part", ar: "القطعة", id: "Komponen" }, test: function (c) { var f = fdef(typeof id === "function" ? id(c) : id); return c.val("part") === f.part; } },
      { label: { en: "Fault type", ar: "نوع العطل", id: "Jenis kerusakan" }, test: function (c) { var f = fdef(typeof id === "function" ? id(c) : id); return c.val("type") === f.type; } }
    ];
  }

  FB1.board(document.getElementById("fbTry"), { random: true, power: true, mode: "vdc" });

  /* ---------- your turn 1: R2 open ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "faults-2-a",
    title: { en: "Board 1: the LED works, but …", ar: "اللوحة 1: الـ LED يعمل، لكن …", id: "Papan 1: LED menyala, tapi …" },
    html: { en: "<p>The customer says: \"The reference output TP4 is wrong.\" Measure at least TP3 and TP4. Name the part and the fault.</p>", ar: "<p>يقول العميل: \"مخرج المرجع TP4 خاطئ.\" قِس TP3 و TP4 على الأقل. سمِّ القطعة والعطل.</p>", id: "<p>Pelanggan bilang: \"Output referensi TP4 salah.\" Ukur minimal TP3 dan TP4. Sebut komponen dan kerusakannya.</p>" },
    example: { en: "Part: R… · Fault type: …", ar: "القطعة: R… · نوع العطل: …", id: "Komponen: R… · Jenis: …" },
    setup: board({ fault: "r2open", power: true, mode: "vdc" }),
    inputs: INPUTS,
    checks: [{ label: { en: "TP3 and TP4 measured", ar: "TP3 و TP4 مقيسان", id: "TP3 dan TP4 diukur" }, test: function (c) { return c.inst.measured("TP3") && c.inst.measured("TP4"); } }].concat(answer("r2open")),
    hints: [{ en: "TP4 equals TP3. Which resistor would pull TP4 down to GND?", ar: "TP4 يساوي TP3. أي مقاومة كانت ستسحب TP4 نحو GND؟", id: "TP4 sama dengan TP3. Resistor mana yang seharusnya menarik TP4 ke GND?" }]
  });

  /* ---------- your turn 2: C1 short ---------- */
  Instr.task(document.getElementById("t2"), {
    id: "faults-2-b",
    title: { en: "Board 2: LED off, U1 is warm", ar: "اللوحة 2: الـ LED مطفأ، و U1 دافئ", id: "Papan 2: LED mati, U1 hangat" },
    html: { en: "<p>Find the area with power on. Then <b>prove</b> it with the power off (Ω). Two parts can give TP3 = 0 V: only one is right.</p>", ar: "<p>اعثر على المنطقة والتغذية تعمل. ثم <b>أثبت</b> ذلك والتغذية مفصولة (Ω). قطعتان قد تعطيان TP3 = 0 V: واحدة فقط صحيحة.</p>", id: "<p>Temukan areanya dengan daya nyala. Lalu <b>buktikan</b> dengan daya mati (Ω). Dua komponen bisa membuat TP3 = 0 V: hanya satu yang benar.</p>" },
    setup: board({ fault: "c1short", power: true, mode: "vdc" }),
    inputs: INPUTS,
    checks: [
      { label: { en: "TP3 measured (power on)", ar: "TP3 مقيس (التغذية تعمل)", id: "TP3 diukur (daya nyala)" }, test: function (c) { return c.inst.measured("TP3"); } },
      { label: { en: "Proof: TP3–GND in Ω, power off", ar: "الإثبات: TP3–GND بالـ Ω، بدون تغذية", id: "Bukti: TP3–GND di Ω, daya mati" }, test: function (c) { return has(c.inst.state().seen, "TP3", "GND", "R"); } }
    ].concat(answer("c1short"))
  });

  /* ---------- your turn 3: random ---------- */
  Instr.task(document.getElementById("t3"), {
    id: "faults-2-c",
    title: { en: "Board 3: a random fault", ar: "اللوحة 3: عطل عشوائي", id: "Papan 3: kerusakan acak" },
    html: { en: "<p>Use the six steps. You need at least two voltage readings. If you want a new board, press ⟲.</p>", ar: "<p>استخدم الخطوات الست. تحتاج قراءتي جهد على الأقل. إذا أردت لوحة جديدة اضغط ⟲.</p>", id: "<p>Pakai enam langkah. Minimal dua bacaan tegangan. Kalau mau papan baru, tekan ⟲.</p>" },
    setup: board({ random: true, power: true, mode: "vdc" }),
    inputs: INPUTS,
    checks: [{ label: { en: "At least 2 voltage readings", ar: "قراءتا جهد على الأقل", id: "Minimal 2 bacaan tegangan" }, test: function (c) { return measuredV(c.inst.state().seen) >= 2; } }].concat(answer(function (c) { return c.inst.state().fault; }))
  });

  /* ---------- level up ---------- */
  var TL = {}; TYPES.forEach(function (t) { TL[t[0]] = t[1]; });
  var FOPT = FB1.FAULTS.map(function (f) { var t = TL[f.type]; return [f.id, { en: f.part + " " + t.en.toLowerCase(), ar: f.part + " " + t.ar, id: f.part + " " + t.id.toLowerCase() }]; });
  Instr.task(document.getElementById("l1"), {
    id: "faults-2-l1",
    title: { en: "Read the signature", ar: "اقرأ البصمة", id: "Baca cirinya" },
    html: { en: "<p>Use the table in step 4.</p>", ar: "<p>استخدم الجدول في الخطوة 4.</p>", id: "<p>Pakai tabel di langkah 4.</p>" },
    inputs: [
      { id: "a", label: "TP2 = 0 V, TP3 = 0 V, LED off", options: FOPT },
      { id: "b", label: "TP3 = 5 V, TP4 = 2.5 V, TP5 = 0 V, LED off", options: FOPT },
      { id: "c", label: "TP3 = 5 V, TP4 = 0.45 V, LED on", options: FOPT }
    ],
    checks: [{ label: "1", test: function (c) { return c.val("a") === "d1open"; } }, { label: "2", test: function (c) { return c.val("b") === "r3open"; } }, { label: "3", test: function (c) { return c.val("c") === "r1wrong"; } }]
  });
  Instr.task(document.getElementById("l2"), {
    id: "faults-2-l2",
    title: { en: "LED off, TP5 = 5 V", ar: "الـ LED مطفأ، TP5 = 5 V", id: "LED mati, TP5 = 5 V" },
    html: { en: "<p>Look at the board, then use the <b>diode test</b> (▷|, power off) between TP5 and GND, both ways.</p>", ar: "<p>انظر إلى اللوحة، ثم استخدم <b>فحص الدايود</b> (▷|، بدون تغذية) بين TP5 و GND في الاتجاهين.</p>", id: "<p>Lihat papannya, lalu pakai <b>uji dioda</b> (▷|, daya mati) antara TP5 dan GND, dua arah.</p>" },
    setup: board({ fault: "d2rev", power: true, mode: "vdc" }),
    inputs: INPUTS,
    checks: [
      { label: { en: "Looked at the board", ar: "نظرت إلى اللوحة", id: "Sudah melihat papan" }, test: function (c) { return !!c.inst.state().seen.look; } },
      { label: { en: "Diode test TP5–GND", ar: "فحص الدايود TP5–GND", id: "Uji dioda TP5–GND" }, test: function (c) { return has(c.inst.state().seen, "TP5", "GND", "D"); } }
    ].concat(answer("d2rev"))
  });
  Instr.task(document.getElementById("l3"), {
    id: "faults-2-l3",
    title: { en: "Five readings or fewer", ar: "خمس قراءات أو أقل", id: "Lima bacaan atau kurang" },
    html: { en: "<p>Competition style: find a random fault with <b>5 meter readings or fewer</b> (voltage, Ω and diode together). Plan before you measure. ⟲ gives a new board and resets the count.</p>", ar: "<p>بأسلوب المسابقة: اعثر على عطل عشوائي بـ <b>5 قراءات أو أقل</b> (الجهد و Ω والدايود معاً). خطّط قبل أن تقيس. ⟲ يعطي لوحة جديدة ويصفّر العدد.</p>", id: "<p>Gaya lomba: temukan kerusakan acak dengan <b>5 bacaan atau kurang</b> (tegangan, Ω dan dioda digabung). Rencanakan sebelum mengukur. ⟲ memberi papan baru dan mereset hitungan.</p>" },
    setup: board({ random: true, power: true, mode: "vdc" }),
    inputs: INPUTS,
    checks: [{ label: { en: "5 readings or fewer", ar: "5 قراءات أو أقل", id: "5 bacaan atau kurang" }, test: function (c) { var n = vCount(c.inst.state().seen); return n >= 1 && n <= 5 || (n > 5 ? { en: n + " readings. Press ⟲ and try again with a plan.", ar: n + " قراءات. اضغط ⟲ وحاول مجدداً بخطة.", id: n + " bacaan. Tekan ⟲ dan coba lagi dengan rencana." } : false); } }].concat(answer(function (c) { return c.inst.state().fault; })),
    hints: [{ en: "Start in the middle: TP3. Then TP4 or TP5, or TP2.", ar: "ابدأ من المنتصف: TP3. ثم TP4 أو TP5، أو TP2.", id: "Mulai dari tengah: TP3. Lalu TP4 atau TP5, atau TP2." }]
  });
})();
