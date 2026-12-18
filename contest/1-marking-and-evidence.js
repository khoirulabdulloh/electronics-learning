/* Contest prep, module 1 "Marking and evidence": the marking scheme of the chosen year, and tasks. */
(function () {
  "use strict";
  var C = Contest, t = I18N.t;
  function draw() { C.bars(document.getElementById("bars")); document.getElementById("scheme").innerHTML = C.schemeTable(true); }
  draw();
  C.yearPicker(document.getElementById("yearbox"), function () { draw(); });
  var MJ = [["m", "Measurement"], ["j", "Judgement"]];
  var YN = [["t", { en: "Yes", ar: "نعم", id: "Ya" }], ["f", { en: "No", ar: "لا", id: "Tidak" }]];

  /* ---------- your turn 1: Measurement or Judgement? ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "contest-1-mj",
    title: { en: "Measurement or Judgement?", ar: "قياس أم تقدير؟", id: "Measurement atau Judgement?" },
    html: { en: "<p>Decide how each point is marked.</p>", ar: "<p>حدّد كيف تُصحَّح كل نقطة.</p>", id: "<p>Tentukan bagaimana tiap poin dinilai.</p>" },
    inputs: [
      { id: "a", label: { en: "The LED is off in state IDLE", ar: "الـ LED مطفأ في الحالة IDLE", id: "LED mati di status IDLE" }, options: MJ },
      { id: "b", label: { en: "The solder joint has a good fillet", ar: "وصلة اللحام لها شكل جيد", id: "Sambungan solder punya fillet yang baik" }, options: MJ },
      { id: "c", label: { en: "The scope capture shows 2 kHz in the measurement box", ar: "لقطة الأوسيلوسكوب تُظهر 2 kHz في مربع القياس", id: "Capture osiloskop menunjukkan 2 kHz di kotak measurement" }, options: MJ },
      { id: "d", label: { en: "The layout is neatly grouped", ar: "التخطيط مجمّع بترتيب", id: "Layout dikelompokkan rapi" }, options: MJ },
      { id: "e", label: { en: "The Gerber and drill files exist", ar: "ملفات Gerber وdrill موجودة", id: "File Gerber dan drill ada" }, options: MJ }
    ],
    checks: ["m", "j", "m", "j", "m"].map(function (v, i) { var id = "abcde"[i]; return { label: String(i + 1), test: function (c) { return c.val(id) === v; } }; })
  });

  /* ---------- your turn 2: count points ---------- */
  Instr.task(document.getElementById("t2"), {
    id: "contest-1-count",
    title: { en: "Count the points", ar: "احسب النقاط", id: "Hitung poinnya" },
    html: { en: "<p>Use the table in step 3. Type numbers only.</p>", ar: "<p>استخدم الجدول في الخطوة 3. اكتب أرقاماً فقط.</p>", id: "<p>Pakai tabel di langkah 3. Ketik angka saja.</p>" },
    inputs: [
      { id: "m", label: { en: "All Measurement points", ar: "كل نقاط القياس", id: "Semua poin Measurement" }, placeholder: "0" },
      { id: "e", label: { en: "Points of B1 + B2 together", ar: "نقاط B1 + B2 معاً", id: "Poin B1 + B2 bersama" }, placeholder: "0" },
      { id: "j", label: { en: "The module that is 100 % Judgement", ar: "الوحدة التي هي 100 % تقدير", id: "Modul yang 100 % Judgement" }, options: function () { return C.data().scheme.map(function (s) { return [s.id, s.id]; }); }() }
    ],
    checks: [
      { label: { en: "Measurement total", ar: "مجموع القياس", id: "Total Measurement" }, test: function (c) { return C.near(C.num(c.val("m")), C.totals(C.data()).meas); } },
      { label: "B1 + B2", test: function (c) { var s = C.data().scheme, v = 0; s.forEach(function (x) { if (x.id === "B1" || x.id === "B2") v += x.max; }); return C.near(C.num(c.val("e")), v); } },
      { label: { en: "100 % Judgement", ar: "100 % تقدير", id: "100 % Judgement" }, test: function (c) { var s = C.data().scheme.filter(function (x) { return x.meas === 0 && x.judg > 0; }); return s.some(function (x) { return x.id === c.val("j"); }); } }
    ],
    hints: [{ en: "Add the Measurement column. Do not add the Total row twice.", ar: "اجمع عمود القياس. لا تجمع صف المجموع مرتين.", id: "Jumlahkan kolom Measurement. Jangan menambah baris Total dua kali." }]
  });

  /* ---------- your turn 3: good capture? ---------- */
  Instr.task(document.getElementById("t3"), {
    id: "contest-1-capture",
    title: { en: "Can the judge accept it?", ar: "هل يقبلها الحَكَم؟", id: "Apakah juri bisa menerimanya?" },
    html: { en: "<p>The task asks for a scope capture of a 2 kHz square wave with frequency and Vpp shown.</p>", ar: "<p>تطلب المهمة لقطة أوسيلوسكوب لموجة مربعة 2 kHz مع إظهار التردد وVpp.</p>", id: "<p>Soal meminta capture osiloskop gelombang kotak 2 kHz dengan frekuensi dan Vpp terlihat.</p>" },
    inputs: [
      { id: "a", label: { en: "A phone photo of the screen, at an angle, no measurement box", ar: "صورة هاتف للشاشة بزاوية، بلا مربع قياس", id: "Foto HP layar dari samping, tanpa kotak measurement" }, options: YN },
      { id: "b", label: { en: "A screenshot with Freq and Vpp measurement, file A4_SQUARE.png", ar: "لقطة شاشة مع قياس Freq وVpp، الملف A4_SQUARE.png", id: "Screenshot dengan measurement Freq dan Vpp, file A4_SQUARE.png" }, options: YN },
      { id: "c", label: { en: "A screenshot with the right wave but the file name capture (3).png", ar: "لقطة بالموجة الصحيحة لكن اسم الملف capture (3).png", id: "Screenshot gelombang benar tapi nama file capture (3).png" }, options: YN }
    ],
    checks: [{ label: "1", test: function (c) { return c.val("a") === "f"; } }, { label: "2", test: function (c) { return c.val("b") === "t"; } }, { label: "3", test: function (c) { return c.val("c") === "f"; } }]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "contest-1-l1",
    title: { en: "Which file name follows the rule?", ar: "أي اسم ملف يتبع القاعدة؟", id: "Nama file mana yang sesuai aturan?" },
    html: { en: "<p>Rule: <code>&lt;module&gt;_&lt;task&gt;_&lt;name&gt;.&lt;ext&gt;</code>. Module A1, task 2, the astable simulation.</p>", ar: "<p>القاعدة: <code>&lt;module&gt;_&lt;task&gt;_&lt;name&gt;.&lt;ext&gt;</code>. الوحدة A1، المهمة 2، محاكاة الأستيبل.</p>", id: "<p>Aturan: <code>&lt;module&gt;_&lt;task&gt;_&lt;name&gt;.&lt;ext&gt;</code>. Modul A1, task 2, simulasi astable.</p>" },
    inputs: [{ id: "n", label: { en: "File name", ar: "اسم الملف", id: "Nama file" }, options: [["1", "astable_final2.asc"], ["2", "A1_T2_astable.asc"], ["3", "A1-T2 Astable.ASC.txt"]] }],
    checks: [{ label: "A1_T2_astable.asc", test: function (c) { return c.val("n") === "2"; } }]
  });
  Instr.task(document.getElementById("l2"), {
    id: "contest-1-l2",
    title: { en: "Is this multimeter evidence good?", ar: "هل دليل المقياس هذا جيد؟", id: "Apakah bukti multimeter ini baik?" },
    inputs: [
      { id: "a", label: { en: "\"TP4 = 2.5\"", ar: "\"TP4 = 2.5\"", id: "\"TP4 = 2,5\"" }, options: YN },
      { id: "b", label: { en: "\"TP4–GND = 2.50 V DC, power on, expected 2.5 V\"", ar: "\"TP4–GND = 2.50 V DC، التغذية تعمل، المتوقع 2.5 V\"", id: "\"TP4–GND = 2,50 V DC, daya nyala, harapan 2,5 V\"" }, options: YN },
      { id: "c", label: { en: "A calculation \"R = 2.2k\" with no formula", ar: "حساب \"R = 2.2k\" بلا معادلة", id: "Perhitungan \"R = 2,2k\" tanpa rumus" }, options: YN }
    ],
    checks: [{ label: "1", test: function (c) { return c.val("a") === "f"; } }, { label: "2", test: function (c) { return c.val("b") === "t"; } }, { label: "3", test: function (c) { return c.val("c") === "f"; } }]
  });
  Instr.task(document.getElementById("l3"), {
    id: "contest-1-l3",
    title: { en: "Only the easy points", ar: "النقاط السهلة فقط", id: "Hanya poin yang mudah" },
    html: { en: "<p>A student wins every Measurement point except those of A1 and A2, and no Judgement points. What is the total?</p>", ar: "<p>طالب يكسب كل نقاط القياس عدا نقاط A1 وA2، ولا نقاط تقدير. ما المجموع؟</p>", id: "<p>Seorang siswa meraih semua poin Measurement kecuali A1 dan A2, dan tidak ada poin Judgement. Berapa totalnya?</p>" },
    inputs: [{ id: "s", label: { en: "Total points", ar: "مجموع النقاط", id: "Total poin" }, placeholder: "0" }],
    checks: [{ label: { en: "Total", ar: "المجموع", id: "Total" }, test: function (c) { var v = C.totals(C.data()).meas; C.data().scheme.forEach(function (x) { if (x.id === "A1" || x.id === "A2") v -= x.meas; }); return C.near(C.num(c.val("s")), v); } }],
    hints: [{ en: "All Measurement points minus A1 and A2 Measurement.", ar: "كل نقاط القياس ناقص قياس A1 وA2.", id: "Semua poin Measurement dikurangi Measurement A1 dan A2." }]
  });
})();
