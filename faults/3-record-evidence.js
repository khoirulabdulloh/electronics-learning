/* Fault finding, module 3 "Record the evidence": what makes a record checkable; fill a record from a faulty board. */
(function () {
  "use strict";
  var near = Instr.near;
  function has(seen, a, b, k) { return (k + ":" + a + "-" + b) in seen || (k + ":" + b + "-" + a) in seen; }
  function get(seen, a, b, k) { var x = seen[k + ":" + a + "-" + b]; return x !== undefined ? x : seen[k + ":" + b + "-" + a]; }
  function board(o) { return function (slot) { var d = document.createElement("div"); slot.appendChild(d); return FB1.board(d, o); }; }
  var PARTS = ["D1", "U1", "C1", "R1", "R2", "R3", "D2"].map(function (p) { return [p, p]; });
  var TYPES = [["open", { en: "Open", ar: "مفتوح", id: "Open (putus)" }], ["short", { en: "Short", ar: "قصر", id: "Short (korsleting)" }], ["value", { en: "Wrong value", ar: "قيمة خاطئة", id: "Nilai salah" }], ["reversed", { en: "Reversed", ar: "معكوس", id: "Terbalik" }]];

  /* ---------- your turn 1: what is missing? ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "faults-3-missing",
    title: { en: "What is wrong with record A?", ar: "ما الخطأ في السجل A؟", id: "Apa yang salah di catatan A?" },
    html: { en: "<p>Look at the two records in step 3.</p>", ar: "<p>انظر إلى السجلين في الخطوة 3.</p>", id: "<p>Lihat dua catatan di langkah 3.</p>" },
    inputs: [
      { id: "a", label: { en: "\"TP4 0.4\" is missing …", ar: "\"TP4 0.4\" ينقصه …", id: "\"TP4 0.4\" kurang …" }, options: [["unit", { en: "the unit, the expected value and the meter setting", ar: "الوحدة والقيمة المتوقعة وإعداد المقياس", id: "satuan, nilai harapan dan setting multimeter" }], ["tp", { en: "the test point", ar: "نقطة الاختبار", id: "titik uji" }]] },
      { id: "b", label: { en: "\"resistor bad\" is missing …", ar: "\"مقاومة سيئة\" ينقصها …", id: "\"resistor jelek\" kurang …" }, options: [["des", { en: "the designator (R1) and the fault type", ar: "المُعرِّف (R1) ونوع العطل", id: "designator (R1) dan jenis kerusakan" }], ["col", { en: "the colour of the board", ar: "لون اللوحة", id: "warna papan" }]] },
      { id: "c", label: { en: "\"Retest: ok\" is missing …", ar: "\"إعادة الاختبار: تمام\" ينقصها …", id: "\"Uji ulang: ok\" kurang …" }, options: [["val", { en: "the measured value after the repair", ar: "القيمة المقيسة بعد الإصلاح", id: "nilai terukur setelah perbaikan" }], ["time", { en: "the time of day", ar: "وقت اليوم", id: "jam berapa" }]] },
      { id: "d", label: { en: "Which record can a judge check alone?", ar: "أي سجل يستطيع الحَكَم التحقق منه وحده؟", id: "Catatan mana yang bisa dicek juri sendiri?" }, options: [["A", "A"], ["B", "B"]] }
    ],
    checks: [{ label: "1", test: function (c) { return c.val("a") === "unit"; } }, { label: "2", test: function (c) { return c.val("b") === "des"; } }, { label: "3", test: function (c) { return c.val("c") === "val"; } }, { label: "4", test: function (c) { return c.val("d") === "B"; } }]
  });

  /* ---------- your turn 2: fill a record ---------- */
  Instr.task(document.getElementById("t2"), {
    id: "faults-3-record",
    title: { en: "Fill in a fault record", ar: "املأ سجل عطل", id: "Isi catatan kerusakan" },
    html: { en: "<p>This board has a fault. Find the first wrong test point and fill in the record. Type values <b>with units</b>, exactly as the meter shows.</p>", ar: "<p>في هذه اللوحة عطل. اعثر على أول نقطة اختبار خاطئة واملأ السجل. اكتب القيم <b>بالوحدات</b>، كما يُظهرها المقياس.</p>", id: "<p>Papan ini rusak. Temukan titik uji pertama yang salah dan isi catatannya. Ketik nilai <b>dengan satuan</b>, persis seperti di multimeter.</p>" },
    example: "TP… · exp 2.5 V · meas 0.455 V · R… wrong value",
    setup: board({ fault: "r1wrong", power: true, mode: "vdc" }),
    inputs: [
      { id: "tp", label: { en: "Test point", ar: "نقطة الاختبار", id: "Titik uji" }, options: ["TP1", "TP2", "TP3", "TP4", "TP5"].map(function (t) { return [t, t]; }) },
      { id: "exp", label: { en: "Expected", ar: "المتوقع", id: "Harapan" }, placeholder: "V" },
      { id: "meas", label: { en: "Measured", ar: "المقيس", id: "Terukur" }, placeholder: "V" },
      { id: "part", label: { en: "Faulty part", ar: "القطعة المعطوبة", id: "Komponen rusak" }, options: PARTS },
      { id: "type", label: { en: "Fault type", ar: "نوع العطل", id: "Jenis kerusakan" }, options: TYPES }
    ],
    checks: [
      { label: { en: "Test point", ar: "نقطة الاختبار", id: "Titik uji" }, test: function (c) { return c.val("tp") === "TP4"; } },
      { label: { en: "Expected with unit", ar: "المتوقع بالوحدة", id: "Harapan dengan satuan" }, test: function (c) { var q = c.q("exp"); return !!q && q.unit === "V" && near(q.v, 2.5, 0.02) || (q && !q.unit ? { en: "Add the unit V.", ar: "أضف الوحدة V.", id: "Tambahkan satuan V." } : false); } },
      { label: { en: "Measured with unit", ar: "المقيس بالوحدة", id: "Terukur dengan satuan" }, test: function (c) {
        if (!c.inst.measured("TP4")) return { en: "Measure TP4 to GND first.", ar: "قِس TP4 إلى GND أولاً.", id: "Ukur TP4 ke GND dulu." };
        var q = c.q("meas"); if (!q) return false; if (!q.unit) return { en: "Add the unit V.", ar: "أضف الوحدة V.", id: "Tambahkan satuan V." };
        return q.unit === "V" && near(q.v, get(c.inst.state().seen, "TP4", "GND", "V"), 0.03);
      } },
      { label: { en: "Part and fault type", ar: "القطعة ونوع العطل", id: "Komponen dan jenis" }, test: function (c) { return c.val("part") === "R1" && c.val("type") === "value"; } }
    ],
    hints: [{ en: "TP3 is fine, TP4 is too low: the top resistor is too big.", ar: "TP3 سليم و TP4 منخفض جداً: المقاومة العلوية كبيرة جداً.", id: "TP3 benar, TP4 terlalu rendah: resistor atas terlalu besar." }]
  });

  /* ---------- your turn 3: order ---------- */
  var STEPS = [
    { id: "sym", text: { en: "Board number and symptom", ar: "رقم اللوحة والعَرَض", id: "Nomor papan dan gejala" } },
    { id: "on", text: { en: "Power-on readings (expected vs measured)", ar: "القراءات مع التغذية (المتوقع مقابل المقيس)", id: "Bacaan daya nyala (harapan vs terukur)" } },
    { id: "off", text: { en: "Power-off proof of the part", ar: "إثبات القطعة بدون تغذية", id: "Bukti komponen dengan daya mati" } },
    { id: "con", text: { en: "Faulty part and fault type", ar: "القطعة المعطوبة ونوع العطل", id: "Komponen rusak dan jenis kerusakan" } },
    { id: "act", text: { en: "Action taken", ar: "الإجراء المتخذ", id: "Tindakan" } },
    { id: "re", text: { en: "Retest value", ar: "قيمة إعادة الاختبار", id: "Nilai uji ulang" } },
    { id: "sig", text: { en: "Name, date, signature", ar: "الاسم والتاريخ والتوقيع", id: "Nama, tanggal, tanda tangan" } }
  ];
  Instr.task(document.getElementById("t3"), {
    id: "faults-3-order",
    title: { en: "Put the record in order", ar: "رتّب السجل", id: "Urutkan catatannya" },
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return Practice.order(d, { items: STEPS, start: ["con", "re", "sym", "sig", "off", "act", "on"] }); },
    checks: [
      { label: { en: "Symptom first", ar: "العَرَض أولاً", id: "Gejala dulu" }, test: function (c) { return c.inst.state().order[0] === "sym"; } },
      { label: { en: "Readings, then proof, then conclusion", ar: "القراءات ثم الإثبات ثم الاستنتاج", id: "Bacaan, lalu bukti, lalu kesimpulan" }, test: function (c) { var o = c.inst.state().order; return o[1] === "on" && o[2] === "off" && o[3] === "con"; } },
      { label: { en: "Action, retest, sign", ar: "الإجراء، إعادة الاختبار، التوقيع", id: "Tindakan, uji ulang, tanda tangan" }, test: function (c) { var o = c.inst.state().order; return o[4] === "act" && o[5] === "re" && o[6] === "sig"; } }
    ]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "faults-3-l1",
    title: { en: "Units matter", ar: "الوحدات مهمة", id: "Satuan itu penting" },
    inputs: [
      { id: "a", label: { en: "The best way to write a reading:", ar: "أفضل طريقة لكتابة قراءة:", id: "Cara terbaik menulis bacaan:" }, options: [["1", "2.5"], ["2", "2.5 V"], ["3", { en: "2.50 V DC, power on, black on GND", ar: "2.50 V DC، التغذية تعمل، الأسود على GND", id: "2,50 V DC, daya nyala, hitam di GND" }]] },
      { id: "b", label: { en: "\"TP3–GND 19.8\" needs the unit …", ar: "\"TP3–GND 19.8\" تحتاج الوحدة …", id: "\"TP3–GND 19.8\" butuh satuan …" }, options: [["V", "V"], ["k", "kΩ"], ["m", "mA"]] }
    ],
    checks: [{ label: "1", test: function (c) { return c.val("a") === "3"; } }, { label: "2", test: function (c) { return c.val("b") === "k"; } }]
  });
  var TF = [["t", { en: "Yes", ar: "نعم", id: "Ya" }], ["f", { en: "No", ar: "لا", id: "Tidak" }]];
  Instr.task(document.getElementById("l2"), {
    id: "faults-3-l2",
    title: { en: "Is this a good evidence photo?", ar: "هل هذه صورة دليل جيدة؟", id: "Apakah ini foto bukti yang baik?" },
    inputs: [
      { id: "a", label: { en: "Only the meter display, no probes.", ar: "شاشة المقياس فقط، بلا مجسات.", id: "Hanya layar multimeter, tanpa probe." }, options: TF },
      { id: "b", label: { en: "Display, probe tips on TP4 and GND, labels readable.", ar: "الشاشة، رؤوس المجسات على TP4 و GND، والكتابة مقروءة.", id: "Layar, ujung probe di TP4 dan GND, label terbaca." }, options: TF },
      { id: "c", label: { en: "File name IMG_2041.jpg", ar: "اسم الملف IMG_2041.jpg", id: "Nama file IMG_2041.jpg" }, options: TF }
    ],
    checks: [{ label: "1", test: function (c) { return c.val("a") === "f"; } }, { label: "2", test: function (c) { return c.val("b") === "t"; } }, { label: "3", test: function (c) { return c.val("c") === "f"; } }]
  });
  Instr.task(document.getElementById("l3"), {
    id: "faults-3-l3",
    title: { en: "Prove the root cause", ar: "أثبت السبب الجذري", id: "Buktikan akar masalah" },
    html: { en: "<p>Same fault as \"Your turn 2\". Power off. Measure R1 in the circuit (TP3–TP4 in Ω). Then say what was fitted.</p>", ar: "<p>نفس عطل \"دورك 2\". التغذية مفصولة. قِس R1 في الدائرة (TP3–TP4 بالـ Ω). ثم قل ما الذي رُكّب.</p>", id: "<p>Kerusakan sama dengan \"Giliran kamu 2\". Daya mati. Ukur R1 di rangkaian (TP3–TP4 dalam Ω). Lalu sebutkan yang terpasang.</p>" },
    setup: board({ fault: "r1wrong", power: false, mode: "ohm", look: false }),
    inputs: [{ id: "r", label: "R1 (TP3–TP4)", placeholder: "kΩ" }, { id: "c", label: { en: "Colour bands of the fitted part", ar: "ألوان القطعة المركّبة", id: "Gelang warna komponen terpasang" }, options: [["bbo", { en: "brown black orange (10 kΩ)", ar: "بني أسود برتقالي (10 kΩ)", id: "cokelat hitam oranye (10 kΩ)" }], ["bby", { en: "brown black yellow (100 kΩ)", ar: "بني أسود أصفر (100 kΩ)", id: "cokelat hitam kuning (100 kΩ)" }], ["bbr", { en: "brown black red (1 kΩ)", ar: "بني أسود أحمر (1 kΩ)", id: "cokelat hitam merah (1 kΩ)" }]] }],
    checks: [
      { label: { en: "Measured TP3–TP4 in Ω", ar: "TP3–TP4 مقيس بالـ Ω", id: "TP3–TP4 diukur dalam Ω" }, test: function (c) { return has(c.inst.state().seen, "TP3", "TP4", "R"); } },
      { label: "≈ 100 kΩ", test: function (c) { var q = c.q("r"); return !!q && near(q.v, 99600, 0.03); } },
      { label: { en: "Root cause", ar: "السبب الجذري", id: "Akar masalah" }, test: function (c) { return c.val("c") === "bby"; } }
    ]
  });
})();
