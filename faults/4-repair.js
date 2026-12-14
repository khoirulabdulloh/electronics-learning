/* Fault finding, module 4 "Repair to the standard": replace and retest, methods, rework vs repair. */
(function () {
  "use strict";
  var near = Instr.near;
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  /* a faulty FB-1 board with a "Replace" button that clears the fault */
  function repairable(el, fault, part) {
    var api = FB1.board(el, { fault: fault, power: true, mode: "vdc", look: false });
    var b = document.createElement("button"); b.type = "button"; b.className = "btn primary fb-fix";
    b.textContent = T({ en: "🔧 Replace ", ar: "🔧 استبدل ", id: "🔧 Ganti " }) + part;
    el.querySelector(".fb-tools").appendChild(b);
    var replaced = false;
    b.addEventListener("click", function () { replaced = true; api.setFault("none"); b.disabled = true; b.textContent = "✓ " + part; });
    api.replaced = function () { return replaced; };
    api.replace = function () { b.click(); };
    return api;
  }

  repairable(document.getElementById("fbTry"), "r2open", "R2");

  /* ---------- your turn 1: order ---------- */
  var STEPS = [
    { id: "off", text: { en: "Power off, unplug, ESD strap on", ar: "افصل التغذية والقابس، والبس سوار ESD", id: "Matikan daya, cabut, pakai gelang ESD" } },
    { id: "flux", text: { en: "Add fresh flux", ar: "أضف فلكس جديداً", id: "Tambah flux baru" } },
    { id: "desolder", text: { en: "Remove the solder (wick or pump)", ar: "أزل اللحام (شريط أو مضخة)", id: "Angkat solder (wick atau pompa)" } },
    { id: "out", text: { en: "Take the part out gently", ar: "أخرج القطعة بلطف", id: "Lepas komponen dengan pelan" } },
    { id: "pads", text: { en: "Clean and inspect the pads", ar: "نظّف الوسادات وافحصها", id: "Bersihkan dan periksa pad" } },
    { id: "fit", text: { en: "Fit and solder the new part", ar: "ركّب القطعة الجديدة والحمها", id: "Pasang dan solder komponen baru" } },
    { id: "clean", text: { en: "Clean and inspect the joints", ar: "نظّف اللحامات وافحصها", id: "Bersihkan dan periksa sambungan" } },
    { id: "retest", text: { en: "Retest and record", ar: "أعد الاختبار وسجّل", id: "Uji ulang dan catat" } }
  ];
  Instr.task(document.getElementById("t1"), {
    id: "faults-4-order",
    title: { en: "Put the repair in order", ar: "رتّب خطوات الإصلاح", id: "Urutkan langkah perbaikan" },
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return Practice.order(d, { items: STEPS, start: ["fit", "desolder", "retest", "off", "pads", "out", "clean", "flux"] }); },
    checks: [
      { label: { en: "Safe and ready", ar: "آمن وجاهز", id: "Aman dan siap" }, test: function (c) { var o = c.inst.state().order; return o[0] === "off" && o[1] === "flux"; } },
      { label: { en: "Remove", ar: "الإزالة", id: "Melepas" }, test: function (c) { var o = c.inst.state().order; return o[2] === "desolder" && o[3] === "out" && o[4] === "pads"; } },
      { label: { en: "Replace and prove", ar: "الاستبدال والإثبات", id: "Ganti dan buktikan" }, test: function (c) { var o = c.inst.state().order; return o[5] === "fit" && o[6] === "clean" && o[7] === "retest"; } }
    ]
  });

  /* ---------- your turn 2: methods ---------- */
  var M = [["wick", { en: "Wick or pump on each lead", ar: "شريط أو مضخة على كل طرف", id: "Wick atau pompa di tiap kaki" }], ["hot", { en: "Desoldering station / hot air, or cut the pins", ar: "محطة إزالة لحام / هواء ساخن، أو قص الأطراف", id: "Desoldering station / hot air, atau potong kaki" }], ["flux", { en: "Flux and a clean tip", ar: "فلكس ورأس نظيف", id: "Flux dan ujung bersih" }], ["jumper", { en: "Jumper wire (IPC-7721)", ar: "سلك توصيل (IPC-7721)", id: "Kabel jumper (IPC-7721)" }]];
  Instr.task(document.getElementById("t2"), {
    id: "faults-4-method",
    title: { en: "Choose the method", ar: "اختر الطريقة", id: "Pilih caranya" },
    inputs: [
      { id: "a", label: { en: "Remove a resistor (2 leads)", ar: "إزالة مقاومة (طرفان)", id: "Melepas resistor (2 kaki)" }, options: M },
      { id: "b", label: { en: "Remove a 16-pin chip that is dead", ar: "إزالة شريحة 16 طرفاً تالفة", id: "Melepas IC 16 kaki yang mati" }, options: M },
      { id: "c", label: { en: "A small solder bridge", ar: "جسر لحام صغير", id: "Jembatan solder kecil" }, options: M },
      { id: "d", label: { en: "A track is cut", ar: "مسار مقطوع", id: "Jalur terputus" }, options: M }
    ],
    checks: [{ label: { en: "Resistor", ar: "المقاومة", id: "Resistor" }, test: function (c) { return c.val("a") === "wick"; } }, { label: { en: "Chip", ar: "الشريحة", id: "IC" }, test: function (c) { return c.val("b") === "hot"; } }, { label: { en: "Bridge", ar: "الجسر", id: "Jembatan" }, test: function (c) { return c.val("c") === "flux"; } }, { label: { en: "Track", ar: "المسار", id: "Jalur" }, test: function (c) { return c.val("d") === "jumper"; } }]
  });

  /* ---------- your turn 3: replace and retest ---------- */
  Instr.task(document.getElementById("t3"), {
    id: "faults-4-retest",
    title: { en: "Replace R3 and retest", ar: "استبدل R3 وأعد الاختبار", id: "Ganti R3 dan uji ulang" },
    html: { en: "<p>The LED is off and R3 is open. Measure TP5. Replace R3. Measure TP5 again and type the retest value.</p>", ar: "<p>الـ LED مطفأ و R3 مفتوحة. قِس TP5. استبدل R3. قِس TP5 مرة أخرى واكتب قيمة إعادة الاختبار.</p>", id: "<p>LED mati dan R3 putus. Ukur TP5. Ganti R3. Ukur TP5 lagi dan ketik nilai uji ulang.</p>" },
    example: { en: "before 0 V → after ≈ 2 V", ar: "قبل 0 V ← بعد ≈ 2 V", id: "sebelum 0 V → sesudah ≈ 2 V" },
    setup: function (slot) { var d = document.createElement("div"); slot.appendChild(d); return repairable(d, "r3open", "R3"); },
    inputs: [{ id: "v", label: { en: "TP5 after the repair", ar: "TP5 بعد الإصلاح", id: "TP5 setelah perbaikan" }, placeholder: "V" }],
    checks: [
      { label: { en: "R3 replaced", ar: "R3 مستبدلة", id: "R3 sudah diganti" }, test: function (c) { return c.inst.replaced(); } },
      { label: { en: "TP5 measured after", ar: "TP5 مقيس بعد", id: "TP5 diukur sesudah" }, test: function (c) { return c.inst.replaced() && c.inst.measured("TP5"); } },
      { label: { en: "Retest value", ar: "قيمة إعادة الاختبار", id: "Nilai uji ulang" }, test: function (c) { var q = c.q("v"); return !!q && near(q.v, FB1.expected().TP5, 0.04); } }
    ]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "faults-4-l1",
    title: { en: "Name the tool", ar: "سمِّ الأداة", id: "Sebut alatnya" },
    inputs: [
      { id: "a", label: { en: "Copper braid that soaks up solder", ar: "ضفيرة نحاس تمتص اللحام", id: "Anyaman tembaga yang menyerap solder" }, options: [["wick", "solder wick"], ["pump", "desoldering pump"], ["jumper", "jumper wire"]] },
      { id: "b", label: { en: "A spring tool that sucks melted solder", ar: "أداة بنابض تشفط اللحام الذائب", id: "Alat pegas yang menyedot solder cair" }, options: [["wick", "solder wick"], ["pump", "desoldering pump"], ["jumper", "jumper wire"]] },
      { id: "c", label: { en: "An insulated wire that replaces a broken track", ar: "سلك معزول يستبدل مساراً مقطوعاً", id: "Kabel berisolasi pengganti jalur putus" }, options: [["wick", "solder wick"], ["pump", "desoldering pump"], ["jumper", "jumper wire"]] }
    ],
    checks: [{ label: "1", test: function (c) { return c.val("a") === "wick"; } }, { label: "2", test: function (c) { return c.val("b") === "pump"; } }, { label: "3", test: function (c) { return c.val("c") === "jumper"; } }]
  });
  Instr.task(document.getElementById("l2"), {
    id: "faults-4-l2",
    title: { en: "Choose the replacement", ar: "اختر البديل", id: "Pilih penggantinya" },
    html: { en: "<p>BOM: R3 = 330 Ω, 0.25 W, through-hole. D2 = red LED 5 mm.</p>", ar: "<p>قائمة القطع: R3 = 330 Ω، ‏0.25 W، عبر الثقوب. D2 = LED أحمر 5 mm.</p>", id: "<p>BOM: R3 = 330 Ω, 0,25 W, through-hole. D2 = LED merah 5 mm.</p>" },
    inputs: [
      { id: "a", label: { en: "New R3", ar: "R3 الجديدة", id: "R3 baru" }, options: [["ok", "330 Ω 0.25 W THT"], ["smd", "330 Ω 0805 SMD"], ["big", "3.3 kΩ 0.25 W THT"]] },
      { id: "b", label: { en: "New D2: the flat edge goes …", ar: "D2 الجديد: الحافة المسطحة …", id: "D2 baru: sisi datar dipasang …" }, options: [["mark", { en: "to the flat mark on the board", ar: "نحو العلامة المسطحة على اللوحة", id: "ke tanda datar di papan" }], ["any", { en: "either way", ar: "بأي اتجاه", id: "arah mana saja" }]] }
    ],
    checks: [{ label: "R3", test: function (c) { return c.val("a") === "ok" || (c.val("a") === "smd" ? { en: "Same value, but not the footprint on the board.", ar: "نفس القيمة لكن ليست البصمة الموجودة على اللوحة.", id: "Nilai sama, tapi bukan footprint di papan." } : false); } }, { label: "D2", test: function (c) { return c.val("b") === "mark"; } }]
  });
  var RR = [["rework", "Rework (IPC-7711)"], ["repair", "Repair (IPC-7721)"]];
  Instr.task(document.getElementById("l3"), {
    id: "faults-4-l3",
    title: { en: "Rework or repair?", ar: "إعادة عمل أم إصلاح؟", id: "Rework atau repair?" },
    html: { en: "<p>Rework makes the board like the drawing again. Repair fixes damage to the board itself and usually needs the customer's approval. <span class=\"std\">trainer: check against the current IPC-7711/7721 and the task rules</span></p>", ar: "<p>إعادة العمل تعيد اللوحة كما في الرسم. الإصلاح يعالج تلفاً في اللوحة نفسها ويحتاج عادة موافقة العميل. <span class=\"std\">المدرب: تحقّق من IPC-7711/7721 الحالي وقواعد المهمة</span></p>", id: "<p>Rework membuat papan kembali sesuai gambar. Repair memperbaiki kerusakan pada papan itu sendiri dan biasanya perlu persetujuan pelanggan. <span class=\"std\">pelatih: cek dengan IPC-7711/7721 terbaru dan aturan soal</span></p>" },
    inputs: [
      { id: "a", label: { en: "Replace a wrong resistor", ar: "استبدال مقاومة خاطئة", id: "Mengganti resistor yang salah" }, options: RR },
      { id: "b", label: { en: "Add a jumper wire for a cut track", ar: "إضافة سلك توصيل لمسار مقطوع", id: "Menambah kabel jumper untuk jalur putus" }, options: RR },
      { id: "c", label: { en: "Glue down a lifted pad", ar: "لصق وسادة مرفوعة", id: "Menempel pad yang terangkat" }, options: RR },
      { id: "d", label: { en: "Reflow a cold joint", ar: "إعادة صهر لحام بارد", id: "Melelehkan ulang cold joint" }, options: RR }
    ],
    checks: [{ label: "1", test: function (c) { return c.val("a") === "rework"; } }, { label: "2", test: function (c) { return c.val("b") === "repair"; } }, { label: "3", test: function (c) { return c.val("c") === "repair"; } }, { label: "4", test: function (c) { return c.val("d") === "rework"; } }]
  });
})();
