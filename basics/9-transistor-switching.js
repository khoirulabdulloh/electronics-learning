/* Basic electronics, module 9 "Transistor switching": NPN switch try-it, checked tasks. */
(function () {
  "use strict";
  var T = window.I18N ? window.I18N.t : function (o) { return o.en; };
  var eng = Instr.eng, Q = Bench.checkQ;

  /* ---------- try it 2: NPN switch ---------- */
  var bb = document.getElementById("bjtTry");
  var bp = document.createElement("div");
  bp.innerHTML = '<svg class="bench-pic" viewBox="0 0 520 230" role="img" aria-label="Low-side NPN switch: 12 V, lamp, collector; emitter to GND; base through RB from a 5 V input." data-label-ar="مفتاح NPN في الجهة المنخفضة: ‏12 V، المصباح، المجمّع؛ الباعث إلى GND؛ القاعدة عبر RB من مدخل 5 V." data-label-id="Saklar NPN low-side: 12 V, lampu, kolektor; emitor ke GND; basis lewat RB dari input 5 V.">' +
    '<text x="330" y="20" font-size="14" font-weight="800" fill="#C62F2F" text-anchor="middle">+12 V</text>' +
    '<g stroke="#1B2A41" stroke-width="3" fill="none"><path d="M330 28 V48 M330 92 V120 M330 180 V210 M290 210 H370 M90 150 H140 M200 150 H290"/></g>' +
    '<circle id="lampGlow" cx="330" cy="70" r="36" fill="#F5D90A" opacity="0"/><circle cx="330" cy="70" r="22" fill="#fff" stroke="#1B2A41" stroke-width="3"/><path d="M314 54 L346 86 M346 54 L314 86" stroke="#1B2A41" stroke-width="2.5"/>' +
    '<text x="362" y="74" font-size="13" font-weight="700" fill="#1B2A41">100 mA</text>' +
    '<circle cx="320" cy="150" r="34" fill="#F5F9FD" stroke="#1B2A41" stroke-width="3"/><path d="M304 128 V172" stroke="#1B2A41" stroke-width="5"/><path d="M290 150 H304"/>' +
    '<path d="M304 138 L330 120 M304 162 L330 180" stroke="#1B2A41" stroke-width="3"/><path d="M330 180 l-12 -2 l5 -9 z" fill="#1B2A41"/>' +
    '<rect x="140" y="138" width="60" height="24" fill="#F0EAFA" stroke="#7A4BC2" stroke-width="3"/><text id="bR" x="170" y="128" font-size="14" font-weight="800" fill="#7A4BC2" text-anchor="middle">RB</text>' +
    '<rect id="inBox" x="22" y="134" width="68" height="32" rx="6" fill="#E3E8EF" stroke="#1B2A41" stroke-width="2"/><text id="inTxt" x="56" y="155" font-size="13" font-weight="800" fill="#1B2A41" text-anchor="middle">0 V</text>' +
    '<text x="330" y="226" font-size="12" font-weight="700" fill="#1B2A41" text-anchor="middle">GND</text>' +
    '<text id="tHot" x="372" y="160" font-size="13" font-weight="800" fill="#C62F2F"></text></svg>';
  bb.appendChild(bp);
  var bbench = document.createElement("div"); bbench.className = "bench"; bb.appendChild(bbench);
  var row = document.createElement("div"); row.className = "lab-row"; bbench.appendChild(row);
  var bout = Bench.readout(bb);
  var sw = Bench.toggle(row, { label: { en: "Input", ar: "المدخل", id: "Input" }, on: false, onText: "5 V", offText: "0 V", onInput: drawBjt });
  var sRb = Bench.slider(bbench, { label: "RB", list: Bench.series(Bench.E12, 100, 100000), value: 22000, unit: "Ω", onInput: drawBjt });
  function drawBjt() {
    var on = sw.get(), rb = sRb.get(), ib = on ? (5 - 0.7) / rb : 0, need = 0.1, ic, vce, cls, txt;
    if (!on) { ic = 0; vce = 12; cls = ""; txt = { en: "OFF", ar: "مفصول", id: "MATI" }; }
    else if (ib >= need / 10) { ic = need; vce = 0.1; cls = "good"; txt = { en: "Fully ON (saturated)", ar: "يعمل بالكامل (مشبع)", id: "Menyala penuh (saturasi)" }; }
    else if (ib * 100 >= need) { ic = need; vce = 0.35; cls = "warn"; txt = { en: "ON, but only just: another transistor may not be", ar: "يعمل بالكاد: ترانزستور آخر قد لا يعمل", id: "Menyala pas-pasan: transistor lain mungkin tidak" }; }
    else { ic = ib * 100; vce = 12 - ic * 120; cls = "bad"; txt = { en: "Half ON: lamp dim, transistor hot", ar: "نصف تشغيل: المصباح خافت والترانزستور ساخن", id: "Setengah menyala: lampu redup, transistor panas" }; }
    var pin = ib > 0.02;
    bp.querySelector("#lampGlow").setAttribute("opacity", (ic / need * 0.85).toFixed(2));
    bp.querySelector("#bR").textContent = "RB = " + eng(rb, "Ω", 3);
    bp.querySelector("#inBox").setAttribute("fill", on ? "#FFE8A3" : "#E3E8EF");
    bp.querySelector("#inTxt").textContent = on ? "5 V" : "0 V";
    bp.querySelector("#tHot").textContent = vce * ic > 0.25 ? T({ en: "hot!", ar: "ساخن!", id: "panas!" }) : "";
    bout.set([
      ["IB", eng(ib, "A", 3), pin ? "bad" : ""],
      ["IC", eng(ic, "A", 3)],
      ["VCE", eng(vce, "V", 3)],
      [{ en: "Heat in the transistor", ar: "الحرارة في الترانزستور", id: "Panas di transistor" }, eng(vce * ic, "W", 3), vce * ic > 0.25 ? "bad" : ""],
      [{ en: "State", ar: "الحالة", id: "Keadaan" }, pin ? { en: "IB above 20 mA: too much for a chip pin", ar: "‏IB فوق 20 mA: كثير على طرف الشريحة", id: "IB di atas 20 mA: terlalu besar untuk pin chip" } : txt, pin ? "bad" : cls]
    ]);
  }
  drawBjt();

  /* ---------- your turn ---------- */
  Instr.task(document.getElementById("t1"), {
    id: "basics-9-bjt",
    title: { en: "Base resistor for a relay", ar: "مقاومة القاعدة لمُرحّل", id: "Resistor basis untuk relay" },
    html: { en: "<p>A 5 V pin switches a relay coil of 100 mA with an NPN transistor (h<sub>FE</sub> about 100). Use the rule I<sub>B</sub> = I<sub>C</sub> ÷ 10 and V<sub>BE</sub> = 0.7 V.</p>", ar: "<p>طرف 5 V يشغّل ملف مُرحّل 100 mA بترانزستور NPN ‏(h<sub>FE</sub> حوالي 100). استخدم القاعدة I<sub>B</sub> = I<sub>C</sub> ÷ 10 و V<sub>BE</sub> = 0.7 V.</p>", id: "<p>Pin 5 V menyalakan kumparan relay 100 mA dengan transistor NPN (h<sub>FE</sub> sekitar 100). Pakai aturan I<sub>B</sub> = I<sub>C</sub> ÷ 10 dan V<sub>BE</sub> = 0,7 V.</p>" },
    example: "IB = 10 mA   RB = … Ω",
    inputs: [{ id: "ib", label: "IB", placeholder: "mA" }, { id: "rb", label: "RB", placeholder: "Ω" }],
    checks: [
      { label: "IB = IC ÷ 10", test: function (c) { var r = Q(c, "ib", 0.01, "A"); return r === true || (Q(c, "ib", 0.001, "A") === true ? { en: "IC ÷ hFE is only just enough. Use IC ÷ 10.", ar: "‏IC ÷ hFE يكفي بالكاد. استخدم IC ÷ 10.", id: "IC ÷ hFE hanya pas-pasan. Pakai IC ÷ 10." } : r); } },
      { label: "RB = (5 − 0.7) ÷ IB", test: function (c) { return Q(c, "rb", 430, "Ω"); } }
    ],
    hints: [{ en: "100 mA ÷ 10 = 10 mA.", ar: "‏100 mA ÷ 10 = 10 mA.", id: "100 mA ÷ 10 = 10 mA." }, { en: "4.3 V ÷ 10 mA = ?", ar: "‏4.3 V ÷ 10 mA = ؟", id: "4,3 V ÷ 10 mA = ?" }]
  });

  var MOS = [["a", { en: "A: RDS(on) 0.04 Ω at VGS = 10 V only, VGS(th) 2 to 4 V", ar: "A: ‏RDS(on) 0.04 Ω عند VGS = 10 V فقط، VGS(th) من 2 إلى 4 V", id: "A: RDS(on) 0,04 Ω hanya pada VGS = 10 V, VGS(th) 2 sampai 4 V" }], ["b", { en: "B: logic-level, RDS(on) 0.03 Ω at VGS = 4.5 V", ar: "B: ‏logic-level، RDS(on) 0.03 Ω عند VGS = 4.5 V", id: "B: logic-level, RDS(on) 0,03 Ω pada VGS = 4,5 V" }], ["c", { en: "C: RDS(on) 0.5 Ω at VGS = 4.5 V", ar: "C: ‏RDS(on) 0.5 Ω عند VGS = 4.5 V", id: "C: RDS(on) 0,5 Ω pada VGS = 4,5 V" }]];
  Instr.task(document.getElementById("t2"), {
    id: "basics-9-mosfet",
    title: { en: "Choose a MOSFET for 2 A", ar: "اختر MOSFET لـ 2 A", id: "Pilih MOSFET untuk 2 A" },
    html: { en: "<p>A 5 V pin drives the gate. The load takes 2 A. Choose the best MOSFET, then work out its heat P = I² × R<sub>DS(on)</sub>.</p>", ar: "<p>طرف 5 V يقود البوابة. الحِمل يأخذ 2 A. اختر أفضل MOSFET، ثم احسب حرارته P = I² × R<sub>DS(on)</sub>.</p>", id: "<p>Pin 5 V menggerakkan gate. Beban mengambil 2 A. Pilih MOSFET terbaik, lalu hitung panasnya P = I² × R<sub>DS(on)</sub>.</p>" },
    example: "MOSFET: …   P = … W",
    inputs: [{ id: "m", label: "MOSFET", options: MOS }, { id: "p", label: "P", placeholder: "W" }],
    checks: [
      { label: { en: "Fully ON at 5 V, small RDS(on)", ar: "يعمل بالكامل عند 5 V، و RDS(on) صغيرة", id: "Menyala penuh di 5 V, RDS(on) kecil" }, test: function (c) { var v = c.val("m"); return v === "b" || (v === "a" ? { en: "A is only rated at 10 V. At 5 V it may be half ON.", ar: "A مقنّن فقط عند 10 V. عند 5 V قد يعمل نصف تشغيل.", id: "A hanya diukur pada 10 V. Di 5 V mungkin setengah menyala." } : v === "c" ? { en: "C works, but 0.5 Ω × 2² = 2 W: too hot.", ar: "C يعمل، لكن 0.5 Ω × 2² = 2 W: ساخن جداً.", id: "C bekerja, tapi 0,5 Ω × 2² = 2 W: terlalu panas." } : false); } },
      { label: "P = I² × RDS(on)", test: function (c) { return Q(c, "p", 0.12, "W"); } }
    ],
    hints: [{ en: "Only one line matches a 5 V gate and is small.", ar: "سطر واحد فقط يطابق بوابة 5 V وقيمته صغيرة.", id: "Hanya satu baris yang cocok untuk gate 5 V dan kecil." }, { en: "2 × 2 × 0.03 = ?", ar: "‏2 × 2 × 0.03 = ؟", id: "2 × 2 × 0,03 = ?" }]
  });

  Instr.task(document.getElementById("t3"), {
    id: "basics-9-flyback",
    title: { en: "Where does the flyback diode go?", ar: "أين يوضع دايود الحماية؟", id: "Di mana dioda flyback dipasang?" },
    html: { en: "<p>A low-side MOSFET switches a 12 V motor (like the picture in step 4). Where do you put the diode, and what does it stop?</p>", ar: "<p>‏MOSFET في الجهة المنخفضة يشغّل محركاً 12 V (مثل الصورة في الخطوة 4). أين تضع الدايود، وماذا يوقف؟</p>", id: "<p>MOSFET low-side menyalakan motor 12 V (seperti gambar di langkah 4). Di mana dioda dipasang, dan apa yang ditahannya?</p>" },
    inputs: [
      { id: "w", label: { en: "Place", ar: "المكان", id: "Tempat" }, options: [["series", { en: "In series with the motor", ar: "على التوالي مع المحرك", id: "Seri dengan motor" }], ["acrossUp", { en: "Across the motor, stripe to +12 V", ar: "على طرفي المحرك، الشريط إلى +12 V", id: "Di kedua ujung motor, garis ke +12 V" }], ["acrossDown", { en: "Across the motor, stripe to the drain", ar: "على طرفي المحرك، الشريط إلى المصرف", id: "Di kedua ujung motor, garis ke drain" }]] },
      { id: "s", label: { en: "It stops", ar: "يوقف", id: "Ia menahan" }, options: [["rev", { en: "the battery the wrong way round", ar: "البطارية المقلوبة", id: "baterai terbalik" }], ["spike", { en: "the spike when the motor is switched off", ar: "القفزة عند فصل المحرك", id: "lonjakan saat motor diputus" }], ["noise", { en: "noise on the gate", ar: "الضجيج على البوابة", id: "derau di gate" }]] }
    ],
    checks: [
      { label: { en: "Place", ar: "المكان", id: "Tempat" }, test: function (c) { var v = c.val("w"); return v === "acrossUp" || (v === "acrossDown" ? { en: "That way round it is a short circuit when the MOSFET is ON.", ar: "بهذا الاتجاه تصبح دائرة قصر عندما يعمل الـ MOSFET.", id: "Dengan arah itu terjadi korsleting saat MOSFET menyala." } : false); } },
      { label: { en: "What it stops", ar: "ماذا يوقف", id: "Yang ditahan" }, test: function (c) { return c.val("s") === "spike"; } }
    ],
    hints: [{ en: "In normal use the diode must NOT conduct. It only conducts the coil current after switch-off.", ar: "في الاستخدام العادي يجب ألا يوصل الدايود. يوصل تيار الملف فقط بعد الفصل.", id: "Saat normal dioda TIDAK boleh menghantar. Ia hanya menghantar arus kumparan setelah diputus." }]
  });

  /* ---------- level up ---------- */
  Instr.task(document.getElementById("l1"), {
    id: "basics-9-l1",
    title: { en: "Which part do I need?", ar: "أي قطعة أحتاج؟", id: "Komponen mana yang kubutuhkan?" },
    html: { en: "<p>A 5 V pin gives at most 20 mA. A lamp needs 100 mA at 12 V. Which part do you put between the pin and the lamp? And what must you add across a relay coil?</p>", ar: "<p>طرف 5 V يعطي 20 mA على الأكثر. مصباح يحتاج 100 mA عند 12 V. أي قطعة تضع بين الطرف والمصباح؟ وماذا يجب أن تضيف على ملف مُرحّل؟</p>", id: "<p>Pin 5 V memberi paling banyak 20 mA. Lampu butuh 100 mA pada 12 V. Komponen apa yang dipasang di antara pin dan lampu? Dan apa yang harus ditambah di kumparan relay?</p>" },
    example: "…, …",
    inputs: [{ id: "a", label: { en: "Between pin and lamp", ar: "بين الطرف والمصباح", id: "Antara pin dan lampu" }, options: [["res", { en: "a resistor only", ar: "مقاومة فقط", id: "hanya resistor" }], ["tr", { en: "a transistor switch", ar: "مفتاح ترانزستور", id: "saklar transistor" }], ["dio", { en: "a diode only", ar: "دايود فقط", id: "hanya dioda" }]] }, { id: "b", label: { en: "Across the relay coil", ar: "على ملف المُرحّل", id: "Di kumparan relay" }, options: [["cap", { en: "a capacitor", ar: "مكثف", id: "kapasitor" }], ["fly", { en: "a flyback diode", ar: "دايود حماية (flyback)", id: "dioda flyback" }], ["led", { en: "an LED", ar: "‏LED", id: "LED" }]] }],
    checks: [{ label: { en: "A transistor does the heavy work", ar: "الترانزستور يقوم بالعمل الثقيل", id: "Transistor mengerjakan beban berat" }, test: function (c) { return c.val("a") === "tr"; } }, { label: { en: "The coil spike needs a flyback diode", ar: "قفزة الملف تحتاج دايود حماية", id: "Lonjakan kumparan butuh dioda flyback" }, test: function (c) { return c.val("b") === "fly"; } }],
    hints: [{ en: "A resistor cannot give more current than the pin can. A transistor can switch a big current with a small one.", ar: "المقاومة لا تعطي تياراً أكبر مما يعطيه الطرف. الترانزستور يشغّل تياراً كبيراً بتيار صغير.", id: "Resistor tidak bisa memberi arus lebih dari kemampuan pin. Transistor bisa menyalakan arus besar dengan arus kecil." }]
  });

  Instr.task(document.getElementById("l2"), {
    id: "basics-9-l2",
    title: { en: "A relay driver", ar: "قيادة مُرحّل", id: "Driver relay" },
    html: { en: "<p>A 5 V relay coil takes 60 mA. A 5 V pin drives an NPN (V<sub>BE</sub> = 0.7 V). Work out I<sub>B</sub> (rule: I<sub>C</sub> ÷ 10), then R<sub>B</sub>, and pick the E12 value (round down, so the transistor is surely ON).</p>", ar: "<p>ملف مُرحّل 5 V يأخذ 60 mA. طرف 5 V يقود ترانزستور NPN (V<sub>BE</sub> = 0.7 V). احسب I<sub>B</sub> (القاعدة: I<sub>C</sub> ÷ 10)، ثم R<sub>B</sub>، واختر قيمة E12 (قرّب للأسفل ليكون الترانزستور في حالة تشغيل بالتأكيد).</p>", id: "<p>Kumparan relay 5 V menarik 60 mA. Pin 5 V menggerakkan NPN (V<sub>BE</sub> = 0,7 V). Hitung I<sub>B</sub> (aturan: I<sub>C</sub> ÷ 10), lalu R<sub>B</sub>, dan pilih nilai E12 (bulatkan ke bawah, supaya transistor pasti ON).</p>" },
    example: "IB = … mA   RB = …   E12 = …",
    inputs: [{ id: "ib", label: "IB", placeholder: "mA" }, { id: "rb", label: "RB", placeholder: "Ω" }, { id: "e", label: "E12", placeholder: "Ω" }],
    checks: [{ label: "IB = IC ÷ 10", test: function (c) { return Q(c, "ib", 0.006, "A"); } }, { label: "RB = (5 − 0.7) ÷ IB", test: function (c) { return Q(c, "rb", 4.3 / 0.006, "Ω", 0.02); } }, { label: { en: "Next E12 value down", ar: "قيمة E12 التالية الأقل", id: "Nilai E12 berikutnya ke bawah" }, test: function (c) { return Q(c, "e", 680, "Ω", 0.005); } }],
    hints: [{ en: "60 mA ÷ 10 = 6 mA. 4.3 V ÷ 6 mA = 717 Ω. E12 neighbours: 680 and 820.", ar: "‏60 mA ÷ 10 = 6 mA. ‏4.3 V ÷ 6 mA = 717 Ω. جارا E12: 680 و 820.", id: "60 mA ÷ 10 = 6 mA. 4,3 V ÷ 6 mA = 717 Ω. Tetangga E12: 680 dan 820." }]
  });

  Instr.task(document.getElementById("l3"), {
    id: "basics-9-l3",
    title: { en: "MOSFET temperature", ar: "حرارة الـ MOSFET", id: "Suhu MOSFET" },
    html: { en: "<p>R<sub>DS(on)</sub> = 0.02 Ω. No heatsink: R<sub>θJA</sub> = 62 °C/W. Room 25 °C. Junction maximum 150 °C, but keep it below 125 °C. Work out P and the junction temperature at 5 A. Then at 10 A: is it OK without a heatsink?</p>", ar: "<p>R<sub>DS(on)</sub> = 0.02 Ω. بدون مشتت حرارة: R<sub>θJA</sub> = 62 °C/W. الغرفة 25 °C. أقصى حرارة للوصلة 150 °C، لكن أبقها تحت 125 °C. احسب P وحرارة الوصلة عند 5 A. ثم عند 10 A: هل هو مقبول بدون مشتت؟</p>", id: "<p>R<sub>DS(on)</sub> = 0,02 Ω. Tanpa heatsink: R<sub>θJA</sub> = 62 °C/W. Ruangan 25 °C. Junction maksimum 150 °C, tapi jaga di bawah 125 °C. Hitung P dan suhu junction pada 5 A. Lalu pada 10 A: apakah aman tanpa heatsink?</p>" },
    example: "P = 0.5 W   Tj = 25 + P × 62 = … °C",
    inputs: [{ id: "p", label: "P (5 A)", placeholder: "W" }, { id: "t", label: { en: "Tj (5 A), number in °C", ar: "Tj (5 A)، رقم بالـ °C", id: "Tj (5 A), angka dalam °C" }, placeholder: "°C" }, { id: "ok", label: { en: "10 A without heatsink?", ar: "‏10 A بدون مشتت؟", id: "10 A tanpa heatsink?" }, options: [["ok", { en: "OK", ar: "مقبول", id: "Aman" }], ["no", { en: "Too hot: add a heatsink", ar: "ساخن جداً: أضف مشتتاً", id: "Terlalu panas: tambah heatsink" }]] }],
    checks: [
      { label: "P = 5² × 0.02", test: function (c) { return Q(c, "p", 0.5, "W"); } },
      { label: "Tj = 25 + P × 62", test: function (c) { var n = parseFloat(String(c.val("t")).replace(",", ".")); return Math.abs(n - 56) <= 1.5 || false; } },
      { label: { en: "10 A: 2 W × 62 = 124 °C rise", ar: "‏10 A: ‏2 W × 62 = ارتفاع 124 °C", id: "10 A: 2 W × 62 = naik 124 °C" }, test: function (c) { return c.val("ok") === "no"; } }
    ],
    hints: [{ en: "Twice the current gives four times the heat: I².", ar: "ضعف التيار يعطي أربعة أضعاف الحرارة: I².", id: "Arus dua kali memberi panas empat kali: I²." }, { en: "At 10 A: 25 + 124 = 149 °C.", ar: "عند 10 A: ‏25 + 124 = 149 °C.", id: "Pada 10 A: 25 + 124 = 149 °C." }]
  });
})();
